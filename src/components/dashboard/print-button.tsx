"use client";

import { Button } from "@/components/ui/button";

/** Opens the browser's print window, where "Save as PDF" downloads the page. */
export function PrintButton({
  label = "Print or save as PDF",
  variant,
}: {
  label?: string;
  variant?: "outline";
}) {
  return (
    <Button size="lg" variant={variant} onClick={() => window.print()}>
      {label}
    </Button>
  );
}
