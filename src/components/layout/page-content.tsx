"use client";

/**
 * Goes between an HTML element and the page inside it, and adds nothing to the page itself.
 * If a page is still arriving when React reaches it, React 19.1 pauses and then reads the element
 * around it a second time, from the wrong place. That gives error 418 ("server HTML didn't
 * match") and draws everything again. With a component in between, only the component is repeated.
 */
export function PageContent({ children }: { children: React.ReactNode }) {
  return children;
}
