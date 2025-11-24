"use server";

import { db } from "@/db";
import { customers } from "@/db/schema/customers";
import { adminActions } from "@/db/schema/admin";
import { requireAdmin } from "@/lib/auth";
import { clerkClient, currentUser } from "@clerk/nextjs/server";
import { desc, count, eq } from "drizzle-orm";

export async function logAdminAction(
  action: string,
  targetUserId?: string,
  metadata?: any
) {
  const user = await currentUser();
  if (!user) throw new Error("No user");

  await db.insert(adminActions).values({
    adminUserId: user.id,
    adminEmail: user.primaryEmailAddress?.emailAddress || "",
    action,
    targetUserId,
    metadata,
  });
}

export async function getAllUsers() {
  await requireAdmin();

  // Log the action
  await logAdminAction("viewed_users");

  const users = await db
    .select({
      id: customers.id,
      userId: customers.userId,
      membership: customers.membership,
      stripeCustomerId: customers.stripeCustomerId,
      stripeSubscriptionId: customers.stripeSubscriptionId,
      createdAt: customers.createdAt,
      updatedAt: customers.updatedAt,
    })
    .from(customers)
    .orderBy(desc(customers.createdAt));

  // Fetch Clerk user details for all users
  const userIds = users.map((u) => u.userId);
  const client = await clerkClient();
  const clerkUsers = await client.users.getUserList({
    userId: userIds,
    limit: 100,
  });

  // Create a map for quick lookup
  const clerkUserMap = new Map(
    clerkUsers.data.map((u) => [
      u.id,
      {
        firstName: u.firstName,
        lastName: u.lastName,
        email: u.emailAddresses[0]?.emailAddress,
      },
    ])
  );

  // Enrich users with Clerk data
  return users.map((user) => {
    const clerkData = clerkUserMap.get(user.userId);
    return {
      ...user,
      firstName: clerkData?.firstName || null,
      lastName: clerkData?.lastName || null,
      email: clerkData?.email || null,
    };
  });
}

export async function getAdminStats() {
  await requireAdmin();

  // Get total users count
  const [totalUsersResult] = await db
    .select({ count: count() })
    .from(customers);

  // Get membership breakdown
  const freeUsersResult = await db
    .select({ count: count() })
    .from(customers)
    .where(eq(customers.membership, "free"));

  const proUsersResult = await db
    .select({ count: count() })
    .from(customers)
    .where(eq(customers.membership, "pro"));

  return {
    totalUsers: totalUsersResult?.count || 0,
    freeUsers: freeUsersResult[0]?.count || 0,
    proUsers: proUsersResult[0]?.count || 0,
  };
}

export async function getUserDetails(userId: string) {
  await requireAdmin();

  // Log the action
  await logAdminAction("viewed_user_details", userId);

  const [user] = await db
    .select()
    .from(customers)
    .where(eq(customers.userId, userId));

  return user;
}

export async function getAdminActivityLog() {
  await requireAdmin();

  const activities = await db
    .select()
    .from(adminActions)
    .orderBy(desc(adminActions.createdAt))
    .limit(100); // Last 100 activities

  return activities;
}