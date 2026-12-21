"use client";

import { Check, Download, Phone, Play, TriangleAlert, UserX } from "lucide-react";
import { ConsultationForm } from "@/components/dashboard/operator/consultation-form";
import { PrescriptionView } from "@/components/dashboard/prescription-view";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatSlot } from "@/lib/format";
import type { PatientVisit } from "@/types";

/** Everything about one visit: background, attendance, and the consultation itself. */
export function VisitDetail({
  visit,
  onUpdate,
}: {
  visit: PatientVisit;
  onUpdate: (changes: Partial<PatientVisit>) => void;
}) {
  const { patient, status, attendance } = visit;

  return (
    <article className="rounded-2xl border bg-card shadow-sm" aria-label={patient.name}>
      <header className="border-b p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">{patient.name}</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {patient.gender}, {patient.age} years
            </p>
          </div>
          <StatusBadge status={status} />
        </div>
        <p className="mt-3 text-sm">
          <span className="font-medium">{formatSlot(visit.startsAt)}</span>
          <span className="text-muted-foreground">
            {" "}
            · {visit.mode === "online" ? "Online" : "In person"} · {visit._id}
          </span>
        </p>
        <a
          href={`tel:${patient.phone.replace(/[^+\d]/g, "")}`}
          className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <Phone className="size-4" aria-hidden="true" /> {patient.phone}
        </a>
      </header>

      <div className="grid gap-6 p-5 sm:p-6">
        {patient.healthNotes && (
          <p className="flex gap-2.5 rounded-xl border border-warning/50 bg-warning/10 p-3.5 text-sm leading-relaxed">
            <TriangleAlert
              className="mt-0.5 size-4 shrink-0 text-warning-foreground"
              aria-hidden="true"
            />
            <span>
              <strong className="font-semibold">From the patient:</strong> {patient.healthNotes}
            </span>
          </p>
        )}

        <section aria-label="Symptoms">
          <h3 className="font-semibold">{visit.reason}</h3>
          <p className="mt-1.5 leading-relaxed text-muted-foreground">{visit.symptoms}</p>
        </section>

        <section aria-label="Medical history">
          <h3 className="font-semibold">Earlier visits</h3>
          {visit.history.length > 0 ? (
            <ul className="mt-2 space-y-3 border-l-2 pl-4 text-sm">
              {visit.history.map((entry) => (
                <li key={entry.date}>
                  <p className="font-medium">
                    {formatDate(entry.date)}, {entry.doctorName}
                  </p>
                  <p className="mt-0.5 text-muted-foreground">{entry.summary}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1.5 text-sm text-muted-foreground">No earlier visits on CareSync.</p>
          )}
        </section>

        <div className="border-t pt-6">
          {status === "pending" && (
            <p className="text-sm text-muted-foreground">
              This patient hasn&apos;t paid yet. You can see them once the booking is confirmed.
            </p>
          )}

          {status === "confirmed" && (
            <section aria-label="Attendance">
              <h3 className="font-semibold">Attendance</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  variant={attendance === "arrived" ? "secondary" : "outline"}
                  size="lg"
                  aria-pressed={attendance === "arrived"}
                  onClick={() => onUpdate({ attendance: "arrived" })}
                >
                  <Check aria-hidden="true" /> Arrived
                </Button>
                <Button
                  variant={attendance === "no-show" ? "secondary" : "outline"}
                  size="lg"
                  aria-pressed={attendance === "no-show"}
                  onClick={() => onUpdate({ attendance: "no-show" })}
                >
                  <UserX aria-hidden="true" /> Didn&apos;t come
                </Button>
              </div>
              <Button
                size="lg"
                className="mt-5"
                disabled={attendance !== "arrived"}
                onClick={() => onUpdate({ status: "in-progress" })}
              >
                <Play aria-hidden="true" /> Start consultation
              </Button>
              {attendance !== "arrived" && (
                <p className="mt-2 text-sm text-muted-foreground">
                  Mark the patient as arrived to start.
                </p>
              )}
            </section>
          )}

          {status === "in-progress" && (
            <ConsultationForm
              visitId={visit._id}
              onComplete={(result) => onUpdate({ ...result, status: "completed" })}
            />
          )}

          {status === "completed" && visit.prescription && (
            <section aria-label="Prescription">
              <h3 className="mb-3 font-semibold">Prescription</h3>
              <PrescriptionView prescription={visit.prescription} />
              {visit.attachment && (
                <Button variant="outline" size="lg" className="mt-5 max-w-full" asChild>
                  <a href={visit.attachment.url} download={visit.attachment.name}>
                    <Download aria-hidden="true" />
                    <span className="truncate">{visit.attachment.name}</span>
                  </a>
                </Button>
              )}
            </section>
          )}
        </div>
      </div>
    </article>
  );
}
