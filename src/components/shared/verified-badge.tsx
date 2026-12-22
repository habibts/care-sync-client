import { BadgeCheck } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/** The check mark next to a doctor whose license an admin has approved. */
export function VerifiedBadge() {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <BadgeCheck
          className="inline size-4.5 shrink-0 text-primary"
          aria-label="Verified specialist"
          role="img"
        />
      </TooltipTrigger>
      <TooltipContent>Credentials verified by CareSync</TooltipContent>
    </Tooltip>
  );
}
