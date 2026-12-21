"use client";

import { useRef, useState } from "react";
import { Paperclip, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { checkDocument, DOCUMENT_MAX_MB, DOCUMENT_TYPES } from "@/lib/files";

/** A button for choosing one PDF, JPG or PNG. */
export function DocumentPicker({
  label,
  file,
  onChange,
}: {
  label: string;
  file?: File;
  onChange: (file?: File) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>();

  function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const chosen = event.target.files?.[0];
    event.target.value = ""; // so the same file can be chosen again
    if (!chosen) return;
    const problem = checkDocument(chosen);
    setError(problem);
    if (!problem) onChange(chosen);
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
        <Button type="button" variant="outline" onClick={() => inputRef.current?.click()}>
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
            PDF, JPG or PNG, up to {DOCUMENT_MAX_MB} MB (optional)
          </span>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
