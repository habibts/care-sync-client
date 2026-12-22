"use client";

import { Button } from "@/components/ui/button";

/** Opens the browser's print window, where "Save as PDF" downloads the page. */
export function PrintButton() {
  return (
    <Button size="lg" onClick={() => window.print()}>
      Print or save as PDF
    </Button>
  );
}
