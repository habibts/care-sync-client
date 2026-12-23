"use client";

import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { updateDoctor } from "@/app/actions/admin";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { getInitials } from "@/lib/format";
import { settle } from "@/lib/settle";
import type { ManagedDoctor } from "@/types";

/** One doctor with the verified badge switch and the suspend or reactivate button. */
export function DoctorRow({ doctor }: { doctor: ManagedDoctor }) {
  const [isSaving, startSaving] = useTransition();
  // The switch moves at once, and goes back by itself if saving fails
  const [hasBadge, setHasBadge] = useOptimistic(doctor.isVerifiedBadge);
  const badgeId = `badge-${doctor._id}`;

  const update = (change: Parameters<typeof updateDoctor>[1], message: string) =>
    startSaving(async () => {
      if (change.isVerifiedBadge !== undefined) setHasBadge(change.isVerifiedBadge);
      const result = await settle(updateDoctor(doctor._id, change));
      if (result.ok) toast.success(message);
      else toast.error(`${doctor.name} wasn't changed`, { description: result.message });
    });

  return (
    <li className="surface surface-hover flex animate-enter flex-col gap-4 p-4 md:flex-row md:items-center md:gap-6">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar className="size-12 rounded-md after:rounded-md">
          <AvatarImage src={doctor.image} alt="" className="rounded-md" />
          <AvatarFallback className="rounded-md">{getInitials(doctor.name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="font-semibold">{doctor.name}</p>
          <p className="text-sm text-muted-foreground">
            {doctor.specialization}, {doctor.city}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-6">
        {doctor.status === "active" ? (
          <>
            <label htmlFor={badgeId} className="flex items-center gap-2.5 text-sm">
              <Switch
                id={badgeId}
                checked={hasBadge}
                disabled={isSaving}
                onCheckedChange={(isOn) =>
                  update(
                    { isVerifiedBadge: isOn },
                    isOn ? `Badge added for ${doctor.name}` : `Badge removed for ${doctor.name}`,
                  )
                }
              />
              Verified badge
              <span className="sr-only"> for {doctor.name}</span>
            </label>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" disabled={isSaving}>
                  Suspend<span className="sr-only"> {doctor.name}</span>
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Suspend {doctor.name}?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Patients won&apos;t be able to find or book them until you reactivate the
                    account.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep active</AlertDialogCancel>
                  <AlertDialogAction
                    variant="destructive"
                    onClick={() =>
                      update({ status: "suspended" }, `${doctor.name} is suspended`)
                    }
                  >
                    Suspend doctor
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>
        ) : (
          <Button
            variant="outline"
            disabled={isSaving}
            onClick={() => update({ status: "active" }, `${doctor.name} is active again`)}
          >
            Reactivate<span className="sr-only"> {doctor.name}</span>
          </Button>
        )}
      </div>
    </li>
  );
}
