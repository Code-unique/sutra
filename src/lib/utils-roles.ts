import type { IUser } from "@/models/User";

export function getDisplayName(user?: Pick<IUser, "firstName" | "lastName" | "email"> | null) {
  if (!user) return "Student";
  const full = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
  return full || user.email.split("@")[0];
}