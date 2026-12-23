"use client";

import { useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { cancelAppointment } from "@/app/actions/appointments";
import { CancelButton } from "@/components/dashboard/patient/cancel-button";
import { PayButton } from "@/components/dashboard/patient/pay-button";
import { ViewTabs } from "@/components/dashboard/view-tabs";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { bookingNumber, formatFee, formatShortDay, formatTime } from "@/lib/format";
import { settle } from "@/lib/settle";
import type { Appointment, AppointmentStatus } from "@/types";

const views: { value: string; label: string; statuses: AppointmentStatus[]; empty: string }[] = [
  {
    value: "upcoming",
    label: "Upcoming",
    statuses: ["pending", "confirmed", "in-progress"],
    empty: "You have no upcoming appointments.",
  },
  {
    value: "completed",
    label: "Completed",
    statuses: ["completed"],
    empty: "Your finished consultations will appear here.",
  },
  {
    value: "cancelled",
    label: "Cancelled",
    statuses: ["cancelled"],
    empty: "You have no cancelled appointments.",
  },
];

/** The chosen view lives in the URL (?view=completed), so Back and refresh keep it. */
export function AppointmentList({
  appointments,
  view,
}: {
  appointments: Appointment[];
  view?: string;
}) {
  const active = views.find((v) => v.value === view) ?? views[0];
  const visible = appointments.filter((a) => active.statuses.includes(a.status));

  return (
    <>
      <ViewTabs
        label="Filter appointments"
        path="/dashboard/patient/appointments"
        views={views.map((v) => ({
          value: v.value,
          label: v.label,
          count: appointments.filter((a) => v.statuses.includes(a.status)).length,
        }))}
        active={active.value}
      />

      {visible.length === 0 ? (
        <EmptyState title={active.empty} className="mt-5">
          <Button asChild>
            <Link href="/doctors">Find a specialist</Link>
          </Button>
        </EmptyState>
      ) : (
        <ul className="mt-5 grid gap-4">
          {visible.map((appointment) => (
            <AppointmentRow key={appointment._id} appointment={appointment} />
          ))}
        </ul>
      )}
    </>
  );
}

function AppointmentRow({ appointment }: { appointment: Appointment }) {
  const { doctor, status, mode } = appointment;
  const [isCancelling, startCancelling] = useTransition();

  // The new list comes back together with the answer
  const cancel = () =>
    startCancelling(async () => {
      const result = await settle(cancelAppointment(appointment._id));
      if (result.ok) toast.success("Appointment cancelled");
      else toast.error("This appointment wasn't cancelled", { description: result.message });
    });

  return (
    <li className="surface surface-hover grid animate-enter grid-cols-[1fr_auto] gap-x-6 gap-y-3 p-4 sm:p-5 md:grid-cols-[8.5rem_1fr_auto]">
      <p className="max-md:flex max-md:items-baseline max-md:gap-2 md:rounded-lg md:bg-secondary/60 md:p-3 md:text-center md:text-secondary-foreground">
        <span className="block font-heading text-xl font-semibold tabular-nums">
          {formatTime(appointment.startsAt)}
        </span>
        <span className="block text-sm">{formatShortDay(appointment.startsAt)}</span>
      </p>

      <div className="min-w-0 max-md:order-last max-md:col-span-2">
        <h2 className="text-lg">{doctor.name}</h2>
        <p className="text-sm">{doctor.specialization}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {mode === "online" ? "Online" : doctor.clinic.name}. Booking {bookingNumber(appointment._id)}
        </p>
        {status === "pending" && appointment.payBefore && (
          <p className="mt-1 text-sm font-medium">
            Pay before {formatTime(appointment.payBefore)} to keep this time.
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          {status === "pending" && (
            <>
              <PayButton appointmentId={appointment._id} amountLabel={formatFee(appointment.fee)} />
              <CancelButton appointment={appointment} isBusy={isCancelling} onConfirm={cancel} />
            </>
          )}
          {status === "cancelled" && (
            <Button variant="outline" asChild>
              <Link href={`/doctors/${doctor._id}#book`} aria-label={`Book ${doctor.name} again`}>
                Book again
              </Link>
            </Button>
          )}
          {status !== "pending" && status !== "cancelled" && (
            <Button variant="outline" asChild>
              <Link
                href={`/dashboard/patient/appointments/${appointment._id}`}
                aria-label={`${status === "completed" ? "View prescription" : "View details"}, ${doctor.name}`}
              >
                {status === "completed" ? "View prescription" : "View details"}
              </Link>
            </Button>
          )}
          {status === "completed" && !appointment.isReviewed && (
            <Button variant="outline" asChild>
              <Link
                href={`/dashboard/patient/appointments/${appointment._id}#review`}
                aria-label={`Write a review of ${doctor.name}`}
              >
                Write a review
              </Link>
            </Button>
          )}
        </div>
      </div>

      <div className="justify-self-end pt-0.5">
        <StatusBadge status={status} />
      </div>
    </li>
  );
}
