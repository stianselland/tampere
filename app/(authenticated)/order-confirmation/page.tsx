import { getOrderBySessionId } from "@/actions/orders"
import { Button } from "@/components/ui/button"
import { auth } from "@clerk/nextjs/server"
import { CheckCircle, CreditCard, Calendar, ArrowRight } from "lucide-react"
import Link from "next/link"
import { redirect } from "next/navigation"

interface OrderConfirmationPageProps {
  searchParams: Promise<{ session_id?: string }>
}

export default async function OrderConfirmationPage({
  searchParams
}: OrderConfirmationPageProps) {
  const { userId } = await auth()
  const params = await searchParams

  if (!userId) {
    redirect("/login")
  }

  const sessionId = params.session_id

  if (!sessionId) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-md text-center">
          <h1 className="text-2xl font-bold">Invalid Request</h1>
          <p className="text-muted-foreground mt-2">
            No session ID provided. Please complete your purchase first.
          </p>
          <Button asChild className="mt-4">
            <Link href="/#pricing">View Plans</Link>
          </Button>
        </div>
      </div>
    )
  }

  const order = await getOrderBySessionId(sessionId)

  if (!order) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-md text-center">
          <div className="bg-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <Calendar className="text-muted-foreground h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold">Processing Your Order</h1>
          <p className="text-muted-foreground mt-2">
            Your payment is being processed. Please refresh this page in a few
            moments.
          </p>
          <Button asChild variant="outline" className="mt-4">
            <Link href={`/order-confirmation?session_id=${sessionId}`}>
              Refresh
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  // Verify the order belongs to the current user
  if (order.userId !== userId) {
    redirect("/")
  }

  const formatAmount = (amount: number, currency: string) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase()
    }).format(amount / 100)
  }

  const formatDate = (date: Date | null) => {
    if (!date) return "N/A"
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric"
    }).format(date)
  }

  const capitalizeFirst = (str: string) => {
    return str.charAt(0).toUpperCase() + str.slice(1)
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Success Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
            <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
          </div>
          <h1 className="text-3xl font-bold">Payment Successful!</h1>
          <p className="text-muted-foreground mt-2">
            Thank you for your purchase. Your subscription is now active.
          </p>
        </div>

        {/* Order Details Card */}
        <div className="bg-card rounded-lg border p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">Order Summary</h2>

          <div className="space-y-4">
            {/* Plan Name */}
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Plan</span>
              <span className="font-medium">{order.planName}</span>
            </div>

            {/* Amount */}
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Amount</span>
              <span className="font-medium">
                {formatAmount(order.amount, order.currency)}
              </span>
            </div>

            {/* Billing Cycle */}
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Billing Cycle</span>
              <span className="font-medium">
                {capitalizeFirst(order.billingPeriod)}
              </span>
            </div>

            {/* Next Billing Date */}
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Next Billing Date</span>
              <span className="font-medium">
                {formatDate(order.nextBillingDate)}
              </span>
            </div>

            {/* Payment Method */}
            {order.paymentMethodBrand && order.paymentMethodLast4 && (
              <>
                <div className="border-t pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground flex items-center gap-2">
                      <CreditCard className="h-4 w-4" />
                      Payment Method
                    </span>
                    <span className="font-medium">
                      {capitalizeFirst(order.paymentMethodBrand)} ••••{" "}
                      {order.paymentMethodLast4}
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button asChild className="flex-1">
            <Link href="/dashboard">
              Go to Dashboard
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" className="flex-1">
            <Link href="/dashboard/billing">Manage Billing</Link>
          </Button>
        </div>

        {/* Receipt Info */}
        <p className="text-muted-foreground mt-6 text-center text-sm">
          A receipt has been sent to your email address.
        </p>
      </div>
    </div>
  )
}
