import { cn } from "@/lib/utils";

/** What a list shows when it has nothing in it: a short line and, if there is one, a next step. */
export function EmptyState({
  title,
  description,
  className,
  children,
}: {
  title: string;
  description?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={cn("surface px-6 py-12 sm:px-10 sm:py-14", className)}>
      <p className="font-heading text-xl font-semibold">{title}</p>
      {description && <p className="mt-1.5 max-w-lg text-pretty text-muted-foreground">{description}</p>}
      {children && <div className="mt-5 flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}
