import type { Metadata } from "next";
import {
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  LayoutGrid,
  Stethoscope,
  UsersRound,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireUser } from "@/lib/session";

// Private pages: keep them out of search results.
export const metadata: Metadata = { robots: { index: false } };

// Always build these pages fresh for the person who is asking.
export const dynamic = "force-dynamic";

const base = "/dashboard/admin";
const links = [
  { label: "Overview", href: base, icon: <LayoutDashboard aria-hidden="true" /> },
  { label: "Doctors", href: `${base}/doctors`, icon: <Stethoscope aria-hidden="true" /> },
  { label: "Departments", href: `${base}/departments`, icon: <LayoutGrid aria-hidden="true" /> },
  { label: "Users", href: `${base}/users`, icon: <UsersRound aria-hidden="true" /> },
  { label: "Appointments", href: `${base}/appointments`, icon: <CalendarDays aria-hidden="true" /> },
  { label: "Payments", href: `${base}/payments`, icon: <CreditCard aria-hidden="true" /> },
];

// Only for admins. The API must check the role on every request too.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireUser("admin");
  return (
    <DashboardShell title="Admin dashboard" links={links}>
      {children}
    </DashboardShell>
  );
}
