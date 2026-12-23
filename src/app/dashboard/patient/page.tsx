import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, CircleCheck, FileText, Wallet } from "lucide-react";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { Notice } from "@/components/dashboard/notice";
import { NowPanel } from "@/components/dashboard/now-panel";
import { StatCards } from "@/components/dashboard/stat-cards";
import { AiHelpBanner } from "@/components/shared/ai-help-banner";
import { Button } from "@/components/ui/button";
import { getMyAppointments, getMyPayments } from "@/lib/api";
import { formatDate, formatFee, formatSlot, formatTime } from "@/lib/format";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Patient Dashboard" };

const base = "/dashboard/patient";

export default async function PatientDashboardPage() {
  const user = await requireUser("patient");
  const [appointments, payments] = await Promise.all([getMyAppointments(), getMyPayments()]);
  const next = appointments.find((a) => a.status === "confirmed" || a.status === "in-progress");
  const unpaid = appointments.filter((a) => a.status === "pending");
  const completed = appointments.filter((a) => a.status === "completed");
  const prescriptions = completed.filter((a) => a.prescription).slice(0, 3);
  const totalPaid = payments
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + p.amount, 0);

  const numbers = [
    {
      icon: <CalendarClock />,
      hue: 200,
      label: "Upcoming",
      value: appointments.filter((a) => a.status === "confirmed").length + unpaid.length,
      href: `${base}/appointments?view=upcoming`,
    },
    { icon: <CircleCheck />, hue: 160, label: "Completed", value: completed.length, href: `${base}/appointments?view=completed` },
    { icon: <Wallet />, hue: 72, label: "Total paid", value: formatFee(totalPaid), href: `${base}/payments` },
  ];

  return (
    <>
      <DashboardHeading
        title={`Hello, ${user.name.split(" ")[0]}`}
        description="Here's what's coming up."
      >
        <Button size="lg" asChild>
          <Link href="/doctors">Book an appointment</Link>
        </Button>
      </DashboardHeading>

      <div className="grid gap-6">
        {unpaid.map((appointment) => (
          <Notice
            key={appointment._id}
            action={
              <Button asChild>
                <Link href={`${base}/appointments?view=upcoming`}>Pay or cancel</Link>
              </Button>
            }
          >
            <strong className="font-semibold">
              Your appointment with {appointment.doctor.name} isn&apos;t confirmed yet.
            </strong>{" "}
            Pay {formatFee(appointment.fee)}
            {appointment.payBefore && ` before ${formatTime(appointment.payBefore)}`} to keep{" "}
            {formatSlot(appointment.startsAt)}.
          </Notice>
        ))}

        {next ? (
          <NowPanel
            title={next.status === "in-progress" ? "Happening now" : "Next appointment"}
            startsAt={next.startsAt}
            name={next.doctor.name}
            details={[
              next.doctor.specialization,
              next.mode === "online"
                ? "Online video call"
                : `${next.doctor.clinic.name}, ${next.doctor.city}`,
            ]}
            href={`${base}/appointments/${next._id}`}
            action="View details"
          />
        ) : (
          <p className="surface p-5">
            You have no confirmed appointments.{" "}
            <Link href="/doctors" className="text-link">
              Find a specialist
            </Link>
          </p>
        )}

        <StatCards stats={numbers} />

        {prescriptions.length > 0 && (
          <section aria-labelledby="recent-prescriptions">
            <h2 id="recent-prescriptions" className="text-xl">
              Recent prescriptions
            </h2>
            <ul className="surface mt-3 divide-y overflow-hidden">
              {prescriptions.map((appointment) => (
                <li key={appointment._id}>
                  <Link
                    href={`${base}/appointments/${appointment._id}`}
                    className="group grid grid-cols-[auto_1fr] items-center gap-x-4 px-4 py-3.5 transition-colors outline-none hover:bg-muted focus-visible:bg-muted sm:grid-cols-[auto_1.3fr_1fr_auto] sm:px-5"
                  >
                    <FileText
                      className="row-span-3 size-5 text-primary transition-transform duration-300 group-hover:scale-115 sm:row-span-1"
                      aria-hidden="true"
                    />
                    <span className="font-semibold">
                      {appointment.reason || appointment.doctor.specialization}
                    </span>
                    <span className="text-sm">{appointment.doctor.name}</span>
                    <span className="text-sm text-muted-foreground tabular-nums">
                      {formatDate(appointment.startsAt)}
                    </span>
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
