"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { CancelButton } from "@/components/dashboard/patient/cancel-button";
import { PayButton } from "@/components/dashboard/patient/pay-button";
import { ViewTabs } from "@/components/dashboard/view-tabs";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { formatFee, formatShortDay, formatTime } from "@/lib/format";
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
  appointments: initial,
  view,
}: {
  appointments: Appointment[];
  view?: string;
}) {
  const [appointments, setAppointments] = useState(initial);
  const active = views.find((v) => v.value === view) ?? views[0];
  const visible = appointments.filter((a) => active.statuses.includes(a.status));

  function cancel(id: string) {
    // TODO (booking step): PATCH /api/appointments/:id/cancel first, and only change
    // the list when the server agrees. The server must allow this for pending ones only.
    setAppointments((current) =>
      current.map((a) => (a._id === id ? { ...a, status: "cancelled" } : a)),
    );
    toast.success("Appointment cancelled", {
      description: "This is a preview, so it will come back when you refresh the page.",
    });
  }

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
            <AppointmentRow
              key={appointment._id}
              appointment={appointment}
              onCancel={() => cancel(appointment._id)}
            />
          ))}
        </ul>
      )}
    </>
  );
}

function AppointmentRow({
  appointment,
  onCancel,
}: {
  appointment: Appointment;
  onCancel: () => void;
}) {
  const { doctor, status, mode } = appointment;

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
          {mode === "online" ? "Online" : doctor.clinic.name}. Booking {appointment._id}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {status === "pending" && (
            <>
              <PayButton amountLabel={formatFee(doctor.consultationFee)} />
              <CancelButton appointment={appointment} onConfirm={onCancel} />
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
        </div>
      </div>

      <div className="justify-self-end pt-0.5">
        <StatusBadge status={status} />
      </div>
    </li>
  );
}
