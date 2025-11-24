import { currentUser } from "@clerk/nextjs/server";

export async function isAdmin(): Promise<boolean> {
  const user = await currentUser();
  if (!user) return false;

  // Check if user has admin role in publicMetadata
  return user.publicMetadata?.role === "admin";
}

export async function requireAdmin() {
  const admin = await isAdmin();
  if (!admin) {
    throw new Error("Unauthorized: Admin access required");
  }
}