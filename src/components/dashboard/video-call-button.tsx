import { Video } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Opens the call of an online visit in a new tab. */
export function VideoCallButton({ href }: { href: string }) {
  return (
    <Button size="lg" asChild>
      <a href={href} target="_blank" rel="noopener noreferrer">
        <Video aria-hidden="true" /> Join video call
      </a>
    </Button>
  );
}
