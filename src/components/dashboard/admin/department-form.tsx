"use client";

import { useState, useTransition } from "react";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useFormFields } from "@/hooks/use-form-fields";
import type { ActionResult, Department, DepartmentValues } from "@/types";

const MOST_CONDITIONS = 8;

/** Adds a department, or edits `department` when one is given. */
export function DepartmentForm({
  department,
  onSave,
  onClose,
}: {
  department?: Department;
  onSave: (values: DepartmentValues) => Promise<ActionResult>;
  onClose: () => void;
}) {
  const [isSaving, startSaving] = useTransition();
  const [problem, setProblem] = useState<string>(); // what the server said
  const { fields, showErrors, bind, fieldProps } = useFormFields("department", {
    name: department?.name ?? "",
    description: department?.description ?? "",
    conditions: department?.commonConditions.join(", ") ?? "",
  });

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setProblem(undefined);
    const name = fields.name.trim();
    const description = fields.description.trim();
    const commonConditions = fields.conditions
      .split(",")
      .map((condition) => condition.trim())
      .filter(Boolean);
    const errors: Partial<Record<keyof typeof fields, string>> = {};

    if (name.length < 3) errors.name = "Enter a name with at least 3 letters.";
    if (description.length < 10) errors.description = "Write a short description.";
    if (commonConditions.length === 0) errors.conditions = "Add at least one condition.";
    else if (commonConditions.length > MOST_CONDITIONS)
      errors.conditions = `Add up to ${MOST_CONDITIONS} conditions.`;
    else if (commonConditions.some((condition) => condition.length > 80))
      errors.conditions = "Put a comma between the conditions.";
    if (!showErrors(errors)) return;

    startSaving(async () => {
      const result = await onSave({ name, description, commonConditions });
      if (!result.ok) setProblem(result.message);
    });
  }

  return (
    <form method="post" onSubmit={handleSubmit} noValidate className="grid gap-5">
      <FormField {...fieldProps("name")} label="Name">
        <Input {...bind("name")} maxLength={60} className="h-11" />
      </FormField>
      <FormField {...fieldProps("description")} label="Description">
        <Textarea {...bind("description")} maxLength={200} rows={3} />
      </FormField>
      <FormField {...fieldProps("conditions")} label="Common conditions, with commas between them">
        <Input
          {...bind("conditions")}
          placeholder="Migraine, Dizziness, Memory loss"
          className="h-11"
        />
      </FormField>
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
          {isSaving ? "Saving…" : department ? "Save department" : "Add department"}
        </Button>
      </DialogFooter>
    </form>
  );
}
