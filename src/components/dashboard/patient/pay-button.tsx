"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function PayButton({ amountLabel }: { amountLabel: string }) {
  return (
    <Button
      // TODO (payment step): POST /api/payments/checkout, then open the Stripe page it returns
      onClick={() =>
        toast.info("Payments aren't connected yet.", {
          description: "This button will open a secure Stripe page.",
        })
      }
    >
      Pay {amountLabel}
    </Button>
  );
}
