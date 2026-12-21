"use client";

import { useState } from "react";
import { CalendarPlus, Hospital, Pencil, Trash2, Video } from "lucide-react";
import { toast } from "sonner";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { SlotForm } from "@/components/dashboard/operator/slot-form";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatFee, formatLongDay, formatTime } from "@/lib/format";
import type { DoctorSlot, DoctorSummary } from "@/types";

const PREVIEW_NOTE = "This is a preview, so it resets when you refresh the page.";

export function ScheduleManager({
  slots: initial,
  doctor,
}: {
  slots: DoctorSlot[];
  doctor: Pick<DoctorSummary, "name" | "clinic" | "consultationFee">;
}) {
  const [slots, setSlots] = useState(initial);
  // "new" adds a slot, a slot edits it, null keeps the window closed
  const [editing, setEditing] = useState<DoctorSlot | "new" | null>(null);

  const days = [...new Set(slots.map((slot) => slot.startsAt.slice(0, 10)))];
  const openCount = slots.filter((slot) => !slot.isBooked).length;

  function save(values: Pick<DoctorSlot, "startsAt" | "endsAt" | "fee" | "mode">) {
    // TODO (slots step): POST /api/slots or PATCH /api/slots/:id. The server adds the doctor
    // and clinic from the session and checks for overlaps again before saving.
    const isNew = editing === "new" || editing === null;
    const saved: DoctorSlot = isNew
      ? { _id: `new-${values.startsAt}`, isBooked: false, ...values }
      : { ...editing, ...values };
    setSlots((current) =>
      [...current.filter((slot) => slot._id !== saved._id), saved].sort((a, b) =>
        a.startsAt.localeCompare(b.startsAt),
      ),
    );
    setEditing(null);
    toast.success(isNew ? "Slot added" : "Slot updated", { description: PREVIEW_NOTE });
  }

  function remove(id: string) {
    // TODO (slots step): DELETE /api/slots/:id. The server must refuse booked slots.
    setSlots((current) => current.filter((slot) => slot._id !== id));
    toast.success("Slot removed", { description: PREVIEW_NOTE });
  }

  return (
    <>
      <DashboardHeading
        title="Schedule"
        description={`${openCount} open and ${slots.length - openCount} booked.`}
      >
        <Button size="lg" onClick={() => setEditing("new")}>
          <CalendarPlus aria-hidden="true" /> Add slot
        </Button>
      </DashboardHeading>

      <div className="grid gap-7">
        {days.map((day) => {
          const daySlots = slots.filter((slot) => slot.startsAt.startsWith(day));
          return (
            <section key={day} aria-label={formatLongDay(daySlots[0].startsAt)}>
              <h2 className="font-semibold">{formatLongDay(daySlots[0].startsAt)}</h2>
              <ul className="mt-3 divide-y rounded-2xl border bg-card shadow-sm">
                {daySlots.map((slot) => (
                  <SlotRow
                    key={slot._id}
                    slot={slot}
                    onEdit={() => setEditing(slot)}
                    onRemove={() => remove(slot._id)}
                  />
                ))}
              </ul>
            </section>
          );
        })}
        {days.length === 0 && (
          <p className="rounded-2xl border border-dashed px-6 py-14 text-center text-muted-foreground">
            You have no slots yet. Add one so patients can book you.
          </p>
        )}
      </div>

      <Dialog open={editing !== null} onOpenChange={(isOpen) => !isOpen && setEditing(null)}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editing === "new" ? "Add a slot" : "Edit slot"}</DialogTitle>
            <DialogDescription>Times are in Bangladesh time.</DialogDescription>
          </DialogHeader>
          {editing !== null && (
            <SlotForm
              slot={editing === "new" ? undefined : editing}
              slots={slots}
              defaultFee={doctor.consultationFee}
              doctorName={doctor.name}
              clinicName={doctor.clinic.name}
              onSave={save}
              onClose={() => setEditing(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function SlotRow({
  slot,
  onEdit,
  onRemove,
}: {
  slot: DoctorSlot;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const time = `${formatTime(slot.startsAt)} to ${formatTime(slot.endsAt)}`;
  const ModeIcon = slot.mode === "online" ? Video : Hospital;

  return (
    <li className="flex min-h-15 items-center gap-3 px-4 py-3 sm:px-5">
      <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-6">
        <p className="font-medium tabular-nums sm:w-44">{time}</p>
        <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground sm:mt-0">
          <ModeIcon className="size-4 shrink-0" aria-hidden="true" />
          {slot.mode === "online" ? "Online" : "In person"}, {formatFee(slot.fee)}
        </p>
      </div>
      {slot.isBooked ? (
        <span className="rounded-full bg-secondary px-2.5 py-0.5 text-sm font-medium text-secondary-foreground">
          Booked
        </span>
      ) : (
        <div className="flex gap-1">
          <Button variant="ghost" size="icon-lg" onClick={onEdit} aria-label={`Edit ${time}`}>
            <Pencil aria-hidden="true" />
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon-lg" aria-label={`Remove ${time}`}>
                <Trash2 aria-hidden="true" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Remove this slot?</AlertDialogTitle>
                <AlertDialogDescription>
                  {formatLongDay(slot.startsAt)}, {time}. Patients won&apos;t be able to book it.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep it</AlertDialogCancel>
                <AlertDialogAction variant="destructive" onClick={onRemove}>
                  Remove slot
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}
    </li>
  );
}
