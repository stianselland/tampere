#!/usr/bin/env node

/**
 * Script to remove admin role from a user in Clerk
 * Usage: npx tsx scripts/remove-admin.ts <user-id>
 *
 * Note: You need to have CLERK_SECRET_KEY in your environment variables
 */

import { createClerkClient } from "@clerk/backend";
import * as dotenv from "dotenv";
import * as path from "path";

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

if (!process.env.CLERK_SECRET_KEY) {
  console.error("❌ CLERK_SECRET_KEY environment variable is not set");
  console.error("Make sure you have CLERK_SECRET_KEY in your .env.local file");
  process.exit(1);
}

const userId = process.argv[2];

if (!userId) {
  console.error("❌ Please provide a user ID");
  console.error("Usage: npx tsx scripts/remove-admin.ts <user-id>");
  process.exit(1);
}

const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });

async function removeAdminRole(userId: string) {
  try {
    console.log(`🔄 Removing admin role from user ${userId}...`);

    await clerk.users.updateUser(userId, {
      publicMetadata: {
        role: null
      }
    });

    console.log("✅ Admin role successfully removed!");
    console.log("ℹ️  The user no longer has access to /admin routes");
  } catch (error) {
    console.error("❌ Failed to update user:", error);
    process.exit(1);
  }
}

removeAdminRole(userId);