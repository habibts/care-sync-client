import Link from "next/link";
import { tabActiveClass, tabClass } from "@/components/shared/tab-styles";
import { cn } from "@/lib/utils";

/** Filter links. The choice lives in the URL (?view=...), so Back and refresh keep it. */
export function ViewTabs({
  label,
  path,
  views,
  active,
  query,
  className,
}: {
  label: string;
  path: string;
  views: { value: string; label: string; count?: number }[];
  active: string;
  /** The current search text, kept when switching views. */
  query?: string;
  className?: string;
}) {
  return (
    <nav aria-label={label} className={cn("flex gap-x-6 overflow-x-auto overflow-y-hidden border-b", className)}>
      {views.map((view) => (
        <Link
          key={view.value}
          href={`${path}?${new URLSearchParams({ view: view.value, ...(query && { q: query }) })}`}
          replace
          scroll={false}
          aria-current={view.value === active ? "true" : undefined}
          className={cn(tabClass, view.value === active && tabActiveClass)}
        >
          {view.label}
          {view.count !== undefined && (
            <span className="font-normal text-muted-foreground tabular-nums"> {view.count}</span>
          )}
        </Link>
      ))}
    </nav>
  );
}
