"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { savePractice } from "@/app/actions/profile";
import { DoctorPhoto } from "@/components/shared/doctor-photo";
import { AboutFields, VisitFields } from "@/components/shared/practice-fields";
import { Button } from "@/components/ui/button";
import { useFormFields } from "@/hooks/use-form-fields";
import {
  findPracticeErrors,
  type PracticeFields,
  toPracticeFields,
  toPracticeValues,
} from "@/lib/practice";
import { settle } from "@/lib/settle";
import type { MyDoctorProfile } from "@/types";

/** An approved doctor's public page: what they can change themselves. */
export function PracticeForm({ doctor }: { doctor: MyDoctorProfile }) {
  const [isSaving, startSaving] = useTransition();
  const [problem, setProblem] = useState<string>(); // what the server said
  const saved = toPracticeFields(doctor);
  const form = useFormFields("practice", saved);
  const { fields, setField, showErrors, reset } = form;
  const names = Object.keys(saved) as (keyof PracticeFields)[];
  const hasChanges = names.some((name) => fields[name] !== saved[name]);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setProblem(undefined);
    if (!showErrors(findPracticeErrors(fields))) return;

    startSaving(async () => {
      const result = await settle(savePractice(toPracticeValues(fields)));
      if (!result.ok) return setProblem(result.message);
      // As the server saved it, e.g. without repeated conditions
      const latest = toPracticeFields(result.data);
      for (const name of names) setField(name, latest[name]);
      toast.success("Your public page is updated");
    });
  }

  return (
    <form method="post" onSubmit={handleSubmit} noValidate className="surface p-5 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="flex min-w-0 items-center gap-4">
          <DoctorPhoto
            src={doctor.image}
            alt="Your photo on the public page"
            width={64}
            height={64}
            className="size-16 shrink-0 rounded-lg object-cover"
          />
          <div className="min-w-0">
            <h2 className="text-2xl">What patients see</h2>
            <p className="text-sm wrap-anywhere text-muted-foreground">
              {doctor.name}, {doctor.specialization}
            </p>
          </div>
        </div>
        <Button variant="outline" asChild>
          <Link href={`/doctors/${doctor._id}`}>View public page</Link>
        </Button>
      </div>
      <p className="mt-4 max-w-prose text-sm text-muted-foreground">
        An admin has checked your name, specialty and qualifications, so they stay as they are here.
        To change them,{" "}
        <Link href="/contact" className="text-link">
          contact us
        </Link>
        . A new profile photo also appears here. If you remove your photo, patients still see the
        last one.
      </p>

      <div className="mt-7 grid gap-x-6 gap-y-5 sm:grid-cols-2">
        <VisitFields {...form} />
        <AboutFields {...form} />
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Slots you have already opened keep their fee.
      </p>

      {problem && (
        <p role="alert" className="mt-6 text-sm text-destructive">
          {problem}
        </p>
      )}
      <div className="mt-8 flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
        {hasChanges && (
          <Button
            type="button"
            variant="ghost"
            size="lg"
            disabled={isSaving}
            onClick={() => {
              reset();
              setProblem(undefined);
            }}
          >
            Undo changes
          </Button>
        )}
        <Button type="submit" size="lg" disabled={!hasChanges || isSaving}>
          {isSaving ? "Saving…" : "Save public page"}
        </Button>
      </div>
    </form>
  );
}
