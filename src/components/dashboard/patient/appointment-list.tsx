"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CalendarClock, CalendarSearch, Hospital, Video } from "lucide-react";
import { toast } from "sonner";
import { CancelButton } from "@/components/dashboard/patient/cancel-button";
import { PayButton } from "@/components/dashboard/patient/pay-button";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { formatFee, formatSlot } from "@/lib/format";
import { cn } from "@/lib/utils";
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
      <nav aria-label="Filter appointments" className="flex flex-wrap gap-2">
        {views.map((v) => (
          <Link
            key={v.value}
            href={`/dashboard/patient/appointments?view=${v.value}`}
            replace
            scroll={false}
            aria-current={v === active ? "true" : undefined}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
              v === active
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
            )}
          >
            {v.label}{" "}
            <span className="tabular-nums">
              ({appointments.filter((a) => v.statuses.includes(a.status)).length})
            </span>
          </Link>
        ))}
      </nav>

      {visible.length === 0 ? (
        <div className="mt-6 grid justify-items-center rounded-2xl border border-dashed px-6 py-14 text-center">
          <CalendarSearch className="size-8 text-muted-foreground" aria-hidden="true" />
          <p className="mt-4 font-medium">{active.empty}</p>
          <Button size="lg" className="mt-5" asChild>
            <Link href="/doctors">Find a specialist</Link>
          </Button>
        </div>
      ) : (
        <ul className="mt-6 grid gap-4">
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
  const ModeIcon = mode === "online" ? Video : Hospital;

  return (
    <li className="rounded-2xl border bg-card p-5 shadow-sm">
      <div className="flex gap-4">
        <Image
          src={doctor.image}
          alt=""
          width={56}
          height={56}
          className="size-14 shrink-0 rounded-xl object-cover"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1.5">
            <div className="min-w-0">
              <h2 className="font-semibold">{doctor.name}</h2>
              <p className="text-sm text-muted-foreground">{doctor.specialization}</p>
            </div>
            <StatusBadge status={status} />
          </div>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
            <p className="flex items-center gap-2 font-medium">
              <CalendarClock className="size-4 shrink-0 text-primary" aria-hidden="true" />
              {formatSlot(appointment.startsAt)}
            </p>
            <p className="flex items-center gap-2 text-muted-foreground">
              <ModeIcon className="size-4 shrink-0" aria-hidden="true" />
              {mode === "online" ? "Online" : doctor.clinic.name}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t pt-4">
        <p className="mr-auto text-sm text-muted-foreground">ID {appointment._id}</p>
        {status === "pending" && (
          <>
            <CancelButton appointment={appointment} onConfirm={onCancel} />
            <PayButton amountLabel={formatFee(doctor.consultationFee)} />
          </>
        )}
        {status === "cancelled" && (
          <Button variant="outline" size="lg" asChild>
            <Link href={`/doctors/${doctor._id}#book`}>Book again</Link>
          </Button>
        )}
        {status !== "pending" && status !== "cancelled" && (
          <Button variant="outline" size="lg" asChild>
            <Link
              href={`/dashboard/patient/appointments/${appointment._id}`}
              aria-label={`${status === "completed" ? "View prescription" : "View details"}, ${doctor.name}`}
            >
              {status === "completed" ? "View prescription" : "View details"}
            </Link>
          </Button>
        )}
      </div>
    </li>
  );
}
