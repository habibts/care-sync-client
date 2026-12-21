import type { Metadata } from "next";
import Link from "next/link";
import { FileCheck } from "lucide-react";
import { BarList } from "@/components/dashboard/bar-list";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { MonthlyChart } from "@/components/dashboard/monthly-chart";
import { Button } from "@/components/ui/button";
import {
  getApplications,
  getPlatformMonths,
  platformTotals,
  topSpecialties,
} from "@/data/sample-admin";
import { formatFee } from "@/lib/format";

export const metadata: Metadata = { title: "Admin Dashboard" };

const base = "/dashboard/admin";

export default function AdminDashboardPage() {
  const waiting = getApplications().length;

  const numbers = [
    {
      label: "Total revenue",
      value: formatFee(platformTotals.revenue),
      href: `${base}/payments`,
    },
    {
      label: "Total users",
      value: platformTotals.users.toLocaleString("en-US"),
      href: `${base}/users`,
    },
    {
      label: "Active appointments",
      value: platformTotals.activeAppointments,
      href: `${base}/appointments?view=active`,
    },
  ];

  return (
    <>
      <DashboardHeading title="Overview" description="How CareSync is doing." />

      <div className="grid gap-5">
        {waiting > 0 && (
          <div className="flex flex-col gap-4 rounded-2xl border border-warning/50 bg-warning/10 p-5 sm:flex-row sm:items-center">
            <FileCheck className="size-5 shrink-0 text-warning-foreground" aria-hidden="true" />
            <p className="flex-1 text-sm leading-relaxed">
              <strong className="font-semibold">
                {waiting === 1 ? "1 doctor is" : `${waiting} doctors are`} waiting for approval.
              </strong>{" "}
              Check their licenses so patients can book them.
            </p>
            <Button variant="outline" size="lg" className="shrink-0" asChild>
              <Link href={`${base}/doctors`}>Review applications</Link>
            </Button>
          </div>
        )}

        <ul className="grid divide-y rounded-2xl border bg-card shadow-sm sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {numbers.map((item) => (
            <li key={item.label}>
              <Link
                href={item.href}
                className="group flex items-baseline justify-between gap-4 px-5 py-4 sm:block sm:px-6 sm:py-5"
              >
                <span className="order-last block font-heading text-2xl font-bold sm:text-3xl">
                  {item.value}
                </span>
                <span className="block text-sm text-muted-foreground group-hover:text-primary group-hover:underline sm:mt-1">
                  {item.label}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <MonthlyChart title="Revenue by month" valueLabel="Revenue" months={getPlatformMonths()} />

        <section
          className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6"
          aria-labelledby="top-specialties"
        >
          <h2 id="top-specialties" className="text-lg font-semibold">
            Top specialties
          </h2>
          <p className="mt-1 mb-5 text-sm text-muted-foreground">
            Appointments in the last six months
          </p>
          <BarList
            items={topSpecialties}
            full={Math.max(...topSpecialties.map((item) => item.count))}
            labelClassName="w-32"
          />
        </section>
      </div>
    </>
  );
}
