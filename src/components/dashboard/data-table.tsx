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
    <div className="surface animate-enter overflow-hidden">
      <table className="w-full text-left text-sm">
        <thead className="border-b bg-muted text-muted-foreground">
          <tr>
            {headings.map(({ label, className, srOnly }) => (
              <th
                key={label}
                scope="col"
                className={cn("px-3 py-3 font-medium sm:px-5", className)}
              >
                {srOnly ? <span className="sr-only">{label}</span> : label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y [&_td]:px-3 [&_td]:py-4 [&_td]:align-top sm:[&_td]:px-5 [&_tr]:transition-colors [&_tr]:hover:bg-muted/50">
          {children}
        </tbody>
      </table>
    </div>
  );
}
