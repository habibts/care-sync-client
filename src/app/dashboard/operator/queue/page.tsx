import type { Metadata } from "next";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { QueueBoard } from "@/components/dashboard/operator/queue-board";
import { fromToday } from "@/data/from-today";
import { getMyVisits } from "@/data/sample-doctor-dashboard";

export const metadata: Metadata = { title: "Patient Queue" };

export default function QueuePage() {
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
