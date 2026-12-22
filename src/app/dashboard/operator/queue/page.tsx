import type { Metadata } from "next";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { QueueBoard } from "@/components/dashboard/operator/queue-board";
import { fromToday } from "@/data/from-today";
import { getMyVisits } from "@/data/sample-doctor-dashboard";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Patient Queue" };

export default async function QueuePage() {
  await requireUser("operator");
  return (
    <>
      <DashboardHeading
        title="Patient queue"
        description="Check patients in, see their history and write prescriptions."
      />
      <QueueBoard visits={getMyVisits()} today={fromToday(0, "12:00").slice(0, 10)} />
    </>
  );
}
