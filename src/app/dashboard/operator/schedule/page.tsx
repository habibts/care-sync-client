import type { Metadata } from "next";
import { ScheduleManager } from "@/components/dashboard/operator/schedule-manager";
import { currentDoctor, getMySlots } from "@/data/sample-doctor-dashboard";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Schedule" };

export default async function SchedulePage() {
  await requireUser("operator");
  return <ScheduleManager slots={getMySlots()} doctor={currentDoctor} />;
}
