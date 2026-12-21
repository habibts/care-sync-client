"use client";

import { Hospital, Video } from "lucide-react";
import { useState } from "react";
import { ChoiceCards } from "@/components/shared/choice-cards";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useFormFields } from "@/hooks/use-form-fields";
import { formatTime } from "@/lib/format";
import { findOverlap, MAX_SLOT_MINUTES, MIN_SLOT_MINUTES, toIso } from "@/lib/slots";
import type { ConsultationMode, DoctorSlot } from "@/types";

const modes = [
  { value: "in-person", label: "In person", icon: Hospital },
  { value: "online", label: "Online", icon: Video },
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
  onSave: (values: Pick<DoctorSlot, "startsAt" | "endsAt" | "fee" | "mode">) => void;
  onClose: () => void;
}) {
  const [mode, setMode] = useState<ConsultationMode>(slot?.mode ?? "in-person");
  const { fields, showErrors, bind, fieldProps } = useFormFields("slot", {
    // ISO text in Bangladesh time: "2026-12-24T16:00:00+06:00"
    date: slot?.startsAt.slice(0, 10) ?? "",
    start: slot?.startsAt.slice(11, 16) ?? "",
    end: slot?.endsAt.slice(11, 16) ?? "",
    fee: String(slot?.fee ?? defaultFee),
  });

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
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
    if (showErrors(errors)) onSave({ startsAt, endsAt, fee, mode });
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
      <DialogFooter>
        <Button type="button" variant="outline" size="lg" onClick={onClose}>
          Close
        </Button>
        <Button type="submit" size="lg">
          {slot ? "Save slot" : "Add slot"}
        </Button>
      </DialogFooter>
    </form>
  );
}
