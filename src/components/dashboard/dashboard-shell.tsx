import { DashboardNav, type DashboardLink } from "@/components/dashboard/dashboard-nav";
import { PageContent } from "@/components/layout/page-content";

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
    <div className="container-page grid items-start gap-x-8 gap-y-7 pt-3 lg:grid-cols-[14rem_minmax(0,1fr)] lg:pt-10 print:block print:p-0">
      <div className="min-w-0 lg:rounded-xl lg:border lg:bg-card lg:shadow-card lg:sticky lg:top-24 lg:p-3 print:hidden">
        <p className="mt-1 mb-3 hidden px-3 font-heading text-lg font-semibold lg:block">
          {title}
        </p>
        <DashboardNav links={links} />
      </div>
      <div className="min-w-0">
        <PageContent>{children}</PageContent>
      </div>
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
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="text-3xl">{title}</h1>
        {description && <p className="mt-1 text-muted-foreground">{description}</p>}
      </div>
      {children && <div className="flex shrink-0 flex-wrap gap-2 print:hidden">{children}</div>}
    </div>
  );
}
