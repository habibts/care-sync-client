"use client";

import { useEffect } from "react";
import Link from "next/link";
import { House, RotateCcw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/constants";

/**
 * Shown when a page crashes while rendering (for example, the API is down).
 * The navbar and footer stay on screen; only the page area is replaced.
 * "Try again" re-renders the page without a full reload.
 */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log for debugging; a monitoring service could be added here later.
    console.error(error);
  }, [error]);

  return (
    <section className="container-page flex flex-col items-center py-20 text-center sm:py-28">
      <span className="grid size-16 place-items-center rounded-2xl bg-destructive/10 text-destructive">
        <TriangleAlert className="size-8" aria-hidden="true" />
      </span>
      <h1 className="mt-6 text-3xl font-bold text-balance sm:text-4xl">Something went wrong</h1>
      <p className="mt-4 max-w-lg leading-relaxed text-pretty text-muted-foreground">
        We couldn&apos;t load this page right now. This is usually temporary. Please try again in a
        moment.
      </p>

      <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
        <Button size="lg" onClick={reset}>
          <RotateCcw /> Try again
        </Button>
        <Button variant="outline" size="lg" asChild>
          <Link href="/">
            <House /> Back to home
          </Link>
        </Button>
      </div>

      <p className="mt-10 text-sm text-muted-foreground">
        Still not working? Contact support at{" "}
        <a href={`mailto:${siteConfig.supportEmail}`} className="font-medium text-primary hover:underline">
          {siteConfig.supportEmail}
        </a>
        {error.digest && (
          <>
            {" "}
            and share this reference code:{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
              {error.digest}
            </code>
          </>
        )}
        .
      </p>
    </section>
  );
}
