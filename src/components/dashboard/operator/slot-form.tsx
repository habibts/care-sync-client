"use client";

import { useState, useTransition } from "react";
import type { SlotValues } from "@/app/actions/slots";
import { ChoiceCards } from "@/components/shared/choice-cards";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useFormFields } from "@/hooks/use-form-fields";
import { formatTime, toDateKey, toTimeKey } from "@/lib/format";
import { findOverlap, MAX_SLOT_MINUTES, MIN_SLOT_MINUTES, toIso } from "@/lib/slots";
import type { ActionResult, ConsultationMode, DoctorSlot } from "@/types";

const modes = [
  { value: "in-person", label: "In person" },
  { value: "online", label: "Online" },
] as const;

/** Adds a slot, or edits `slot` when one is given. */
export function SlotForm({
  slot,
  slots,
  defaultFee,
  doctorName,
  clinicName,
  onSave,
  onClose,
}: {
  slot?: DoctorSlot;
  slots: DoctorSlot[];
  defaultFee: number;
  doctorName: string;
  clinicName: string;
  onSave: (values: SlotValues) => Promise<ActionResult>;
  onClose: () => void;
}) {
  const [mode, setMode] = useState<ConsultationMode>(slot?.mode ?? "in-person");
  const [isSaving, startSaving] = useTransition();
  const [problem, setProblem] = useState<string>(); // what the server said
  const { fields, showErrors, bind, fieldProps } = useFormFields("slot", {
    date: slot ? toDateKey(slot.startsAt) : "",
    start: slot ? toTimeKey(slot.startsAt) : "",
    end: slot ? toTimeKey(slot.endsAt) : "",
    fee: String(slot?.fee ?? defaultFee),
  });

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setProblem(undefined);
    const { date, start, end } = fields;
    const startsAt = toIso(date, start);
    const endsAt = toIso(date, end);
    const minutes = (Date.parse(endsAt) - Date.parse(startsAt)) / 60_000;
    const fee = Number(fields.fee);
    const errors: Partial<Record<keyof typeof fields, string>> = {};

    if (!date) errors.date = "Choose a date.";
    if (!start) errors.start = "Choose a start time.";
    else if (date && Date.parse(startsAt) <= Date.now())
      errors.start = "This time has already passed.";
    if (!end) errors.end = "Choose an end time.";
    else if (start && minutes <= 0) errors.end = "The end must be after the start.";
    else if (start && (minutes < MIN_SLOT_MINUTES || minutes > MAX_SLOT_MINUTES))
      errors.end = `A slot can be ${MIN_SLOT_MINUTES} to ${MAX_SLOT_MINUTES} minutes long.`;
    if (!Number.isInteger(fee) || fee < 100 || fee > 20_000)
      errors.fee = "Enter a fee from 100 to 20,000 taka.";

    if (Object.keys(errors).length === 0) {
      const clash = findOverlap(slots, startsAt, endsAt, slot?._id);
      if (clash)
        errors.start = `Overlaps your ${formatTime(clash.startsAt)} to ${formatTime(clash.endsAt)} slot.`;
    }
    if (!showErrors(errors)) return;
    startSaving(async () => {
      const result = await onSave({ startsAt, endsAt, fee, mode });
      if (!result.ok) setProblem(result.message);
    });
  }

  return (
    <form method="post" onSubmit={handleSubmit} noValidate className="grid gap-5">
      <FormField {...fieldProps("date")} label="Date">
        <Input {...bind("date")} type="date" className="h-11" />
      </FormField>
      <div className="grid grid-cols-2 gap-4">
        <FormField {...fieldProps("start")} label="Start time">
          <Input {...bind("start")} type="time" className="h-11" />
        </FormField>
        <FormField {...fieldProps("end")} label="End time">
          <Input {...bind("end")} type="time" className="h-11" />
        </FormField>
      </div>
      <ChoiceCards
        legend="Consultation type"
        name="slot-mode"
        options={modes}
        value={mode}
        onChange={setMode}
      />
      <FormField {...fieldProps("fee")} label="Consultation fee (৳)">
        <Input {...bind("fee")} type="number" inputMode="numeric" min={100} className="h-11" />
      </FormField>
      <p className="text-sm text-muted-foreground">
        Added from your account: {doctorName}, {clinicName}
      </p>
      {problem && (
        <p role="alert" className="text-sm text-destructive">
          {problem}
        </p>
      )}
      <DialogFooter>
        <Button type="button" variant="outline" size="lg" onClick={onClose}>
          Close
        </Button>
        <Button type="submit" size="lg" disabled={isSaving}>
          {isSaving ? "Saving…" : slot ? "Save slot" : "Add slot"}
        </Button>
      </DialogFooter>
    </form>
  );
}
