import { cn } from "@/lib/utils";

/** The table style used across the dashboards. Hide less important columns on phones with className. */
export function DataTable({
  headings,
  children,
}: {
  headings: { label: string; className?: string; srOnly?: boolean }[];
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="border-b bg-muted/50 text-muted-foreground">
          <tr>
            {headings.map(({ label, className, srOnly }) => (
              <th
                key={label}
                scope="col"
                className={cn("px-4 py-3 font-medium sm:px-5", className)}
              >
                {srOnly ? <span className="sr-only">{label}</span> : label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y [&_td]:px-4 [&_td]:py-4 sm:[&_td]:px-5">{children}</tbody>
      </table>
    </div>
  );
}
