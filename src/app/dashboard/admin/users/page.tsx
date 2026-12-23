import type { Metadata } from "next";
import { TableToolbar } from "@/components/dashboard/admin/table-toolbar";
import { UserTable } from "@/components/dashboard/admin/user-table";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { Pagination } from "@/components/shared/pagination";
import { getUsers } from "@/lib/api";
import { requireUser } from "@/lib/session";
import { readTableQuery, toTableHref } from "@/lib/table-query";

export const metadata: Metadata = { title: "Manage Users" };

const path = "/dashboard/admin/users";

const views = [
  { value: "all", label: "All" },
  { value: "patient", label: "Patients" },
  { value: "operator", label: "Doctors" },
  { value: "admin", label: "Admins" },
];

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const admin = await requireUser("admin");
  const table = readTableQuery(await searchParams, views);
  const { view, query } = table;
  const { rows, page, totalPages } = await getUsers({
    role: view === "all" ? undefined : view,
    search: query,
    page: table.page,
  });

  return (
    <>
      <DashboardHeading title="Users" description="The newest accounts are on top." />
      <TableToolbar
        label="Filter users"
        path={path}
        views={views}
        view={view}
        query={query}
        placeholder="Search name or email"
      />
      <UserTable users={rows} currentUserId={admin.id} />
      <div className="mt-6">
        <Pagination
          hrefFor={(target) => toTableHref(path, { ...table, page: target })}
          page={page}
          totalPages={totalPages}
        />
      </div>
    </>
  );
}
