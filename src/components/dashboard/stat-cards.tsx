import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Stat {
  label: string;
  value: React.ReactNode;
  icon: React.ReactNode;
  /** Color of the icon, 0 to 360. */
  hue: number;
  href?: string;
}

/** The page's main numbers. With `stacked` they stay in one column on wide screens. */
export function StatCards({ stats, stacked }: { stats: Stat[]; stacked?: boolean }) {
  return (
    <dl className={cn("grid gap-4 sm:grid-cols-3", stacked && "xl:grid-cols-1")}>
      {stats.map(({ label, value, icon, hue, href }, index) => (
        <div
          key={label}
          style={{ "--hue": hue, animationDelay: `${index * 80}ms` } as React.CSSProperties}
          className={cn(
            "group surface relative flex animate-enter items-center gap-4 p-4 sm:flex-col sm:items-start sm:p-5",
            href && "surface-hover",
            stacked && "xl:flex-row xl:items-center xl:p-4",
          )}
        >
          <span
            className="tint tint-solid grid size-11 shrink-0 place-items-center rounded-lg transition-colors duration-300 [&_svg]:size-5.5"
            aria-hidden="true"
          >
            {icon}
          </span>
          <div className="flex min-w-0 flex-col-reverse">
            <dt className="text-sm text-muted-foreground">
              {href ? (
                // The link covers the whole card, not only its label
                <Link
                  href={href}
                  className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
                >
                  {label}
                </Link>
              ) : (
                label
              )}
            </dt>
            <dd className="font-heading text-2xl leading-tight font-semibold tabular-nums xl:text-3xl">
              {value}
            </dd>
          </div>
          {href && (
            <ArrowUpRight
              className="absolute top-4 right-4 size-4.5 text-muted-foreground transition-[translate,color] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
              aria-hidden="true"
            />
          )}
        </div>
      ))}
    </dl>
  );
}
