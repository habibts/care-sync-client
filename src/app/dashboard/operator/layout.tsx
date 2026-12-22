import type { Metadata } from "next";
import { CalendarCog, ChartNoAxesColumn, LayoutDashboard, UsersRound } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireUser } from "@/lib/session";

// Private pages: keep them out of search results.
export const metadata: Metadata = { robots: { index: false } };

// Always build these pages fresh for the person who is asking.
export const dynamic = "force-dynamic";

const base = "/dashboard/operator";
const links = [
  { label: "Overview", href: base, icon: <LayoutDashboard aria-hidden="true" /> },
  { label: "Patient queue", href: `${base}/queue`, icon: <UsersRound aria-hidden="true" /> },
  { label: "Schedule", href: `${base}/schedule`, icon: <CalendarCog aria-hidden="true" /> },
  { label: "Earnings", href: `${base}/earnings`, icon: <ChartNoAxesColumn aria-hidden="true" /> },
];

// Only for doctors.
// TODO (admin step): show a "waiting for approval" page until an admin approves the doctor.
export default async function OperatorLayout({ children }: { children: React.ReactNode }) {
  await requireUser("operator");
  return (
    <DashboardShell title="Doctor dashboard" links={links}>
      {children}
    </DashboardShell>
  );
}
