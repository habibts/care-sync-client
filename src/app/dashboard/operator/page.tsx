import type { Metadata } from "next";
import Link from "next/link";
import { CalendarPlus, Users, Wallet } from "lucide-react";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { NowPanel } from "@/components/dashboard/now-panel";
import { StatCards } from "@/components/dashboard/stat-cards";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { getApprovedDoctor, getMyNumbers, getMyPatients, getMySlots } from "@/lib/api";
import { formatFee, formatLongDay, formatTime, toDateKey } from "@/lib/format";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Doctor Dashboard" };

const base = "/dashboard/operator";

export default async function OperatorDashboardPage() {
  const user = await requireUser("operator");
  if (!(await getApprovedDoctor())) return null;

  const [patients, slots, { months }] = await Promise.all([
    getMyPatients(),
    getMySlots(),
    getMyNumbers(),
  ]);
  const now = new Date().toISOString();
  const visits = patients.filter((visit) => toDateKey(visit.startsAt) === toDateKey(now));
  const current =
    visits.find((visit) => visit.status === "in-progress") ??
    visits.find((visit) => visit.status === "confirmed" && visit.attendance !== "no-show");

  const numbers = [
    { icon: <Users />, hue: 200, label: "Patients today", value: visits.length, href: `${base}/queue` },
    {
      icon: <CalendarPlus />,
      hue: 295,
      label: "Open slots",
      value: slots.filter((slot) => !slot.isBooked && slot.startsAt > now).length,
      href: `${base}/schedule`,
    },
    {
      icon: <Wallet />,
      hue: 72,
      label: "Earned this month",
      value: formatFee(months.at(-1)?.revenue ?? 0),
      href: `${base}/earnings`,
    },
  ];

  return (
    <>
      <DashboardHeading title={`Hello, ${user.name}`} description={formatLongDay(now)}>
        <Button variant="outline" size="lg" asChild>
          <Link href={`${base}/schedule`}>Manage slots</Link>
        </Button>
      </DashboardHeading>

      {current ? (
        <NowPanel
          title={current.status === "in-progress" ? "With you now" : "Next patient"}
          startsAt={current.startsAt}
          name={current.patient.name}
          details={[current.reason || "No reason given", current.mode === "online" ? "Online" : "In person"]}
          href={`${base}/queue?visit=${current._id}`}
          action={current.status === "in-progress" ? "Continue consultation" : "Open patient"}
        />
      ) : (
        <p className="surface p-5">No more patients today.</p>
      )}

      {/* The day's list gets the space; the numbers sit beside it on wide screens */}
      <div className="mt-8 grid items-start gap-6 xl:grid-cols-[1fr_17rem]">
        <section aria-labelledby="today" className="min-w-0">
          <h2 id="today" className="text-xl">
            Today&apos;s patients
          </h2>
          {visits.length > 0 ? (
            <ul className="surface mt-3 divide-y overflow-hidden">
              {visits.map((visit) => (
                <li key={visit._id}>
                  <Link
                    href={`${base}/queue?visit=${visit._id}`}
                    className="group grid grid-cols-[5.5rem_1fr_auto] items-center gap-x-3 px-4 py-3.5 transition-colors outline-none hover:bg-muted focus-visible:bg-muted sm:px-5"
                  >
                    <span className="font-heading text-lg font-semibold tabular-nums">
                      {formatTime(visit.startsAt)}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">
                        {visit.patient.name}
                      </span>
                      <span className="block truncate text-sm text-muted-foreground">
                        {visit.reason || "No reason given"},{" "}
                        {visit.mode === "online" ? "online" : "in person"}
                      </span>
                    </span>
                    <StatusBadge status={visit.status} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="surface mt-3 p-5 text-muted-foreground">No one is booked for today.</p>
          )}
        </section>

        <section aria-labelledby="numbers">
          <h2 id="numbers" className="mb-3 text-xl">
            At a glance
          </h2>
          <StatCards stats={numbers} stacked />
        </section>
      </div>
    </>
  );
}
