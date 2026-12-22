import { cn } from "@/lib/utils";

export interface BarChartItem {
  label: string;
  value: number;
  valueText: string; // e.g. "৳78,000"
  note?: string; // extra line in the pop-up, e.g. "52 appointments"
}

/** Round numbers for the side axis, from 0 to just above the highest value. */
function getTicks(highest: number) {
  if (highest <= 0) return [0, 1];
  const rough = highest / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((n) => n * power).find((n) => n >= rough) ?? 10 * power;
  const count = Math.ceil(highest / step);
  return Array.from({ length: count + 1 }, (_, index) => index * step);
}

const tickText = (value: number, highestTick: number) =>
  highestTick >= 10_000 && value > 0 ? `${value / 1000}K` : value.toLocaleString("en-US");

/**
 * One column per item. Pointing at a column (or reaching it with Tab) shows its exact value.
 * Always put the same numbers in a table on the page too, for people who can't see the chart.
 */
export function BarChart({ label, items }: { label: string; items: BarChartItem[] }) {
  const highest = Math.max(...items.map((item) => item.value), 0);
  const ticks = getTicks(highest);
  const top = ticks[ticks.length - 1];
  const last = items.length - 1;

  return (
    <div role="group" aria-label={label} className="flex gap-3">
      {/* Side axis */}
      <div className="relative h-52 w-9 shrink-0 text-xs text-muted-foreground" aria-hidden="true">
        {ticks.map((tick) => (
          <span
            key={tick}
            className="absolute right-0 translate-y-1/2 tabular-nums"
            style={{ bottom: `${(tick / top) * 100}%` }}
          >
            {tickText(tick, top)}
          </span>
        ))}
      </div>

      <div className="relative min-w-0 flex-1">
        <div className="absolute inset-x-0 top-0 h-52" aria-hidden="true">
          {ticks.map((tick) => (
            <span
              key={tick}
              className="absolute inset-x-0 border-t"
              style={{ bottom: `${(tick / top) * 100}%` }}
            />
          ))}
        </div>

        <ul className="relative flex">
          {items.map((item, index) => (
            <li
              key={item.label}
              tabIndex={0}
              aria-label={[item.label, item.valueText, item.note].filter(Boolean).join(", ")}
              className="group relative flex-1 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex h-52 flex-col items-center justify-end">
                {/* Only the best month is labelled; the rest are in the pop-up and the table */}
                {item.value === highest && highest > 0 && (
                  <span className="mb-1 text-xs font-semibold tabular-nums">{item.valueText}</span>
                )}
                <span
                  className="w-6 origin-bottom animate-grow-y rounded-t-[4px] bg-chart-1 transition-[filter] group-hover:brightness-110 group-focus-visible:brightness-110"
                  style={{
                    height: `${(item.value / top) * 100}%`,
                    animationDelay: `${150 + index * 70}ms`,
                  }}
                />
              </div>
              <span className="mt-2 block text-center text-xs text-muted-foreground">
                {item.label}
              </span>

              <span
                className={cn(
                  "pointer-events-none invisible absolute bottom-full z-10 mb-1 rounded-md border bg-popover px-3 py-2 text-xs whitespace-nowrap text-popover-foreground shadow-lg shadow-black/10 group-hover:visible group-focus-visible:visible",
                  // Keep the first and last pop-ups inside the card on phones
                  index < 2 ? "left-0" : index > last - 2 ? "right-0" : "left-1/2 -translate-x-1/2",
                )}
                aria-hidden="true"
              >
                <strong className="block text-sm font-semibold">{item.valueText}</strong>
                <span className="block text-muted-foreground">
                  {item.label}
                  {item.note && `, ${item.note}`}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
