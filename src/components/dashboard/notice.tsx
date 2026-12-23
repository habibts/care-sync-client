import { BellRing } from "lucide-react";

/** Something that needs the person's attention, and the button that deals with it if there is one. */
export function Notice({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex animate-enter flex-col items-start gap-3 rounded-xl border border-warning/45 bg-warning/15 px-5 py-4 sm:flex-row sm:items-center sm:gap-5">
      <BellRing className="size-6 shrink-0 text-warning-foreground" aria-hidden="true" />
      <p className="flex-1 text-pretty">{children}</p>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
