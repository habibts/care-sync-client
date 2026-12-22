import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { type DoctorQuery, toQueryString } from "@/lib/doctor-query";
import { cn } from "@/lib/utils";

/** Page links that keep the current filters. Hidden when everything fits on one page. */
export function Pagination({
  query,
  page,
  totalPages,
}: {
  query: DoctorQuery;
  page: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;

  const hrefFor = (target: number) => `/doctors${toQueryString({ ...query, page: target })}`;
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);
  const base =
    "inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-semibold tabular-nums transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <nav className="flex items-center gap-1 max-sm:justify-between" aria-label="Pagination">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={cn(base, "text-primary hover:bg-accent")} rel="prev">
          <ChevronLeft className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Previous</span>
          <span className="sr-only sm:hidden">Previous page</span>
        </Link>
      ) : (
        <span className={cn(base, "cursor-not-allowed text-muted-foreground opacity-60")} aria-hidden="true">
          <ChevronLeft className="size-4" />
          <span className="hidden sm:inline">Previous</span>
        </span>
      )}

      {pages.map((number) =>
        number === page ? (
          <span
            key={number}
            aria-current="page"
            className={cn(base, "bg-primary text-primary-foreground")}
          >
            {number}
          </span>
        ) : (
          <Link
            key={number}
            href={hrefFor(number)}
            className={cn(base, "text-primary hover:bg-accent")}
            aria-label={`Page ${number}`}
          >
            {number}
          </Link>
        ),
      )}

      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} className={cn(base, "text-primary hover:bg-accent")} rel="next">
          <span className="hidden sm:inline">Next</span>
          <span className="sr-only sm:hidden">Next page</span>
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      ) : (
        <span className={cn(base, "cursor-not-allowed text-muted-foreground opacity-60")} aria-hidden="true">
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  );
}
