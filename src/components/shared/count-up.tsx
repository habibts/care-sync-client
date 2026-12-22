"use client";

import { useEffect, useRef } from "react";
import { animate } from "motion/react";

/**
 * Counts a number up the first time it scrolls into view, e.g. "10,000+" or "98.4%".
 * The real value is in the page from the start, and screen readers only get that one.
 */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    const match = value.match(/^(\D*)([\d,]+(?:\.\d+)?)(.*)$/);
    if (!node || !match || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (node.getBoundingClientRect().top < window.innerHeight) return;

    const [, prefix, number, suffix] = match;
    const digits = number.split(".")[1]?.length ?? 0;
    const show = (n: number) => {
      node.textContent = `${prefix}${n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })}${suffix}`;
    };
    let controls: ReturnType<typeof animate> | undefined;

    show(0);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      controls = animate(0, Number(number.replace(/,/g, "")), {
        duration: 1.6,
        ease: "easeOut",
        onUpdate: show,
      });
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      controls?.stop();
      node.textContent = value;
    };
  }, [value]);

  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={ref} aria-hidden="true" className="tabular-nums">
        {value}
      </span>
    </>
  );
}
