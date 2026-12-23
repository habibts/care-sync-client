"use client";

import { useEffect, useRef, useState } from "react";
import { ImageUp, UserRound } from "lucide-react";
import { FormField } from "@/components/shared/form-field";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { checkPhoto, PHOTO_MAX_MB, PHOTO_TYPES } from "@/lib/files";
import { getInitials } from "@/lib/format";
import { isHttpsUrl } from "@/lib/validation";

/** Profile photo: upload a file, or paste a link to an image. */
export function PhotoField({
  name,
  file,
  current,
  isRequired = false,
  onFileChange,
  inputProps,
  linkError,
  onLinkClear,
}: {
  name: string;
  file?: File;
  /** The photo that is used while no new one is chosen */
  current?: string | null;
  isRequired?: boolean;
  onFileChange: (file?: File) => void;
  /** From useFormFields: bind("image") */
  inputProps: React.ComponentProps<typeof Input> & { id: string; value: string };
  linkError?: string;
  onLinkClear: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [usesLink, setUsesLink] = useState(false);
  const [fileError, setFileError] = useState<string>();
  const [preview, setPreview] = useState("");
  const shown = preview || current;

  // Free the memory of an uploaded photo's preview once it's replaced.
  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const chosen = input.files?.[0];
    if (!chosen) return;
    const problem = await checkPhoto(chosen);
    input.value = ""; // so the same file can be chosen again
    setFileError(problem);
    if (problem) return;
    setPreview(URL.createObjectURL(chosen));
    onFileChange(chosen);
  }

  function clear() {
    setPreview("");
    setFileError(undefined);
    onFileChange(undefined);
    onLinkClear();
  }

  return (
    <div>
      <FormField
        id={inputProps.id}
        label={usesLink ? "Profile image URL" : "Profile photo"}
        error={(usesLink ? undefined : fileError) ?? linkError}
        optional={!isRequired}
      >
        <div className="flex items-center gap-3">
          <Avatar className="size-11">
            {shown && <AvatarImage src={shown} alt="Your profile photo" />}
            <AvatarFallback>
              {name.trim() ? getInitials(name) : <UserRound className="size-5" />}
            </AvatarFallback>
          </Avatar>
          {usesLink ? (
            <Input
              {...inputProps}
              type="url"
              inputMode="url"
              autoComplete="off"
              placeholder="https://"
              // Loaded when the person leaves the box, so half-typed addresses aren't requested
              onBlur={(event) => {
                const link = event.target.value.trim();
                setPreview(isHttpsUrl(link) ? link : "");
              }}
              className="h-11"
            />
          ) : (
            <>
              <input
                ref={inputRef}
                type="file"
                accept={PHOTO_TYPES.join(",")}
                onChange={handleFile}
                className="hidden"
                aria-hidden="true"
                tabIndex={-1}
              />
              <Button
                id={inputProps.id}
                type="button"
                variant="outline"
                size="lg"
                aria-label={file || current ? "Change photo" : "Upload photo"}
                aria-describedby={fileError || linkError ? `${inputProps.id}-error` : undefined}
                onClick={() => inputRef.current?.click()}
              >
                <ImageUp aria-hidden="true" /> {file || current ? "Change photo" : "Upload photo"}
              </Button>
              {file ? (
                <Button type="button" variant="ghost" size="lg" onClick={clear}>
                  Remove
                </Button>
              ) : (
                <span className="text-sm text-muted-foreground">
                  JPG, PNG or WebP, up to {PHOTO_MAX_MB} MB
                </span>
              )}
            </>
          )}
        </div>
      </FormField>
      <button
        type="button"
        onClick={() => {
          clear();
          setUsesLink(!usesLink);
        }}
        className="text-link mt-2.5 text-sm"
      >
        {usesLink ? "Upload a photo instead" : "Use an image link instead"}
      </button>
    </div>
  );
}
