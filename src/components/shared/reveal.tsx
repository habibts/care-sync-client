"use client";

import { useEffect, useRef } from "react";

/**
 * Content rises into place the first time it scrolls into view.
 * It stays visible until JavaScript finds it below the screen, so nothing is ever
 * missing if scripts are slow or off. `delay` (ms) lets cards in a row arrive in turn.
 */
export function Reveal({
  as: Tag = "div",
  delay = 0,
  style,
  children,
  ...props
}: { as?: "div" | "li"; delay?: number } & React.HTMLAttributes<HTMLElement>) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (node.getBoundingClientRect().top < window.innerHeight) return;

    node.dataset.reveal = "hidden";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        node.dataset.reveal = "shown";
        observer.disconnect();
      },
      { rootMargin: "0px 0px -60px" },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      delete node.dataset.reveal;
    };
  }, []);

  return (
    <Tag
      ref={ref as React.Ref<HTMLDivElement & HTMLLIElement>}
      style={{ "--reveal-delay": `${delay}ms`, ...style } as React.CSSProperties}
      {...props}
    >
      {children}
    </Tag>
  );
}
