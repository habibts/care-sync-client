import { Skeleton } from "@/components/ui/skeleton";

/**
 * Shown instantly while a page loads its data (e.g. the doctor list from the API).
 * Gray placeholder shapes mimic a page heading and a grid of cards,
 * so the layout doesn't jump when the real content arrives.
 */
export default function Loading() {
  return (
    <section className="container-page py-16" role="status" aria-live="polite">
      <span className="sr-only">Loading page…</span>

      {/* Heading placeholder */}
      <div className="max-w-2xl space-y-3" aria-hidden="true">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-9 w-3/4" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-2/3" />
      </div>

      {/* Card grid placeholder */}
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="rounded-2xl border bg-card p-5 shadow-sm">
            <div className="flex gap-4">
              <Skeleton className="size-18 shrink-0 rounded-2xl" />
              <div className="flex-1 space-y-2.5 pt-1">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            </div>
            <div className="mt-5 space-y-2.5">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
            <div className="mt-6 grid grid-cols-2 gap-2">
              <Skeleton className="h-10 rounded-lg" />
              <Skeleton className="h-10 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
