"use client";

import { startTransition, useState, useTransition } from "react";
import Image from "next/image";
import { ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { decideApplication } from "@/app/actions/admin";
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
import { settle } from "@/lib/settle";
import type { DoctorApplication } from "@/types";

/** Opens the application with its license, so an admin always sees it before deciding. */
export function ApplicationReview({ application }: { application: DoctorApplication }) {
  const { license } = application;
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, startSaving] = useTransition();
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
    { label: "Email", value: application.email },
    { label: "Phone", value: application.phone },
  ].filter(({ value }) => value);

  function handleOpenChange(willOpen: boolean) {
    if (isSaving) return;
    setIsOpen(willOpen);
    // Start again from the details each time the window opens
    if (willOpen) {
      setIsRejecting(false);
      setReason("");
      setError(undefined);
    }
  }

  /** Approves without a reason, and rejects with one */
  const decide = (rejectReason?: string) =>
    startSaving(async () => {
      const result = await settle(decideApplication(application, rejectReason));
      if (!result.ok) {
        toast.error("Your decision wasn't saved", { description: result.message });
        return;
      }
      // As a transition, the window closes at the moment the new list appears
      startTransition(() => setIsOpen(false));
      toast.success(`${application.name} ${rejectReason ? "was rejected" : "is approved"}`);
    });

  function handleReject(event: React.FormEvent) {
    event.preventDefault();
    if (reason.trim().length < 10) {
      setError("Tell the doctor what to fix, in at least 10 characters.");
      document.getElementById(reasonId)?.focus();
      return;
    }
    decide(reason.trim());
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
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

        {license && (
          <a href={license.url} target="_blank" rel="noopener noreferrer" className="group block">
            {/* A PDF can't be shown as a picture, so it only gets the link */}
            {license.type !== "application/pdf" && (
              <Image
                src={license.url}
                alt={`Medical license of ${application.name}`}
                width={800}
                height={560}
                unoptimized
                className="h-auto w-full rounded-md border"
              />
            )}
            <span className="mt-2 inline-flex items-center gap-1.5 font-medium text-primary underline decoration-primary/35 underline-offset-4 group-hover:decoration-primary">
              Open license in a new tab <ExternalLink className="size-3.5" aria-hidden="true" />
            </span>
          </a>
        )}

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
                disabled={isSaving}
                onClick={() => setIsRejecting(false)}
              >
                Go back
              </Button>
              <Button type="submit" variant="destructive" size="lg" disabled={isSaving}>
                {isSaving ? "Rejecting…" : "Reject application"}
              </Button>
            </DialogFooter>
          </form>
        ) : (
          <DialogFooter>
            <Button
              variant="outline"
              size="lg"
              disabled={isSaving}
              onClick={() => setIsRejecting(true)}
            >
              Reject
            </Button>
            <Button size="lg" disabled={isSaving} onClick={() => decide()}>
              {isSaving ? "Approving…" : "Approve and add badge"}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
