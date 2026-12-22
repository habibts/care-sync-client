"use client";

import { useState } from "react";
import Image from "next/image";
import { ExternalLink } from "lucide-react";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/lib/format";
import type { DoctorApplication } from "@/types";

/** Opens the application with its license, so an admin always sees it before deciding. */
export function ApplicationReview({
  application,
  onDecide,
}: {
  application: DoctorApplication;
  /** Called without a reason to approve, and with one to reject. */
  onDecide: (rejectReason?: string) => void;
}) {
  const [isRejecting, setIsRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string>();
  const reasonId = `${application._id}-reason`;

  const details = [
    { label: "Specialty", value: `${application.specialization} (${application.department})` },
    { label: "Qualifications", value: application.qualifications.join(", ") },
    { label: "Experience", value: `${application.experienceYears} years` },
    { label: "Clinic", value: `${application.clinicName}, ${application.city}` },
    { label: "License number", value: application.licenseNumber },
    { label: "Phone", value: application.phone },
    { label: "Email", value: application.email },
  ];

  function handleOpenChange(isOpen: boolean) {
    // Start again from the details each time the window opens
    if (isOpen) {
      setIsRejecting(false);
      setReason("");
      setError(undefined);
    }
  }

  function handleReject(event: React.FormEvent) {
    event.preventDefault();
    if (reason.trim().length < 10) {
      setError("Tell the doctor what to fix, in at least 10 characters.");
      document.getElementById(reasonId)?.focus();
      return;
    }
    onDecide(reason.trim());
  }

  return (
    <Dialog onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className="shrink-0 self-start">
          Review<span className="sr-only"> {application.name}</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{application.name}</DialogTitle>
          <DialogDescription>Applied {formatDate(application.submittedAt)}</DialogDescription>
        </DialogHeader>

        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {details.map(({ label, value }) => (
            <div key={label} className="min-w-0">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="mt-0.5 font-medium break-words">{value}</dd>
            </div>
          ))}
        </dl>

        <a
          href={application.licenseUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group block"
        >
          <Image
            src={application.licenseUrl}
            alt={`Medical license of ${application.name}`}
            width={800}
            height={560}
            unoptimized
            className="w-full rounded-md border"
          />
          <span className="mt-2 inline-flex items-center gap-1.5 font-medium text-primary underline decoration-primary/35 underline-offset-4 group-hover:decoration-primary">
            Open license in a new tab <ExternalLink className="size-3.5" aria-hidden="true" />
          </span>
        </a>

        {isRejecting ? (
          <form method="post" onSubmit={handleReject} noValidate className="grid gap-4">
            <FormField id={reasonId} label="Reason for the doctor" error={error}>
              <Textarea
                id={reasonId}
                autoFocus
                value={reason}
                onChange={(event) => {
                  setReason(event.target.value);
                  setError(undefined);
                }}
                maxLength={500}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${reasonId}-error` : undefined}
                className="min-h-24"
              />
            </FormField>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => setIsRejecting(false)}
              >
                Go back
              </Button>
              <Button type="submit" variant="destructive" size="lg">
                Reject application
              </Button>
            </DialogFooter>
          </form>
        ) : (
          <DialogFooter>
            <Button variant="outline" size="lg" onClick={() => setIsRejecting(true)}>
              Reject
            </Button>
            <Button size="lg" onClick={() => onDecide()}>
              Approve and add badge
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
