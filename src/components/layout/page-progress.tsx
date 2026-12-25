"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

const EVENT = "page-progress";
const DELAY = 120; // pages that open faster than this don't need a bar
const FADE_OUT = 500;
const GIVE_UP = 20_000;

/** Call this right before router.push() or router.replace(). Links and search forms are noticed by themselves. */
export function startPageProgress(href: string) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: href }));
}

/** The address this click opens in the same tab, or undefined */
function clickedAddress(event: MouseEvent) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element ? event.target.closest("a") : null;
  if (!link?.href || link.hasAttribute("download")) return;
  if (link.target && link.target !== "_self") return;
  return link.href;
}

/** The address a search form with an action opens, or undefined for forms that only save something */
function submittedAddress({ target: form }: Event) {
  if (!(form instanceof HTMLFormElement) || form.method !== "get") return;
  const action = form.getAttribute("action");
  if (!action) return;
  const fields = [...new FormData(form)].map(([name, value]) => [name, String(value)]);
  return `${action}?${new URLSearchParams(fields)}`;
}

/**
 * The thin line at the top while the next page loads its data. It works without a loading.tsx,
 * which some pages can't have (see page-loading.tsx).
 */
export function PageProgress() {
  const address = `${usePathname()}?${useSearchParams()}`;
  // The address where the wait began. Once the address is another one, the new page is on the screen
  const [waitingAt, setWaitingAt] = useState<string | null>(null);
  const phase = waitingAt === null ? "idle" : waitingAt === address ? "loading" : "done";

  useEffect(() => {
    let timer = window.setTimeout(() => setWaitingAt(null), FADE_OUT);

    const start = (href: string) => {
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin) return;
      window.clearTimeout(timer);
      setWaitingAt(null);
      // Same page, or only another place on it
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      timer = window.setTimeout(() => {
        setWaitingAt(address);
        timer = window.setTimeout(() => setWaitingAt(null), GIVE_UP);
      }, DELAY);
    };
    const onClick = (event: MouseEvent) => {
      const href = clickedAddress(event);
      if (href) start(href);
    };
    const onSubmit = (event: Event) => {
      const href = submittedAddress(event);
      if (href) start(href);
    };
    const onStart = (event: Event) => start((event as CustomEvent<string>).detail);

    document.addEventListener("click", onClick);
    document.addEventListener("submit", onSubmit);
    window.addEventListener(EVENT, onStart);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("click", onClick);
      document.removeEventListener("submit", onSubmit);
      window.removeEventListener(EVENT, onStart);
    };
  }, [address]);

  return (
    <>
      <span role="status" className="sr-only">
        {phase === "loading" && "Loading page…"}
      </span>
      <div
        aria-hidden="true"
        data-phase={phase}
        className={cn(
          "pointer-events-none fixed inset-x-0 top-0 z-50 h-0.75 origin-left bg-board-foreground print:hidden",
          phase === "idle" && "scale-x-0 opacity-0",
          // Quick at first, then slower and slower, because nobody knows how long it takes
          phase === "loading" &&
            "scale-x-90 transition-[scale] duration-[8s] ease-[cubic-bezier(0.1,0.7,0.1,1)]",
          phase === "done" &&
            "scale-x-100 opacity-0 transition-[scale,opacity] duration-300 [transition-delay:0s,150ms]",
        )}
      />
    </>
  );
}
