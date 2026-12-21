import type { Metadata } from "next";
import { DoctorManager } from "@/components/dashboard/admin/doctor-manager";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { getApplications, getManagedDoctors } from "@/data/sample-admin";

export const metadata: Metadata = { title: "Manage Doctors" };

export default async function AdminDoctorsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { view } = await searchParams;

  return (
    <>
      <DashboardHeading
        title="Doctors"
        description="Check licenses, manage verified badges and suspend accounts."
      />
      <DoctorManager
        applications={getApplications()}
        doctors={getManagedDoctors()}
        view={typeof view === "string" ? view : undefined}
      />
    </>
  );
}
