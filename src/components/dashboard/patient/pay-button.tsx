"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { startPayment } from "@/app/actions/payments";
import { Button } from "@/components/ui/button";

/** Opens the Stripe page for an unpaid appointment. Card details are only entered there. */
export function PayButton({
  appointmentId,
  amountLabel,
  size,
}: {
  appointmentId: string;
  amountLabel: string;
  size?: React.ComponentProps<typeof Button>["size"];
}) {
  const [isOpening, startOpening] = useTransition();

  const pay = () =>
    startOpening(async () => {
      const result = await startPayment(appointmentId).catch(() => ({
        ok: false as const,
        message: "We couldn't reach the server. Please try again.",
      }));
      if (result.ok) window.location.assign(result.data.url);
      else toast.error("The payment page didn't open", { description: result.message });
    });

  return (
    <Button size={size} disabled={isOpening} onClick={pay}>
      {isOpening ? "Opening payment…" : `Pay ${amountLabel}`}
    </Button>
  );
}
