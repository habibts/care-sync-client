"use server";

// The doctor's own slots. The API takes the doctor from the login and checks for overlaps again.

import { revalidatePath } from "next/cache";
import { requestAsUser, toResult } from "@/lib/api";
import type { ActionResult, DoctorSlot } from "@/types";

export type SlotValues = Pick<DoctorSlot, "startsAt" | "endsAt" | "fee" | "mode">;

/** Adds a slot, or changes the one with this `id` */
export async function saveSlot(values: SlotValues, id?: string): Promise<ActionResult> {
  const result = await toResult(
    id
      ? requestAsUser(`/slots/${encodeURIComponent(id)}`, "PATCH", values)
      : requestAsUser("/slots", "POST", values),
  );
  revalidatePath("/dashboard/operator", "layout");
  return result;
}

/** Only works while nobody has booked it */
export async function removeSlot(id: string): Promise<ActionResult> {
  const result = await toResult(requestAsUser(`/slots/${encodeURIComponent(id)}`, "DELETE"));
  revalidatePath("/dashboard/operator", "layout");
  return result;
}
