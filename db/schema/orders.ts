import { pgTable, text, timestamp, uuid, integer } from "drizzle-orm/pg-core"
import { customers } from "./customers"

export const orders = pgTable("orders", {
  id: uuid("id").defaultRandom().primaryKey(),

  // User reference
  userId: text("user_id").notNull(),
  customerId: uuid("customer_id").references(() => customers.id),

  // Stripe identifiers
  stripeSessionId: text("stripe_session_id").unique().notNull(),
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  stripeCustomerId: text("stripe_customer_id"),

  // Order details
  planName: text("plan_name").notNull(),
  amount: integer("amount").notNull(), // Amount in cents
  currency: text("currency").default("usd").notNull(),
  billingPeriod: text("billing_period").notNull(), // "monthly" or "yearly"

  // Payment method details
  paymentMethodBrand: text("payment_method_brand"), // "visa", "mastercard", etc.
  paymentMethodLast4: text("payment_method_last4"), // Last 4 digits

  // Status
  status: text("status").default("completed").notNull(),

  // Dates
  nextBillingDate: timestamp("next_billing_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
})

export type InsertOrder = typeof orders.$inferInsert
export type SelectOrder = typeof orders.$inferSelect
