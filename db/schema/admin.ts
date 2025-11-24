import { pgTable, text, timestamp, uuid, jsonb } from "drizzle-orm/pg-core"

export const adminActions = pgTable("admin_actions", {
  id: uuid("id").defaultRandom().primaryKey(),
  adminUserId: text("admin_user_id").notNull(),
  adminEmail: text("admin_email").notNull(),
  action: text("action").notNull(), // e.g., "viewed_users", "viewed_user_details", "exported_data"
  targetUserId: text("target_user_id"), // Optional: the user being acted upon
  metadata: jsonb("metadata"), // Additional context about the action
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

export type InsertAdminAction = typeof adminActions.$inferInsert
export type SelectAdminAction = typeof adminActions.$inferSelect