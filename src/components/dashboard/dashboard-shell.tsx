import { DashboardNav, type DashboardLink } from "@/components/dashboard/dashboard-nav";

/** Layout shared by the patient, doctor and admin dashboards: menu on the left, page on the right. */
export function DashboardShell({
  title,
  links,
  children,
}: {
  title: string;
  links: DashboardLink[];
  children: React.ReactNode;
}) {
  return (
    <div className="container-page grid items-start gap-6 py-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-10 lg:py-10 print:block print:p-0">
      <div className="min-w-0 lg:sticky lg:top-24 print:hidden">
        <p className="mb-3 hidden px-3 text-sm font-semibold text-muted-foreground lg:block">
          {title}
        </p>
        <DashboardNav links={links} />
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Page title inside a dashboard, with an optional button on the right. */
export function DashboardHeading({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        {description && <p className="mt-1.5 text-muted-foreground">{description}</p>}
      </div>
      {children && <div className="flex shrink-0 flex-wrap gap-2 print:hidden">{children}</div>}
    </div>
  );
}
