"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { VisitDetail } from "@/components/dashboard/operator/visit-detail";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatLongDay, formatTime } from "@/lib/format";
import { groupByDay } from "@/lib/slots";
import { cn } from "@/lib/utils";
import type { PatientVisit } from "@/types";

const path = "/dashboard/operator/queue";

/** Every patient is already on the page, so only the address changes. That makes it instant. */
function show(event: { preventDefault: () => void }, address: string) {
  event.preventDefault();
  window.history.pushState(null, "", address);
}

const findFirst = (visits: PatientVisit[]) =>
  visits.find((visit) => visit.status === "in-progress") ??
  visits.find((visit) => visit.status === "confirmed" && visit.attendance !== "no-show") ??
  visits[0];

/**
 * Patient list on the left, the chosen patient on the right. On phones it shows one at a time.
 * The chosen patient is in the URL (?visit=…), so the Back button returns to the list.
 */
export function QueueBoard({ visits, today }: { visits: PatientVisit[]; today: string }) {
  const chosenId = useSearchParams().get("visit");
  const chosen = visits.find((visit) => visit._id === chosenId);
  // Wide screens always show someone, starting with the patient being seen or the next one.
  // Chosen once, so finishing a consultation doesn't jump to another patient.
  const [firstId] = useState(() => findFirst(visits)?._id);
  const first = visits.find((visit) => visit._id === firstId) ?? findFirst(visits);
  const shownId = (chosen ?? first)?._id;

  if (visits.length === 0) {
    return (
      <EmptyState title="No patients yet" description="New bookings will appear here." />
    );
  }

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[18rem_minmax(0,1fr)]">
      <div className={cn("grid gap-6", chosen && "hidden xl:grid")}>
        {groupByDay(visits).map(({ date, items }) => (
          <section key={date}>
            <h2 className="text-lg">
              {date === today ? "Today" : formatLongDay(items[0].startsAt)}
            </h2>
            <ul className="surface mt-2 divide-y overflow-hidden">
              {items.map((visit) => {
                const isShown = visit._id === shownId;
                return (
                  <li key={visit._id}>
                    <Link
                      href={`${path}?visit=${visit._id}`}
                      onNavigate={(event) => show(event, `${path}?visit=${visit._id}`)}
                      aria-current={isShown ? "true" : undefined}
                      className={cn(
                        "block px-4 py-3 transition-colors outline-none hover:bg-muted focus-visible:bg-muted",
                        isShown && "xl:bg-secondary xl:hover:bg-secondary",
                      )}
                    >
                      <span className="flex items-center justify-between gap-3">
                        <span className="truncate font-semibold">{visit.patient.name}</span>
                        <StatusBadge status={visit.status} />
                      </span>
                      <span className="mt-0.5 block text-sm text-muted-foreground">
                        {formatTime(visit.startsAt)},{" "}
                        {visit.mode === "online" ? "online" : "in person"}
                        {visit.status === "confirmed" && visit.attendance !== "waiting" && (
                          <>, {visit.attendance === "arrived" ? "arrived" : "didn't come"}</>
                        )}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <div className={cn("min-w-0", !chosen && "hidden xl:block")}>
        <Link
          href={path}
          onNavigate={(event) => show(event, path)}
          className="mb-4 inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-muted-foreground outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring xl:hidden"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> All patients
        </Link>
        {/* Consultations in progress stay on the page while hidden, so a half-written
            prescription isn't lost when the doctor looks at another patient. */}
        {visits
          .filter((visit) => visit._id === shownId || visit.status === "in-progress")
          .map((visit) => (
            <div key={visit._id} hidden={visit._id !== shownId}>
              <VisitDetail visit={visit} />
            </div>
          ))}
      </div>
    </div>
  );
}
