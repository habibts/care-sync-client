import { TableSearch } from "@/components/dashboard/table-search";
import { ViewTabs } from "@/components/dashboard/view-tabs";

/** The filter links and the search box above each admin table. */
export function TableToolbar({
  label,
  path,
  views,
  view,
  query,
  placeholder,
}: {
  label: string;
  path: string;
  views: { value: string; label: string }[];
  view: string;
  query: string;
  placeholder: string;
}) {
  return (
    <div className="mb-5 flex flex-col-reverse gap-3 md:flex-row md:items-end md:justify-between md:gap-8 md:border-b">
      <ViewTabs label={label} path={path} views={views} active={view} query={query} className="md:border-b-0" />
      <TableSearch path={path} placeholder={placeholder} query={query} view={view} />
    </div>
  );
}
