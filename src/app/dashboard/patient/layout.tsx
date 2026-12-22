import type { Metadata } from "next";
import { CalendarDays, LayoutDashboard, ReceiptText, UserRoundCog } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireUser } from "@/lib/session";

// Private pages: keep them out of search results.
export const metadata: Metadata = { robots: { index: false } };

// Always build these pages fresh for the person who is asking.
export const dynamic = "force-dynamic";

const links = [
  { label: "Overview", href: "/dashboard/patient", icon: <LayoutDashboard aria-hidden="true" /> },
  {
    label: "My appointments",
    href: "/dashboard/patient/appointments",
    icon: <CalendarDays aria-hidden="true" />,
  },
  {
    label: "Payment history",
    href: "/dashboard/patient/payments",
    icon: <ReceiptText aria-hidden="true" />,
  },
  { label: "Profile settings", href: "/profile", icon: <UserRoundCog aria-hidden="true" /> },
];

// Only for patients. Everyone else goes to /login or their own dashboard.
export default async function PatientLayout({ children }: { children: React.ReactNode }) {
  await requireUser("patient");
  return (
    <DashboardShell title="Patient dashboard" links={links}>
      {children}
    </DashboardShell>
  );
}
