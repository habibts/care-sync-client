import type { Metadata } from "next";
import { CalendarCog, ChartNoAxesColumn, LayoutDashboard, UsersRound } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { ProfileStatus } from "@/components/dashboard/operator/profile-status";
import { getMyDoctorProfile } from "@/lib/api";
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

// Only for doctors. Until an admin has approved them, they see where their application stands.
export default async function OperatorLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("operator");
  const profile = await getMyDoctorProfile();
  const isApproved = profile?.status === "active";
  return (
    <DashboardShell title="Doctor dashboard" links={isApproved ? links : links.slice(0, 1)}>
      {isApproved ? children : <ProfileStatus profile={profile} user={user} />}
    </DashboardShell>
  );
}
