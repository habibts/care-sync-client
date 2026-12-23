import { Fragment } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Every page, or with many of them: the first, the last and those around the current one */
function getVisiblePages(page: number, totalPages: number) {
  return Array.from({ length: totalPages }, (_, index) => index + 1).filter(
    (number) =>
      totalPages <= 7 || number === 1 || number === totalPages || Math.abs(number - page) <= 1,
  );
}

/** Page links that keep the current filters. Hidden when everything fits on one page. */
export function Pagination({
  hrefFor,
  page,
  totalPages,
}: {
  /** The address of a page number, with the filters in it */
  hrefFor: (page: number) => string;
  page: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;

  const pages = getVisiblePages(page, totalPages);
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

      {pages.map((number, index) => (
        <Fragment key={number}>
          {index > 0 && number - pages[index - 1] > 1 && (
            <span className="px-1 text-muted-foreground" aria-hidden="true">
              …
            </span>
          )}
          {number === page ? (
            <span aria-current="page" className={cn(base, "bg-primary text-primary-foreground")}>
              {number}
            </span>
          ) : (
            <Link
              href={hrefFor(number)}
              className={cn(base, "text-primary hover:bg-accent")}
              aria-label={`Page ${number}`}
            >
              {number}
            </Link>
          )}
        </Fragment>
      ))}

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
