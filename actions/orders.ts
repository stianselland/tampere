"use server"

import { db } from "@/db"
import { orders, type InsertOrder, type SelectOrder } from "@/db/schema/orders"
import { desc, eq } from "drizzle-orm"

export async function createOrder(
  data: InsertOrder
): Promise<{ isSuccess: boolean; data?: SelectOrder }> {
  try {
    const [newOrder] = await db.insert(orders).values(data).returning()

    if (!newOrder) {
      return { isSuccess: false }
    }

    return { isSuccess: true, data: newOrder }
  } catch (error) {
    console.error("Error creating order:", error)
    return { isSuccess: false }
  }
}

export async function getOrderBySessionId(
  sessionId: string
): Promise<SelectOrder | null> {
  try {
    const order = await db.query.orders.findFirst({
      where: eq(orders.stripeSessionId, sessionId)
    })

    return order || null
  } catch (error) {
    console.error("Error fetching order by session ID:", error)
    return null
  }
}

export async function getOrdersByUserId(
  userId: string
): Promise<SelectOrder[]> {
  try {
    const userOrders = await db.query.orders.findMany({
      where: eq(orders.userId, userId),
      orderBy: desc(orders.createdAt)
    })

    return userOrders
  } catch (error) {
    console.error("Error fetching orders by user ID:", error)
    return []
  }
}
