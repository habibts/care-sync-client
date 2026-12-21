"use client";

import { useRef, useState } from "react";
import { Paperclip, Plus, Trash2, X } from "lucide-react";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { PatientVisit, Prescription } from "@/types";

const FILE_TYPES = ["application/pdf", "image/jpeg", "image/png"];
const MAX_FILE_MB = 5;
const NOTES_LIMIT = 1000;

type Row = Prescription["medicines"][number] & { key: number };

/** The prescription, notes and file a doctor writes during a consultation. */
export function ConsultationForm({
  visitId,
  onComplete,
}: {
  visitId: string;
  onComplete: (result: Pick<PatientVisit, "prescription" | "attachment">) => void;
}) {
  const nextKey = useRef(1);
  const fileInput = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<Row[]>([{ key: 0, name: "", dosage: "", duration: "" }]);
  const [advice, setAdvice] = useState("");
  const [file, setFile] = useState<File>();
  const [errors, setErrors] = useState<{ medicines?: string; advice?: string; file?: string }>({});

  const adviceId = `${visitId}-advice`;
  const isBlank = (row: Row) => !row.name.trim() && !row.dosage.trim() && !row.duration.trim();
  const isFull = (row: Row) => row.name.trim() && row.dosage.trim() && row.duration.trim();

  function updateRow(key: number, field: "name" | "dosage" | "duration", value: string) {
    setRows((current) => current.map((row) => (row.key === key ? { ...row, [field]: value } : row)));
    setErrors((current) => ({ ...current, medicines: undefined }));
  }

  function chooseFile(event: React.ChangeEvent<HTMLInputElement>) {
    const chosen = event.target.files?.[0];
    event.target.value = ""; // so the same file can be chosen again
    if (!chosen) return;
    let problem: string | undefined;
    if (!FILE_TYPES.includes(chosen.type)) problem = "Choose a PDF, JPG or PNG file.";
    else if (chosen.size > MAX_FILE_MB * 1024 * 1024)
      problem = `Choose a file smaller than ${MAX_FILE_MB} MB.`;
    setErrors((current) => ({ ...current, file: problem }));
    if (!problem) setFile(chosen);
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const used = rows.filter((row) => !isBlank(row));
    const found = {
      medicines: used.every(isFull)
        ? undefined
        : "Fill in the name, dosage and duration, or remove the medicine.",
      advice: advice.trim().length < 5 ? "Write a short note for the patient." : undefined,
    };
    setErrors(found);
    if (found.medicines) return;
    if (found.advice) return document.getElementById(adviceId)?.focus();

    onComplete({
      prescription: {
        medicines: used.map(({ name, dosage, duration }) => ({
          name: name.trim(),
          dosage: dosage.trim(),
          duration: duration.trim(),
        })),
        advice: advice.trim(),
      },
      attachment: file && { name: file.name, url: URL.createObjectURL(file) },
    });
  }

  return (
    <form method="post" onSubmit={handleSubmit} noValidate className="grid gap-6">
      <fieldset>
        <legend className="font-semibold">Prescription</legend>
        <div className="mt-3 grid gap-3">
          {rows.map((row, index) => (
            <div
              key={row.key}
              className="grid grid-cols-[1fr_1fr_auto] gap-2 rounded-xl border p-3 sm:grid-cols-[1.2fr_1.4fr_0.8fr_auto] sm:border-0 sm:p-0"
            >
              <Input
                value={row.name}
                onChange={(event) => updateRow(row.key, "name", event.target.value)}
                placeholder="Medicine and strength"
                aria-label={`Medicine ${index + 1} name`}
                className="col-span-3 h-10 sm:col-span-1"
              />
              <Input
                value={row.dosage}
                onChange={(event) => updateRow(row.key, "dosage", event.target.value)}
                placeholder="Dosage"
                aria-label={`Medicine ${index + 1} dosage`}
                className="h-10"
              />
              <Input
                value={row.duration}
                onChange={(event) => updateRow(row.key, "duration", event.target.value)}
                placeholder="Duration"
                aria-label={`Medicine ${index + 1} duration`}
                className="h-10"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                className="size-10"
                onClick={() => setRows((current) => current.filter((r) => r.key !== row.key))}
                aria-label={`Remove medicine ${index + 1}`}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </div>
          ))}
        </div>
        {errors.medicines && (
          <p role="alert" className="mt-2 text-sm text-destructive">
            {errors.medicines}
          </p>
        )}
        <Button
          type="button"
          variant="outline"
          className="mt-3"
          onClick={() =>
            setRows((current) => [
              ...current,
              { key: nextKey.current++, name: "", dosage: "", duration: "" },
            ])
          }
        >
          <Plus aria-hidden="true" /> Add medicine
        </Button>
      </fieldset>

      <FormField id={adviceId} label="Notes for the patient" error={errors.advice}>
        <Textarea
          id={adviceId}
          value={advice}
          onChange={(event) => {
            setAdvice(event.target.value);
            setErrors((current) => ({ ...current, advice: undefined }));
          }}
          maxLength={NOTES_LIMIT}
          aria-invalid={Boolean(errors.advice)}
          aria-describedby={errors.advice ? `${adviceId}-error` : undefined}
          className="min-h-28"
        />
      </FormField>

      <div>
        <input
          ref={fileInput}
          type="file"
          accept={FILE_TYPES.join(",")}
          onChange={chooseFile}
          className="hidden"
          aria-hidden="true"
          tabIndex={-1}
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" variant="outline" onClick={() => fileInput.current?.click()}>
            <Paperclip aria-hidden="true" /> {file ? "Change file" : "Attach a file"}
          </Button>
          {file ? (
            <span className="flex min-w-0 items-center gap-1 text-sm">
              <span className="truncate">{file.name}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setFile(undefined)}
                aria-label={`Remove ${file.name}`}
              >
                <X aria-hidden="true" />
              </Button>
            </span>
          ) : (
            <span className="text-sm text-muted-foreground">
              PDF, JPG or PNG, up to {MAX_FILE_MB} MB (optional)
            </span>
          )}
        </div>
        {errors.file && (
          <p role="alert" className="mt-2 text-sm text-destructive">
            {errors.file}
          </p>
        )}
      </div>

      <Button type="submit" size="lg" className="justify-self-start">
        Issue prescription and complete
      </Button>
    </form>
  );
}
