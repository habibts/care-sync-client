import type { Metadata } from "next";
import { DashboardHeading } from "@/components/dashboard/dashboard-shell";
import { QueueBoard } from "@/components/dashboard/operator/queue-board";
import { getApprovedDoctor, getMyPatients } from "@/lib/api";
import { toDateKey } from "@/lib/format";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Patient Queue" };

export default async function QueuePage() {
  await requireUser("operator");
  if (!(await getApprovedDoctor())) return null;
  return (
    <>
      <DashboardHeading
        title="Patient queue"
        description="Check patients in, see their history and write prescriptions."
      />
      <QueueBoard visits={await getMyPatients()} today={toDateKey(new Date().toISOString())} />
    </>
  );
}
