import type { Metadata } from "next";
import { TableToolbar } from "@/components/dashboard/admin/table-toolbar";
import { UserTable } from "@/components/dashboard/admin/user-table";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { getUsers } from "@/data/sample-admin";
import { sampleAdminUser } from "@/data/sample-user";
import { readTableQuery } from "@/lib/table-query";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Manage Users" };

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
  await requireUser("admin");
  const { view, query } = readTableQuery(await searchParams, views);

  return (
    <>
      <DashboardHeading title="Users" description="The newest accounts are on top." />
      <TableToolbar
        label="Filter users"
        path="/dashboard/admin/users"
        views={views}
        view={view}
        query={query}
        placeholder="Search name or email"
      />
      <UserTable users={getUsers()} currentUserId={sampleAdminUser.id} view={view} query={query} />
    </>
  );
}
