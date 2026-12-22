import Link from "next/link";
import { HeartPulse } from "lucide-react";
import { cn } from "@/lib/utils";

/** CareSync brand mark: heart-pulse icon + wordmark, links to the home page */
export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="CareSync home"
      className={cn(
        "flex items-center gap-2 rounded-sm font-heading text-2xl font-bold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <HeartPulse className="size-6.5 text-primary" strokeWidth={2.25} aria-hidden="true" />
      {/* The heading font sits a little high, so nudge it level with the icon */}
      <span className="translate-y-px leading-none">CareSync</span>
    </Link>
  );
}
