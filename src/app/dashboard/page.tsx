import { redirect } from "next/navigation";
import { dashboardRoutes } from "@/lib/constants";
import { requireUser } from "@/lib/session";

/** After login everyone comes here, and goes on to the dashboard for their role. */
export default async function DashboardPage() {
  const user = await requireUser();
  redirect(dashboardRoutes[user.role]);
}
