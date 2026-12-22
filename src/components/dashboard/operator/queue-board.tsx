"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { VisitDetail } from "@/components/dashboard/operator/visit-detail";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatLongDay, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { PatientVisit } from "@/types";

const path = "/dashboard/operator/queue";

/**
 * Patient list on the left, the chosen patient on the right. On phones it shows one at a time.
 * The chosen patient is in the URL (?visit=CS-1042), so the Back button returns to the list.
 */
export function QueueBoard({ visits: initial, today }: { visits: PatientVisit[]; today: string }) {
  const [visits, setVisits] = useState(initial);
  const chosenId = useSearchParams().get("visit");
  const chosen = visits.find((visit) => visit._id === chosenId);
  // Wide screens always show someone, starting with the patient being seen or the next one.
  // Chosen once, so finishing a consultation doesn't jump to another patient.
  const [firstId] = useState(
    () =>
      (
        initial.find((visit) => visit.status === "in-progress") ??
        initial.find((visit) => visit.status === "confirmed") ??
        initial[0]
      )?._id,
  );
  const shownId = chosen?._id ?? firstId;

  const days = [...new Set(visits.map((visit) => visit.startsAt.slice(0, 10)))];

  function update(id: string, changes: Partial<PatientVisit>) {
    // TODO (appointments step): PATCH /api/appointments/:id. The server must check that the
    // visit belongs to this doctor and that the status moves forward in the right order.
    setVisits((current) =>
      current.map((visit) => (visit._id === id ? { ...visit, ...changes } : visit)),
    );
    if (changes.status === "completed") {
      toast.success("Consultation completed", {
        description: "This is a preview, so it resets when you refresh the page.",
      });
    }
  }

  if (visits.length === 0) {
    return (
      <EmptyState title="No patients yet" description="New bookings will appear here." />
    );
  }

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[18rem_minmax(0,1fr)]">
      <div className={cn("grid gap-6", chosen && "hidden xl:grid")}>
        {days.map((day) => (
          <section key={day}>
            <h2 className="text-lg">
              {day === today ? "Today" : formatLongDay(`${day}T12:00:00+06:00`)}
            </h2>
            <ul className="surface mt-2 divide-y overflow-hidden">
              {visits
                .filter((visit) => visit.startsAt.startsWith(day))
                .map((visit) => {
                  const isShown = visit._id === shownId;
                  return (
                    <li key={visit._id}>
                      <Link
                        href={`${path}?visit=${visit._id}`}
                        scroll={false}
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
              <VisitDetail visit={visit} onUpdate={(changes) => update(visit._id, changes)} />
            </div>
          ))}
      </div>
    </div>
  );
}
