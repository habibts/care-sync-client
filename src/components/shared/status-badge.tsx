import { cn } from "@/lib/utils";
import type { AppointmentStatus, PaymentStatus } from "@/types";

const styles: Record<AppointmentStatus | PaymentStatus, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-warning/20 text-warning-foreground" },
  confirmed: { label: "Confirmed", className: "bg-secondary text-secondary-foreground" },
  // The only solid one: it's what is happening right now
  "in-progress": { label: "In progress", className: "bg-primary text-primary-foreground" },
  completed: { label: "Completed", className: "bg-success/15 text-success-foreground" },
  cancelled: { label: "Cancelled", className: "bg-destructive/10 text-destructive" },
  paid: { label: "Paid", className: "bg-success/15 text-success-foreground" },
  unpaid: { label: "Unpaid", className: "bg-warning/20 text-warning-foreground" },
};

/** One look for every appointment and payment status across the site. */
export function StatusBadge({ status }: { status: AppointmentStatus | PaymentStatus }) {
  const { label, className } = styles[status];
  return (
    <span
      className={cn(
        "inline-block rounded-sm px-2 py-0.5 text-xs font-semibold whitespace-nowrap",
        className,
      )}
    >
      {label}
    </span>
  );
}
