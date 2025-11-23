import { createOrder } from "@/actions/orders"
import {
  manageSubscriptionStatusChange,
  updateStripeCustomer
} from "@/actions/stripe"
import { stripe } from "@/lib/stripe"
import { headers } from "next/headers"
import Stripe from "stripe"

const relevantEvents = new Set([
  "checkout.session.completed",
  "customer.subscription.updated",
  "customer.subscription.deleted"
])

export async function POST(req: Request) {
  const body = await req.text()
  const sig = (await headers()).get("Stripe-Signature") as string
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  let event: Stripe.Event

  try {
    if (!sig || !webhookSecret) {
      throw new Error("Webhook secret or signature missing")
    }

    event = stripe.webhooks.constructEvent(body, sig, webhookSecret)
  } catch (err) {
    console.error(
      `Webhook Error: ${err instanceof Error ? err.message : "Unknown error"}`
    )
    return new Response(
      JSON.stringify({
        error: err instanceof Error ? err.message : "Unknown error"
      }),
      {
        status: 400,
        headers: { "Content-Type": "application/json" }
      }
    )
  }

  if (relevantEvents.has(event.type)) {
    try {
      switch (event.type) {
        case "customer.subscription.updated":
        case "customer.subscription.deleted":
          await handleSubscriptionChange(event)
          break

        case "checkout.session.completed":
          await handleCheckoutSession(event)
          break

        default:
          throw new Error("Unhandled relevant event!")
      }
    } catch (error) {
      console.error("Webhook handler failed:", error)
      return new Response(
        JSON.stringify({
          error: "Webhook handler failed. View your function logs."
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" }
        }
      )
    }
  }

  return new Response(JSON.stringify({ received: true }))
}

async function handleSubscriptionChange(event: Stripe.Event) {
  const subscription = event.data.object as Stripe.Subscription
  const productId = subscription.items.data[0].price.product as string
  await manageSubscriptionStatusChange(
    subscription.id,
    subscription.customer as string,
    productId
  )
}

async function handleCheckoutSession(event: Stripe.Event) {
  const checkoutSession = event.data.object as Stripe.Checkout.Session
  if (checkoutSession.mode === "subscription") {
    const subscriptionId = checkoutSession.subscription as string
    const clientReferenceId = checkoutSession.client_reference_id
    const customerId = checkoutSession.customer as string

    if (!clientReferenceId) {
      throw new Error(
        "client_reference_id is required for subscription checkout"
      )
    }

    await updateStripeCustomer(clientReferenceId, subscriptionId, customerId)

    const subscription = await stripe.subscriptions.retrieve(subscriptionId, {
      expand: ["default_payment_method"]
    })

    const productId = subscription.items.data[0].price.product as string
    await manageSubscriptionStatusChange(
      subscription.id,
      subscription.customer as string,
      productId
    )

    // Create order record for confirmation page
    await createOrderFromCheckout(checkoutSession, subscription)
  }
}

async function createOrderFromCheckout(
  checkoutSession: Stripe.Checkout.Session,
  subscription: Stripe.Subscription
) {
  const clientReferenceId = checkoutSession.client_reference_id
  if (!clientReferenceId) return

  // Get product details for plan name
  const productId = subscription.items.data[0].price.product as string
  const product = await stripe.products.retrieve(productId)

  // Get price details for billing period
  const price = subscription.items.data[0].price
  const billingPeriod = price.recurring?.interval === "year" ? "yearly" : "monthly"

  // Get payment method details
  const paymentMethod = subscription.default_payment_method as Stripe.PaymentMethod | null
  let paymentMethodBrand: string | undefined
  let paymentMethodLast4: string | undefined

  if (paymentMethod?.type === "card" && paymentMethod.card) {
    paymentMethodBrand = paymentMethod.card.brand
    paymentMethodLast4 = paymentMethod.card.last4
  }

  // Calculate next billing date
  const nextBillingDate = subscription.current_period_end
    ? new Date(subscription.current_period_end * 1000)
    : null

  await createOrder({
    userId: clientReferenceId,
    stripeSessionId: checkoutSession.id,
    stripePaymentIntentId: checkoutSession.payment_intent as string | undefined,
    stripeSubscriptionId: subscription.id,
    stripeCustomerId: checkoutSession.customer as string,
    planName: product.name,
    amount: checkoutSession.amount_total || 0,
    currency: checkoutSession.currency || "usd",
    billingPeriod,
    paymentMethodBrand,
    paymentMethodLast4,
    nextBillingDate,
    status: "completed"
  })
}
