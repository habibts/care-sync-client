"use client";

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
import type { ManagedDoctor } from "@/types";

/** One doctor with the verified badge switch and the suspend or reactivate button. */
export function DoctorRow({
  doctor,
  onUpdate,
}: {
  doctor: ManagedDoctor;
  onUpdate: (changes: Partial<ManagedDoctor>, message: string) => void;
}) {
  const badgeId = `badge-${doctor._id}`;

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
                checked={doctor.isVerifiedBadge}
                onCheckedChange={(isOn) =>
                  onUpdate(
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
                <Button variant="outline">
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
                      onUpdate({ status: "suspended" }, `${doctor.name} is suspended`)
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
            onClick={() => onUpdate({ status: "active" }, `${doctor.name} is active again`)}
          >
            Reactivate<span className="sr-only"> {doctor.name}</span>
          </Button>
        )}
      </div>
    </li>
  );
}
