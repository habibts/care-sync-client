"use client";

import { useOptimistic, useTransition } from "react";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { completeVisit, saveVideoLink, updateVisit } from "@/app/actions/visits";
import { AttachmentLink } from "@/components/dashboard/attachment-link";
import { ConsultationForm } from "@/components/dashboard/operator/consultation-form";
import { VideoLinkForm } from "@/components/dashboard/operator/video-link-form";
import { PrescriptionView } from "@/components/dashboard/prescription-view";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { bookingNumber, formatDate, formatSlot } from "@/lib/format";
import { settle } from "@/lib/settle";
import type { ActionResult, Attendance, PatientVisit } from "@/types";

/** Everything about one visit: background, attendance, and the consultation itself. */
export function VisitDetail({ visit }: { visit: PatientVisit }) {
  const { patient, status } = visit;
  const about = [patient.gender, patient.age != null && `${patient.age} years`].filter(Boolean);
  const [isSaving, startSaving] = useTransition();
  // Shown straight away while it's being saved, and put back if that fails
  const [attendance, showAttendance] = useOptimistic(visit.attendance);

  // What is being saved, so only that button shows it
  const [saving, showSaving] = useOptimistic<"attendance" | "start" | "link" | "visit" | null>(null);

  // The changed visit comes back together with the answer
  const save = (
    what: NonNullable<typeof saving>,
    change: () => Promise<ActionResult>,
    done?: string,
  ) =>
    startSaving(async () => {
      showSaving(what);
      const result = await settle(change());
      if (!result.ok) toast.error("That wasn't saved", { description: result.message });
      else if (done) toast.success(done);
    });
  const mark = (value: Attendance) =>
    save("attendance", () => {
      showAttendance(value);
      return updateVisit(visit._id, { attendance: value });
    });

  const spinner = <LoaderCircle className="animate-spin" aria-label="Saving" />;

  return (
    <article className="surface animate-enter" aria-label={patient.name}>
      <header className="border-b p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl">{patient.name}</h2>
            {about.length > 0 && <p>{about.join(", ")}</p>}
          </div>
          <StatusBadge status={status} />
        </div>
        <p className="mt-3 text-sm">
          <span className="font-medium">{formatSlot(visit.startsAt)}</span>
          <span className="text-muted-foreground">
            {" "}
            · {visit.mode === "online" ? "Online" : "In person"} · {bookingNumber(visit._id)}
          </span>
        </p>
        {patient.phone && (
          <a
            href={`tel:${patient.phone.replace(/[^+\d]/g, "")}`}
            className="text-link mt-1 inline-block text-sm"
          >
            {patient.phone}
          </a>
        )}
      </header>

      <div className="grid gap-6 p-5 sm:p-6">
        {patient.healthNotes && (
          <p className="rounded-md bg-warning/15 px-4 py-3">
            <strong className="font-semibold">From the patient:</strong> {patient.healthNotes}
          </p>
        )}

        <section aria-label="Symptoms">
          <h3 className="text-lg">{visit.reason || "No reason given"}</h3>
          {visit.symptoms && (
            <p className="mt-0.5 text-pretty whitespace-pre-line">{visit.symptoms}</p>
          )}
        </section>

        {/* Before the visit is paid, the API doesn't send any history */}
        {status !== "pending" && (
          <section aria-label="Medical history">
            <h3 className="text-lg">Earlier visits</h3>
            {visit.history.length > 0 ? (
              <ul className="mt-2 divide-y border-t text-sm">
                {visit.history.map((entry) => (
                  <li key={entry.date} className="py-2.5">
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
        )}

        {visit.mode === "online" && (status === "confirmed" || status === "in-progress") && (
          <VideoLinkForm
            key={visit._id}
            videoLink={visit.videoLink}
            isBusy={isSaving}
            isSaving={saving === "link"}
            onSave={(videoLink) =>
              save(
                "link",
                () => saveVideoLink(visit._id, videoLink),
                videoLink ? "Video link saved" : "Video link removed",
              )
            }
          />
        )}

        <div className="border-t pt-6">
          {status === "pending" && (
            <p className="text-sm text-muted-foreground">
              This patient hasn&apos;t paid yet. You can see them once the booking is confirmed.
            </p>
          )}

          {status === "confirmed" && (
            <section aria-label="Attendance">
              <h3 className="text-lg">Attendance</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  variant={attendance === "arrived" ? "secondary" : "outline"}
                  size="lg"
                  aria-pressed={attendance === "arrived"}
                  disabled={isSaving}
                  onClick={() => mark("arrived")}
                >
                  {saving === "attendance" && attendance === "arrived" && spinner}
                  Arrived
                </Button>
                <Button
                  variant={attendance === "no-show" ? "secondary" : "outline"}
                  size="lg"
                  aria-pressed={attendance === "no-show"}
                  disabled={isSaving}
                  onClick={() => mark("no-show")}
                >
                  {saving === "attendance" && attendance === "no-show" && spinner}
                  Didn&apos;t come
                </Button>
              </div>
              <Button
                size="lg"
                className="mt-5"
                disabled={isSaving || attendance !== "arrived"}
                onClick={() => save("start", () => updateVisit(visit._id, { status: "in-progress" }))}
              >
                {saving === "start" ? "Starting…" : "Start consultation"}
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
              isBusy={isSaving}
              isSaving={saving === "visit"}
              onComplete={(prescription, file) =>
                save(
                  "visit",
                  () => completeVisit(visit._id, prescription, file),
                  "Consultation completed",
                )
              }
            />
          )}

          {status === "completed" && visit.prescription && (
            <section aria-label="Prescription">
              <h3 className="mb-3 text-lg">Prescription</h3>
              <PrescriptionView prescription={visit.prescription} />
              {visit.attachment && <AttachmentLink attachment={visit.attachment} />}
            </section>
          )}
        </div>
      </div>
    </article>
  );
}
