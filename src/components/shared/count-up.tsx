"use client";

import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";

/** Splits "10,000+" into { prefix: "", target: 10000, decimals: 0, suffix: "+" }. */
function parseValue(value: string) {
  const match = value.match(/^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/);
  if (!match) return null;
  const [, prefix, number, suffix] = match;
  const decimals = number.split(".")[1]?.length ?? 0;
  return { prefix, target: Number(number.replace(/,/g, "")), decimals, suffix };
}

/**
 * Counts a stat up from 0 the first time it scrolls into view, e.g. "10,000+" or "98.4%".
 * Screen readers always get the final value; the moving number is hidden from them.
 * With "reduce motion" on (or a value that isn't a number) the final value is shown at once.
 */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduceMotion = useReducedMotion();
  const parsed = parseValue(value);

  const format = (n: number) =>
    parsed
      ? `${parsed.prefix}${n.toLocaleString("en-US", {
          minimumFractionDigits: parsed.decimals,
          maximumFractionDigits: parsed.decimals,
        })}${parsed.suffix}`
      : value;

  useEffect(() => {
    if (!inView || !parsed || reduceMotion || !ref.current) return;
    const node = ref.current;
    const controls = animate(0, parsed.target, {
      duration: 1.8,
      ease: "easeOut",
      onUpdate: (latest) => {
        node.textContent = format(latest);
      },
    });
    return () => controls.stop();
    // Runs once when the number first comes into view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  return (
    <span className={className}>
      <span className="sr-only">{value}</span>
      <span ref={ref} aria-hidden="true" className="tabular-nums">
        {parsed && !reduceMotion ? format(0) : value}
      </span>
    </span>
  );
}
