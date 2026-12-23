import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AttachmentLink } from "@/components/dashboard/attachment-link";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { PrescriptionView } from "@/components/dashboard/prescription-view";
import { PrintButton } from "@/components/dashboard/print-button";
import { VideoCallButton } from "@/components/dashboard/video-call-button";
import { ReviewForm } from "@/components/dashboard/patient/review-form";
import { Stars } from "@/components/shared/rating";
import { StatusBadge } from "@/components/shared/status-badge";
import { getMyAppointment } from "@/lib/api";
import { bookingNumber, formatDate, formatFee, formatSlot } from "@/lib/format";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Appointment Details" };

export default async function AppointmentPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser("patient");
  const { id } = await params;
  const appointment = await getMyAppointment(id);
  if (!appointment) notFound();

  const { doctor, prescription, attachment, review, mode, status, videoLink } = appointment;
  const facts = [
    ["Patient", user.name],
    ["Doctor", `${doctor.name}, ${doctor.specialization}`],
    ["Date and time", formatSlot(appointment.startsAt)],
    ["Type", mode === "online" ? "Online video call" : `In person at ${doctor.clinic.name}, ${doctor.city}`],
    ["Reason for visit", appointment.reason || "Not given"],
    ["Consultation fee", formatFee(appointment.fee)],
  ];

  return (
    <>
      <Link
        href={`/dashboard/patient/appointments?view=${status === "completed" || status === "cancelled" ? status : "upcoming"}`}
        className="mb-4 inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-muted-foreground outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring print:hidden"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> My appointments
      </Link>
      <DashboardHeading title={`Appointment ${bookingNumber(appointment._id)}`}>
        {prescription && <PrintButton />}
      </DashboardHeading>

      <div className="surface animate-enter p-5 sm:p-7 print:p-0">
        <StatusBadge status={status} />
        <dl className="mt-5 grid gap-x-12 gap-y-5 border-y py-6 sm:grid-cols-2 print:grid-cols-2">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-0.5 font-medium">{value}</dd>
            </div>
          ))}
        </dl>

        {status === "confirmed" && mode === "in-person" && (
          <p className="mt-6 rounded-lg bg-muted px-5 py-4">
            Please arrive 10 minutes early and bring any earlier reports.
          </p>
        )}
        {(status === "confirmed" || status === "in-progress") && mode === "online" && (
          <div className="mt-6 rounded-lg bg-muted px-5 py-4">
            {videoLink ? (
              <>
                <p className="mb-4">Join at the start time. The call opens in a new tab.</p>
                <VideoCallButton href={videoLink} />
              </>
            ) : (
              <p>
                {doctor.name} will add the video call link here before the visit. Please open this
                page again shortly before the start time.
              </p>
            )}
          </div>
        )}

        {prescription && (
          <section className="mt-9" aria-labelledby="prescription-title">
            <h2 id="prescription-title" className="text-2xl">
              Prescription
            </h2>
            <div className="mt-4">
              <PrescriptionView prescription={prescription} />
              {attachment && <AttachmentLink attachment={attachment} />}
            </div>
          </section>
        )}
      </div>

      {status === "completed" && (
        <section
          id="review"
          aria-labelledby="review-title"
          className="surface mt-6 animate-enter scroll-mt-20 p-5 sm:p-7 print:hidden"
        >
          <h2 id="review-title" className="text-2xl">
            {review ? "Your review" : "How was your visit?"}
          </h2>
          <div className="mt-4">
            {review ? (
              <>
                <Stars rating={review.rating} />
                <p className="mt-2 max-w-prose text-pretty wrap-anywhere">{review.comment}</p>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {formatDate(review.createdAt)}.{" "}
                  <Link href={`/doctors/${doctor._id}#reviews`} className="text-link">
                    See it on {doctor.name}&apos;s page
                  </Link>
                </p>
              </>
            ) : (
              <ReviewForm appointmentId={appointment._id} doctorName={doctor.name} />
            )}
          </div>
        </section>
      )}
    </>
  );
}
