import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/** One star with the average, e.g. "★ 4.9 (312 reviews)". A new doctor has no average yet. */
export function Rating({
  value,
  count,
  className,
}: {
  value: number;
  count?: number;
  className?: string;
}) {
  if (value === 0) {
    return <span className={cn("text-muted-foreground", className)}>No reviews yet</span>;
  }

  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap", className)}>
      <Star className="size-3.5 shrink-0 fill-warning text-warning" aria-hidden="true" />
      <span className="sr-only">Rated</span>
      <span className="font-semibold tabular-nums">{value.toFixed(1)}</span>
      {count === undefined ? (
        <span className="sr-only"> out of 5</span>
      ) : (
        <span className="text-muted-foreground tabular-nums">({count} {count === 1 ? "review" : "reviews"})</span>
      )}
    </span>
  );
}

/** Five stars for a single review. */
export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span
      className={cn("flex shrink-0 gap-0.5", className)}
      role="img"
      aria-label={`Rated ${rating} out of 5`}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          className={cn(
            "size-3.5",
            index < rating ? "fill-warning text-warning" : "fill-border text-border",
          )}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}
