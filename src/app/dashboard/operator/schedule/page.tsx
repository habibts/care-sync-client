import type { Metadata } from "next";
import { ScheduleManager } from "@/components/dashboard/operator/schedule-manager";
import { getApprovedDoctor, getMySlots } from "@/lib/api";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Schedule" };

export default async function SchedulePage() {
  await requireUser("operator");
  const doctor = await getApprovedDoctor();
  if (!doctor) return null;
  return <ScheduleManager slots={await getMySlots()} doctor={doctor} />;
}
