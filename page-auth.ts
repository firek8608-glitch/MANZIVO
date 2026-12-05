import { redirect } from "next/navigation";
import { getCurrentUser, type AuthUser } from "./auth";
import type { UserRole } from "./auth-crypto";

export async function requirePageUser(allowedRoles?: UserRole[]): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === "admin") redirect("/admin");
    if (user.role === "counsellor") redirect("/counsellor");
    redirect("/dashboard");
  }
  return user;
}
