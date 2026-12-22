import { cn } from "@/lib/utils";

/** Named rows with a bar and a number. `full` is the number that fills the whole bar. */
export function BarList({
  items,
  full,
  labelClassName,
}: {
  items: { label: string; count: number }[];
  full: number;
  /** Set the width of the names, so all bars start at the same place. */
  labelClassName: string;
}) {
  return (
    <ul className="grid gap-2.5">
      {items.map(({ label, count }, index) => (
        <li key={label} className="flex items-center gap-3 text-sm">
          <span className={cn("shrink-0", labelClassName)}>{label}</span>
          <span
            className="h-2.5 flex-1 overflow-hidden rounded-sm bg-chart-1/15"
            aria-hidden="true"
          >
            <span
              className="block h-full origin-left animate-grow-x rounded-r-sm bg-chart-1"
              style={{
                width: `${(count / full) * 100}%`,
                animationDelay: `${150 + index * 70}ms`,
              }}
            />
          </span>
          <span className="w-9 shrink-0 text-right tabular-nums">{count}</span>
        </li>
      ))}
    </ul>
  );
}
