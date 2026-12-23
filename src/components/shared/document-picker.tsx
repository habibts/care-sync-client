"use client";

import { useRef, useState } from "react";
import { Paperclip, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { checkDocument, DOCUMENT_MAX_MB, DOCUMENT_TYPES } from "@/lib/files";

/** A button for choosing one PDF, JPG or PNG. */
export function DocumentPicker({
  id,
  label,
  file,
  onChange,
  isRequired = false,
  error,
}: {
  id?: string;
  label: string;
  file?: File;
  onChange: (file?: File) => void;
  isRequired?: boolean;
  /** What the form found, e.g. that the file is missing */
  error?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileError, setFileError] = useState<string>();
  const problem = fileError ?? error;

  function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const chosen = event.target.files?.[0];
    event.target.value = ""; // so the same file can be chosen again
    if (!chosen) return;
    const found = checkDocument(chosen);
    setFileError(found);
    if (!found) onChange(chosen);
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={DOCUMENT_TYPES.join(",")}
        onChange={handleFile}
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button
          id={id}
          type="button"
          variant="outline"
          aria-describedby={id && problem ? `${id}-error` : undefined}
          onClick={() => inputRef.current?.click()}
        >
          <Paperclip aria-hidden="true" /> {file ? "Change file" : label}
        </Button>
        {file ? (
          <span className="flex max-w-full min-w-0 items-center gap-1 text-sm">
            <span className="truncate">{file.name}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => onChange(undefined)}
              aria-label={`Remove ${file.name}`}
            >
              <X aria-hidden="true" />
            </Button>
          </span>
        ) : (
          <span className="text-sm text-muted-foreground">
            PDF, JPG or PNG, up to {DOCUMENT_MAX_MB} MB{!isRequired && " (optional)"}
          </span>
        )}
      </div>
      {problem && (
        <p id={id && `${id}-error`} role="alert" className="mt-2 text-sm text-destructive">
          {problem}
        </p>
      )}
    </div>
  );
}
