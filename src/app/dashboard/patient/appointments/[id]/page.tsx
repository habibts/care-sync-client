import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { PrintButton } from "@/components/dashboard/print-button";
import { StatusBadge } from "@/components/shared/status-badge";
import { getMyAppointments } from "@/data/sample-patient";
import { sampleProfile } from "@/data/sample-user";
import { formatFee, formatSlot } from "@/lib/format";

export const metadata: Metadata = { title: "Appointment Details" };

export default async function AppointmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // Only looks through this patient's own appointments. The server must do the same.
  const appointment = getMyAppointments().find((a) => a._id === id);
  if (!appointment) notFound();

  const { doctor, prescription, mode, status } = appointment;
  const facts = [
    ["Patient", sampleProfile.name],
    ["Doctor", `${doctor.name}, ${doctor.specialization}`],
    ["Date and time", formatSlot(appointment.startsAt)],
    ["Type", mode === "online" ? "Online video call" : `In person at ${doctor.clinic.name}, ${doctor.city}`],
    ["Reason for visit", appointment.reason],
    ["Consultation fee", formatFee(doctor.consultationFee)],
  ];

  return (
    <>
      <Link
        href={`/dashboard/patient/appointments?view=${status === "completed" || status === "cancelled" ? status : "upcoming"}`}
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground print:hidden"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> My appointments
      </Link>
      <DashboardHeading title={`Appointment ${appointment._id}`}>
        {prescription && <PrintButton />}
      </DashboardHeading>

      <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8 print:border-0 print:p-0 print:shadow-none">
        <StatusBadge status={status} />
        <dl className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2 print:grid-cols-2">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-0.5 font-medium">{value}</dd>
            </div>
          ))}
        </dl>

        {status === "confirmed" && (
          <p className="mt-6 rounded-xl bg-secondary/60 p-4 text-sm leading-relaxed">
            {mode === "online"
              ? "Your video call link will appear here 10 minutes before the start time."
              : "Please arrive 10 minutes early and bring any earlier reports."}
          </p>
        )}

        {prescription && (
          <section className="mt-8 border-t pt-6" aria-labelledby="prescription-title">
            <h2 id="prescription-title" className="text-xl font-semibold">
              Prescription
            </h2>
            <ul className="mt-4 divide-y rounded-xl border">
              {prescription.medicines.map((medicine) => (
                <li
                  key={medicine.name}
                  className="grid gap-1 px-4 py-3 text-sm sm:grid-cols-[1.2fr_1.5fr_auto] sm:gap-4"
                >
                  <span className="font-semibold">{medicine.name}</span>
                  <span>{medicine.dosage}</span>
                  <span className="text-muted-foreground">{medicine.duration}</span>
                </li>
              ))}
            </ul>
            <h3 className="mt-6 font-semibold">Doctor&apos;s notes</h3>
            <p className="mt-1.5 leading-relaxed text-muted-foreground">{prescription.advice}</p>
          </section>
        )}
      </div>
    </>
  );
}
