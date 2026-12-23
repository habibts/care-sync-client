import { Skeleton } from "@/components/ui/skeleton";

/**
 * Shown while a page loads its data. Placeholder shapes follow the usual page: a heading,
 * then a ruled list, so the layout doesn't jump when the real content arrives.
 *
 * Use it in a loading.tsx only for pages that stay as they are. If a page has filters in its
 * address (/doctors?page=2) or refreshes its data after a click (booking on /doctors/[id]),
 * Next.js 15.5 sometimes never shows the new data if there is a loading.tsx above it.
 */
export function PageLoading() {
  return (
    <section className="container-page pt-8 sm:pt-12" role="status" aria-live="polite">
      <span className="sr-only">Loading page…</span>

      <div className="space-y-3" aria-hidden="true">
        <Skeleton className="h-10 w-3/4 max-w-md" />
        <Skeleton className="h-5 w-full max-w-lg" />
      </div>

      <div className="mt-10 divide-y border-y" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="flex gap-5 py-6">
            <Skeleton className="size-20 shrink-0 sm:size-24" />
            <div className="flex-1 space-y-2.5 pt-1">
              <Skeleton className="h-6 w-1/2 max-w-56" />
              <Skeleton className="h-4 w-2/3 max-w-72" />
              <Skeleton className="h-4 w-full max-w-96" />
            </div>
            <Skeleton className="hidden h-9 w-40 self-end sm:block" />
          </div>
        ))}
      </div>
    </section>
  );
}
