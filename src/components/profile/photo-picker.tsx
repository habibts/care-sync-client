"use client";

import { useRef, useState } from "react";
import { ImageUp, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { checkPhoto, PHOTO_MAX_MB, PHOTO_TYPES } from "@/lib/files";
import { getInitials } from "@/lib/format";

/** Shows the current photo and lets the person choose or remove one. */
export function PhotoPicker({
  name,
  photoUrl,
  onSelect,
  onRemove,
}: {
  name: string;
  photoUrl: string | null;
  onSelect: (file: File) => void;
  onRemove: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>();

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    const problem = await checkPhoto(file);
    setError(problem);
    if (!problem) onSelect(file);
    input.value = ""; // so the same file can be chosen again
  }

  return (
    <div className="flex flex-col items-center text-center">
      <Avatar className="size-28">
        {photoUrl && <AvatarImage src={photoUrl} alt="Your profile photo" />}
        <AvatarFallback className="bg-secondary text-3xl font-semibold text-secondary-foreground">
          {getInitials(name)}
        </AvatarFallback>
      </Avatar>

      <input
        ref={inputRef}
        type="file"
        accept={PHOTO_TYPES.join(",")}
        onChange={handleFile}
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
      />
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => inputRef.current?.click()}
          aria-describedby="photo-help"
        >
          <ImageUp aria-hidden="true" /> {photoUrl ? "Change photo" : "Add photo"}
        </Button>
        {photoUrl && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setError(undefined);
              onRemove();
            }}
          >
            <Trash2 aria-hidden="true" /> Remove
          </Button>
        )}
      </div>
      <p id="photo-help" className="mt-3 text-xs text-muted-foreground">
        JPG, PNG or WebP, up to {PHOTO_MAX_MB} MB
      </p>
      {error && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
