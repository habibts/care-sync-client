import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, Users, Wallet } from "lucide-react";
import { BarList } from "@/components/dashboard/bar-list";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { MonthlyChart } from "@/components/dashboard/monthly-chart";
import { Notice } from "@/components/dashboard/notice";
import { StatCards } from "@/components/dashboard/stat-cards";
import { Button } from "@/components/ui/button";
import {
  getApplications,
  getPlatformMonths,
  platformTotals,
  topSpecialties,
} from "@/data/sample-admin";
import { formatFee } from "@/lib/format";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Admin Dashboard" };

const base = "/dashboard/admin";

export default async function AdminDashboardPage() {
  await requireUser("admin");
  const waiting = getApplications().length;

  const numbers = [
    {
      icon: <Wallet />,
      hue: 72,
      label: "Total revenue",
      value: formatFee(platformTotals.revenue),
      href: `${base}/payments`,
    },
    {
      icon: <Users />,
      hue: 200,
      label: "Total users",
      value: platformTotals.users.toLocaleString("en-US"),
      href: `${base}/users`,
    },
    {
      icon: <CalendarClock />,
      hue: 295,
      label: "Active appointments",
      value: platformTotals.activeAppointments,
      href: `${base}/appointments?view=active`,
    },
  ];

  return (
    <>
      <DashboardHeading title="Overview" description="How CareSync is doing." />

      <div className="grid gap-6">
        {waiting > 0 && (
          <Notice
            action={
              <Button asChild>
                <Link href={`${base}/doctors`}>Review applications</Link>
              </Button>
            }
          >
            <strong className="font-semibold">
              {waiting === 1 ? "1 doctor is" : `${waiting} doctors are`} waiting for approval.
            </strong>{" "}
            Check their licenses so patients can book them.
          </Notice>
        )}

        <StatCards stats={numbers} />

        <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
          <MonthlyChart title="Revenue by month" valueLabel="Revenue" months={getPlatformMonths()} />

          <section aria-labelledby="top-specialties" className="surface p-5 sm:p-6">
            <h2 id="top-specialties" className="text-xl">
              Top specialties
            </h2>
            <p className="mt-0.5 mb-6 text-sm text-muted-foreground">
              Appointments in the last six months
            </p>
            <BarList
              items={topSpecialties}
              full={Math.max(...topSpecialties.map((item) => item.count))}
              labelClassName="w-33"
            />
          </section>
        </div>
      </div>
    </>
  );
}
