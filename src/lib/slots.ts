// Rules for a doctor's time slots. The server must repeat every check before saving,
// because two requests can arrive at the same moment.

import type { DoctorSlot } from "@/types";

export const MIN_SLOT_MINUTES = 10;
export const MAX_SLOT_MINUTES = 120;

type SlotTimes = Pick<DoctorSlot, "_id" | "startsAt" | "endsAt">;

/** Puts slots under their day in Bangladesh, in the order they come in. */
export function groupByDay(slots: DoctorSlot[]) {
  const days = new Map<string, DoctorSlot[]>();
  for (const slot of slots) {
    const date = new Date(slot.startsAt).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
    days.set(date, [...(days.get(date) ?? []), slot]);
  }
  return [...days].map(([date, daySlots]) => ({ date, slots: daySlots }));
}

/** Turns form values into an ISO date-time in Bangladesh time. */
export const toIso = (date: string, time: string) => `${date}T${time}:00+06:00`;

/**
 * The existing slot that shares any minute with the new time, if there is one.
 * Slots that only touch (one ends at 5:00, the next starts at 5:00) are fine.
 * `ignoreId` is the slot being edited, which may overlap its own old time.
 */
export function findOverlap<T extends SlotTimes>(
  slots: T[],
  startsAt: string,
  endsAt: string,
  ignoreId?: string,
): T | undefined {
  const start = Date.parse(startsAt);
  const end = Date.parse(endsAt);
  return slots.find(
    (slot) =>
      slot._id !== ignoreId && start < Date.parse(slot.endsAt) && end > Date.parse(slot.startsAt),
  );
}
