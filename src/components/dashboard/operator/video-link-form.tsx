"use client";

import { useId, useState } from "react";
import { VideoCallButton } from "@/components/dashboard/video-call-button";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isHttpsUrl } from "@/lib/validation";

/** Where the doctor adds the call link of an online visit. The patient sees it straight away. */
export function VideoLinkForm({
  videoLink = "",
  isBusy,
  isSaving,
  onSave,
}: {
  videoLink?: string;
  /** Something else on the visit may be saving */
  isBusy: boolean;
  isSaving: boolean;
  onSave: (videoLink: string) => void;
}) {
  const [value, setValue] = useState(videoLink);
  const [error, setError] = useState<string>();
  const id = useId(); // several visits can be on the page
  const link = value.trim();

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    // Empty removes a link that was saved before
    if (link ? !isHttpsUrl(link) : !videoLink) {
      setError("Paste the full link. It starts with https://");
      return;
    }
    onSave(link);
  }

  return (
    <section aria-label="Video call">
      <h3 className="text-lg">Video call</h3>
      <form method="post" onSubmit={handleSubmit} noValidate className="mt-3 grid gap-3">
        <FormField id={id} label="Link from Google Meet, Zoom or another app" error={error}>
          <Input
            id={id}
            type="url"
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              setError(undefined);
            }}
            maxLength={500}
            placeholder="https://meet.google.com/abc-defg-hij"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            className="h-11"
          />
        </FormField>
        <div className="flex flex-wrap gap-2">
          <Button
            type="submit"
            size="lg"
            variant={videoLink ? "outline" : "default"}
            disabled={isBusy || link === videoLink}
          >
            {isSaving ? "Saving…" : videoLink ? "Change link" : "Save link"}
          </Button>
          {videoLink && <VideoCallButton href={videoLink} />}
        </div>
      </form>
      <p className="mt-2 text-sm text-muted-foreground">
        {videoLink
          ? "The patient can join with this link."
          : "The patient sees the link as soon as you save it."}
      </p>
    </section>
  );
}
