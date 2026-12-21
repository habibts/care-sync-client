import { TableSearch } from "@/components/dashboard/table-search";
import { ViewPills } from "@/components/dashboard/view-pills";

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
    <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <ViewPills label={label} path={path} views={views} active={view} query={query} />
      <TableSearch path={path} placeholder={placeholder} query={query} view={view} />
    </div>
  );
}
