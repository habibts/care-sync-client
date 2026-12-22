"use client";

import { useEffect } from "react";
import Link from "next/link";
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
    <section className="container-page pt-12 sm:pt-20">
      <h1 className="max-w-xl text-4xl sm:text-5xl">This page didn&apos;t load</h1>
      <p className="mt-5 max-w-lg text-lg text-pretty text-muted-foreground">
        Something went wrong on our side. It&apos;s usually temporary, so please try again in a
        moment.
      </p>

      <div className="mt-8 flex flex-wrap gap-2">
        <Button size="lg" onClick={reset}>
          Try again
        </Button>
        <Button variant="outline" size="lg" asChild>
          <Link href="/">Back to home</Link>
        </Button>
      </div>

      <p className="mt-12 max-w-lg border-t pt-5 text-sm text-muted-foreground">
        Still not working? Contact support at{" "}
        <a href={`mailto:${siteConfig.supportEmail}`} className="text-link">
          {siteConfig.supportEmail}
        </a>
        {error.digest && (
          <>
            {" "}
            and share this reference code:{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
              {error.digest}
            </code>
          </>
        )}
        .
      </p>
    </section>
  );
}
