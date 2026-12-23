import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Attachment } from "@/types";

/** The file a doctor added to a visit. */
export function AttachmentLink({ attachment }: { attachment: Attachment }) {
  return (
    <Button variant="outline" size="lg" className="mt-5 max-w-full print:hidden" asChild>
      <a href={attachment.url} download={attachment.name}>
        <Download aria-hidden="true" />
        <span className="truncate">{attachment.name}</span>
      </a>
    </Button>
  );
}
