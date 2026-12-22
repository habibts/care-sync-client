"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function PayButton({ amountLabel }: { amountLabel: string }) {
  return (
    <Button
      // TODO (payment step): POST /api/payments/init, then open the SSLCommerz page it returns
      onClick={() =>
        toast.info("Payments aren't connected yet.", {
          description: "This will open SSLCommerz once the CareSync server is connected.",
        })
      }
    >
      Pay {amountLabel}
    </Button>
  );
}
