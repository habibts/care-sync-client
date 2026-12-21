import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarClock, CircleAlert, FileText, Hospital, Video } from "lucide-react";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { AiHelpBanner } from "@/components/shared/ai-help-banner";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { getMyAppointments, getMyPayments } from "@/data/sample-patient";
import { sampleProfile } from "@/data/sample-user";
import { formatDate, formatFee, formatSlot } from "@/lib/format";

export const metadata: Metadata = { title: "Patient Dashboard" };

const base = "/dashboard/patient";

export default function PatientDashboardPage() {
  const appointments = getMyAppointments();
  const next = appointments.find((a) => a.status === "confirmed" || a.status === "in-progress");
  const unpaid = appointments.filter((a) => a.status === "pending");
  const completed = appointments.filter((a) => a.status === "completed");
  const prescriptions = completed.filter((a) => a.prescription).slice(0, 3);
  const totalPaid = getMyPayments()
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + p.amount, 0);

  const numbers = [
    {
      label: "Upcoming",
      value: appointments.filter((a) => a.status === "confirmed").length + unpaid.length,
      href: `${base}/appointments?view=upcoming`,
    },
    { label: "Completed", value: completed.length, href: `${base}/appointments?view=completed` },
    { label: "Total paid", value: formatFee(totalPaid), href: `${base}/payments` },
  ];

  return (
    <>
      <DashboardHeading
        title={`Hello, ${sampleProfile.name.split(" ")[0]}`}
        description="Here's what's coming up."
      >
        <Button size="lg" asChild>
          <Link href="/doctors">Book an appointment</Link>
        </Button>
      </DashboardHeading>

      <div className="grid gap-5">
        {unpaid.map((appointment) => (
          <div
            key={appointment._id}
            className="flex flex-col gap-4 rounded-2xl border border-warning/50 bg-warning/10 p-5 sm:flex-row sm:items-center"
          >
            <CircleAlert className="size-5 shrink-0 text-warning-foreground" aria-hidden="true" />
            <p className="flex-1 text-sm leading-relaxed">
              <strong className="font-semibold">
                Your appointment with {appointment.doctor.name} isn&apos;t confirmed yet.
              </strong>{" "}
              Pay {formatFee(appointment.doctor.consultationFee)} to keep{" "}
              {formatSlot(appointment.startsAt)}.
            </p>
            <Button variant="outline" size="lg" className="shrink-0" asChild>
              <Link href={`${base}/appointments?view=upcoming`}>Pay or cancel</Link>
            </Button>
          </div>
        ))}

        <section
          className="rounded-2xl border bg-card p-6 shadow-sm"
          aria-labelledby="next-appointment"
        >
          <h2 id="next-appointment" className="text-lg font-semibold">
            Next appointment
          </h2>
          {next ? (
            <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center">
              <Image
                src={next.doctor.image}
                alt=""
                width={80}
                height={80}
                className="size-20 shrink-0 rounded-2xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <p className="text-lg font-semibold">{next.doctor.name}</p>
                  <StatusBadge status={next.status} />
                </div>
                <p className="mt-2 flex items-center gap-2 font-medium">
                  <CalendarClock className="size-4 shrink-0 text-primary" aria-hidden="true" />
                  {formatSlot(next.startsAt)}
                </p>
                <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                  {next.mode === "online" ? (
                    <>
                      <Video className="size-4 shrink-0" aria-hidden="true" /> Online video call
                    </>
                  ) : (
                    <>
                      <Hospital className="size-4 shrink-0" aria-hidden="true" />
                      {next.doctor.clinic.name}, {next.doctor.city}
                    </>
                  )}
                </p>
              </div>
              <Button size="lg" className="shrink-0" asChild>
                <Link href={`${base}/appointments/${next._id}`}>View details</Link>
              </Button>
            </div>
          ) : (
            <p className="mt-3 text-muted-foreground">
              You have no confirmed appointments.{" "}
              <Link href="/doctors" className="font-medium text-primary hover:underline">
                Find a specialist
              </Link>
            </p>
          )}
        </section>

        <ul className="grid grid-cols-3 divide-x rounded-2xl border bg-card shadow-sm">
          {numbers.map((item) => (
            <li key={item.label}>
              <Link href={item.href} className="group block px-4 py-5 sm:px-6">
                <span className="block font-heading text-2xl font-bold tabular-nums sm:text-3xl">
                  {item.value}
                </span>
                <span className="mt-1 block text-sm text-muted-foreground group-hover:text-primary group-hover:underline">
                  {item.label}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {prescriptions.length > 0 && (
          <section
            className="rounded-2xl border bg-card p-6 shadow-sm"
            aria-labelledby="recent-prescriptions"
          >
            <h2 id="recent-prescriptions" className="text-lg font-semibold">
              Recent prescriptions
            </h2>
            <ul className="mt-3 divide-y">
              {prescriptions.map((appointment) => (
                <li key={appointment._id}>
                  <Link
                    href={`${base}/appointments/${appointment._id}`}
                    className="group flex items-center gap-3 py-3.5"
                  >
                    <FileText className="size-5 shrink-0 text-primary" aria-hidden="true" />
                    <span className="min-w-0 flex-1 text-sm">
                      <span className="block font-medium group-hover:text-primary">
                        {appointment.reason}
                      </span>
                      <span className="block text-muted-foreground">
                        {appointment.doctor.name}, {formatDate(appointment.startsAt)}
                      </span>
                    </span>
                    <ArrowRight className="size-4 text-muted-foreground" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <AiHelpBanner />
      </div>
    </>
  );
}
