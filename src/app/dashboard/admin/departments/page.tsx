import type { Metadata } from "next";
import { DepartmentManager } from "@/components/dashboard/admin/department-manager";
import { getDepartments } from "@/lib/api";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Manage Departments" };

export default async function AdminDepartmentsPage() {
  await requireUser("admin");
  return <DepartmentManager departments={await getDepartments()} />;
}
