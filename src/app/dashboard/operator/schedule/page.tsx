import type { Metadata } from "next";
import { ScheduleManager } from "@/components/dashboard/operator/schedule-manager";
import { currentDoctor, getMySlots } from "@/data/sample-doctor-dashboard";

export const metadata: Metadata = { title: "Schedule" };

export default function SchedulePage() {
  return <ScheduleManager slots={getMySlots()} doctor={currentDoctor} />;
}
