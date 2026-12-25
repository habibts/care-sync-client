"use client";

import { startTransition, useState, useTransition } from "react";
import { LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { removeSlot, saveSlot, type SlotValues } from "@/app/actions/slots";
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
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatFee, formatLongDay, formatTime } from "@/lib/format";
import { settle } from "@/lib/settle";
import { groupByDay } from "@/lib/slots";
import type { DoctorSlot, DoctorSummary } from "@/types";

/** Adds, changes and removes the doctor's slots. The new list comes back together with each answer. */
export function ScheduleManager({
  slots,
  doctor,
}: {
  slots: DoctorSlot[];
  doctor: Pick<DoctorSummary, "name" | "clinic" | "consultationFee">;
}) {
  // "new" adds a slot, a slot edits it, null keeps the window closed
  const [editing, setEditing] = useState<DoctorSlot | "new" | null>(null);

  const openCount = slots.filter((slot) => !slot.isBooked).length;

  async function save(values: SlotValues) {
    const id = editing === "new" ? undefined : editing?._id;
    const result = await settle(saveSlot(values, id));
    if (result.ok) {
      // As a transition, the window closes at the moment the new list appears
      startTransition(() => setEditing(null));
      toast.success(id ? "Slot updated" : "Slot added");
    }
    return result;
  }

  return (
    <>
      <DashboardHeading
        title="Schedule"
        description={`${openCount} open and ${slots.length - openCount} booked.`}
      >
        <Button size="lg" onClick={() => setEditing("new")}>
          <Plus aria-hidden="true" /> Add slot
        </Button>
      </DashboardHeading>

      <div className="grid gap-4">
        {groupByDay(slots).map(({ date, items }) => (
          <section
            key={date}
            className="surface grid animate-enter gap-x-6 gap-y-1 px-4 py-3 sm:px-5 xl:grid-cols-[13rem_1fr]"
            aria-label={formatLongDay(items[0].startsAt)}
          >
            <h2 className="pt-2.5 text-lg">{formatLongDay(items[0].startsAt)}</h2>
            <ul className="divide-y">
              {items.map((slot) => (
                <SlotRow key={slot._id} slot={slot} onEdit={() => setEditing(slot)} />
              ))}
            </ul>
          </section>
        ))}
        {slots.length === 0 && (
          <EmptyState title="You have no slots yet" description="Add one so patients can book you." />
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

function SlotRow({ slot, onEdit }: { slot: DoctorSlot; onEdit: () => void }) {
  const [isRemoving, startRemoving] = useTransition();
  const remove = () =>
    startRemoving(async () => {
      const result = await settle(removeSlot(slot._id));
      if (result.ok) toast.success("Slot removed");
      else toast.error("This slot wasn't removed", { description: result.message });
    });
  const time = `${formatTime(slot.startsAt)} to ${formatTime(slot.endsAt)}`;

  return (
    <li className="flex min-h-13 items-center gap-3 py-1.5">
      <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-6">
        <p className="font-semibold tabular-nums sm:w-46">{time}</p>
        <p className="text-sm text-muted-foreground">
          {slot.mode === "online" ? "Online" : "In person"}, {formatFee(slot.fee)}
        </p>
      </div>
      {slot.isBooked ? (
        <span className="rounded-sm bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground">
          Booked
        </span>
      ) : (
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon-lg"
            disabled={isRemoving}
            onClick={onEdit}
            aria-label={`Edit ${time}`}
          >
            <Pencil aria-hidden="true" />
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon-lg"
                disabled={isRemoving}
                aria-label={isRemoving ? `Removing ${time}` : `Remove ${time}`}
              >
                {isRemoving ? (
                  <LoaderCircle className="animate-spin" aria-hidden="true" />
                ) : (
                  <Trash2 aria-hidden="true" />
                )}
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
                <AlertDialogAction variant="destructive" onClick={remove}>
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
