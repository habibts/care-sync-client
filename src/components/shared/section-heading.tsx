import { cn } from "@/lib/utils";

/** Section title with an optional sentence below it. */
export function SectionHeading({
  id,
  title,
  description,
  className,
}: {
  /** Pair it with aria-labelledby on the section. */
  id?: string;
  title: string;
  description?: string;
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <h2 id={id} className="text-2xl sm:text-3xl">
        {title}
      </h2>
      {description && <p className="mt-3 text-pretty text-muted-foreground">{description}</p>}
    </div>
  );
}
