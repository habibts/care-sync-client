import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Hospital, Video } from "lucide-react";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { fromToday } from "@/data/from-today";
import {
  currentDoctor,
  getMonthlyStats,
  getMySlots,
  getMyVisits,
} from "@/data/sample-doctor-dashboard";
import { formatFee, formatLongDay, formatTime } from "@/lib/format";

export const metadata: Metadata = { title: "Doctor Dashboard" };

const base = "/dashboard/operator";

export default function OperatorDashboardPage() {
  const today = fromToday(0, "12:00");
  const visits = getMyVisits().filter((v) => v.startsAt.slice(0, 10) === today.slice(0, 10));
  const waiting = visits.filter((v) => v.status === "confirmed");
  const current = visits.find((v) => v.status === "in-progress") ?? waiting[0];
  const thisMonth = getMonthlyStats().at(-1);

  const numbers = [
    { label: "Patients today", value: visits.length, href: `${base}/queue` },
    {
      label: "Open slots",
      value: getMySlots().filter((slot) => !slot.isBooked).length,
      href: `${base}/schedule`,
    },
    {
      label: "Earned this month",
      value: formatFee(thisMonth?.revenue ?? 0),
      href: `${base}/earnings`,
    },
  ];

  return (
    <>
      <DashboardHeading title={`Hello, ${currentDoctor.name}`} description={formatLongDay(today)}>
        <Button variant="outline" size="lg" asChild>
          <Link href={`${base}/schedule`}>Manage slots</Link>
        </Button>
      </DashboardHeading>

      <div className="grid gap-5">
        <section className="rounded-2xl border bg-card p-6 shadow-sm" aria-labelledby="current">
          <h2 id="current" className="text-lg font-semibold">
            {current?.status === "in-progress" ? "With you now" : "Next patient"}
          </h2>
          {current ? (
            <div className="mt-3 flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <p className="text-xl font-semibold">{current.patient.name}</p>
                <p className="mt-1 text-muted-foreground">{current.reason}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {formatTime(current.startsAt)},{" "}
                  {current.mode === "online" ? "online" : "in person"}
                </p>
              </div>
              <Button size="lg" className="shrink-0" asChild>
                <Link href={`${base}/queue?visit=${current._id}`}>
                  {current.status === "in-progress" ? "Continue consultation" : "Open patient"}
                </Link>
              </Button>
            </div>
          ) : (
            <p className="mt-3 text-muted-foreground">No more patients today.</p>
          )}
        </section>

        <ul className="grid grid-cols-3 divide-x rounded-2xl border bg-card shadow-sm">
          {numbers.map((item) => (
            <li key={item.label}>
              <Link href={item.href} className="group block px-3 py-5 sm:px-6">
                <span className="block font-heading text-xl font-bold sm:text-3xl">
                  {item.value}
                </span>
                <span className="mt-1 block text-sm text-muted-foreground group-hover:text-primary group-hover:underline">
                  {item.label}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {visits.length > 0 && (
          <section className="rounded-2xl border bg-card p-6 shadow-sm" aria-labelledby="today">
            <h2 id="today" className="text-lg font-semibold">
              Today&apos;s patients
            </h2>
            <ul className="mt-3 divide-y">
              {visits.map((visit) => {
                const ModeIcon = visit.mode === "online" ? Video : Hospital;
                return (
                  <li key={visit._id}>
                    <Link
                      href={`${base}/queue?visit=${visit._id}`}
                      className="group flex items-center gap-3 py-3.5 sm:gap-5"
                    >
                      <span className="w-18 shrink-0 text-sm font-medium tabular-nums">
                        {formatTime(visit.startsAt)}
                      </span>
                      <span className="min-w-0 flex-1 text-sm">
                        <span className="block truncate font-medium group-hover:text-primary">
                          {visit.patient.name}
                        </span>
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          <ModeIcon className="size-3.5 shrink-0" aria-hidden="true" />
                          {visit.mode === "online" ? "Online" : "In person"}
                        </span>
                      </span>
                      <StatusBadge status={visit.status} />
                      <ArrowRight
                        className="hidden size-4 text-muted-foreground sm:block"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
