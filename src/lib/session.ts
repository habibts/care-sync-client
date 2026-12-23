import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { dashboardRoutes } from "@/lib/constants";
import type { Role, SessionUser } from "@/types";

/** The logged-in person, or null. cache() means one database lookup per page. */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const { id, name, email, image, role } = session.user;
  return { id, name, email, image, role: role as Role };
});

/**
 * For private pages. Visitors go to the login page, and people with
 * another role go to their own dashboard.
 * Call it in every private page, not only in the layout: Next.js renders both at the
 * same time, so a check in the layout alone still sends the page's content.
 * `returnTo` is the address to come back to after logging in.
 */
export async function requireUser(role?: Role, returnTo?: string): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect(returnTo ? `/login?redirect=${encodeURIComponent(returnTo)}` : "/login");
  if (role && user.role !== role) redirect(dashboardRoutes[user.role]);
  return user;
}
