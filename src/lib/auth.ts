import { currentUser } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import { User, type IUser, type Role } from "@/models/User";

/**
 * Returns the signed-in user's Mongo doc (creates one on first call).
 * Uses Clerk as source of truth for role.
 * Resilient to transient Clerk API failures.
 */
export async function getCurrentUser(): Promise<(IUser & { _id: any }) | null> {
  let clerkUser;
  try {
    clerkUser = await currentUser();
  } catch (err: any) {
    // Transient Clerk API error — treat as not signed in.
    // Real auth gate is enforced by middleware for protected routes anyway.
    console.error("[auth] currentUser() failed:", err?.clerkError ? err.code : err);
    return null;
  }

  if (!clerkUser) return null;

  await connectDB();

  const email =
    clerkUser.emailAddresses.find((e) => e.id === clerkUser.primaryEmailAddressId)
      ?.emailAddress ?? clerkUser.emailAddresses[0]?.emailAddress ?? "";

  const roleFromClerk = (clerkUser.publicMetadata?.role as Role) ?? "student";

  const user = await User.findOneAndUpdate(
    { clerkId: clerkUser.id },
    {
      $setOnInsert: {
        clerkId: clerkUser.id,
        role: roleFromClerk,
        enrolledClasses: [],
      },
      $set: {
        email,
        firstName: clerkUser.firstName ?? undefined,
        lastName: clerkUser.lastName ?? undefined,
        avatar: clerkUser.imageUrl ?? undefined,
      },
    },
    { returnDocument: "after", upsert: true }
  );

  if (user && user.role !== roleFromClerk) {
    user.role = roleFromClerk;
    await user.save();
  }

  return user;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") throw new Error("FORBIDDEN");
  return user;
}