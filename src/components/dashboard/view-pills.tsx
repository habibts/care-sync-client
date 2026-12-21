import Link from "next/link";
import { cn } from "@/lib/utils";

/** Filter links. The choice lives in the URL (?view=...), so Back and refresh keep it. */
export function ViewPills({
  label,
  path,
  views,
  active,
  query,
}: {
  label: string;
  path: string;
  views: { value: string; label: string; count?: number }[];
  active: string;
  /** The current search text, kept when switching views. */
  query?: string;
}) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-2">
      {views.map((view) => (
        <Link
          key={view.value}
          href={`${path}?${new URLSearchParams({ view: view.value, ...(query && { q: query }) })}`}
          replace
          scroll={false}
          aria-current={view.value === active ? "true" : undefined}
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
            view.value === active
              ? "border-primary bg-primary text-primary-foreground"
              : "bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
          )}
        >
          {view.label}
          {view.count !== undefined && <span className="tabular-nums"> ({view.count})</span>}
        </Link>
      ))}
    </nav>
  );
}
