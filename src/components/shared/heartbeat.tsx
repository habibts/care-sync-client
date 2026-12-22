import { cn } from "@/lib/utils";

/** The heartbeat line from the CareSync logo. It draws itself once when the page opens. */
export function Heartbeat({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 480 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("block w-full", className)}
    >
      <path
        d="M1 24h118l9-9 9 9h13l8 9 14-31 14 36 9-14h94l9-9 9 9h13l8 9 14-31 14 36 9-14h115"
        pathLength={1}
        strokeDasharray="1"
        className="animate-draw"
      />
    </svg>
  );
}
