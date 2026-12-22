import type { Metadata } from "next";
import Link from "next/link";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { AppointmentList } from "@/components/dashboard/patient/appointment-list";
import { Button } from "@/components/ui/button";
import { getMyAppointments } from "@/data/sample-patient";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "My Appointments" };

export default async function MyAppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireUser("patient");
  const { view } = await searchParams;

  return (
    <>
      <DashboardHeading
        title="My appointments"
        description="Pay for, cancel or look back at your consultations."
      >
        <Button size="lg" asChild>
          <Link href="/doctors">Book a new one</Link>
        </Button>
      </DashboardHeading>
      <AppointmentList
        appointments={getMyAppointments()}
        view={typeof view === "string" ? view : undefined}
      />
    </>
  );
}
