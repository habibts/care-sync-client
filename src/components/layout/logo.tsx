import Link from "next/link";
import { HeartPulse } from "lucide-react";
import { cn } from "@/lib/utils";

/** CareSync brand mark: heart-pulse icon + wordmark, links to the home page */
export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="CareSync home"
      className={cn("flex items-center gap-2 font-heading text-lg font-bold", className)}
    >
      <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/30">
        <HeartPulse className="size-5" strokeWidth={2.25} />
      </span>
      <span>
        Care<span className="text-primary">Sync</span>
      </span>
    </Link>
  );
}
