"use server";

// Changes to appointments. They run on our server, so the API token never reaches the browser.
// The API checks everything again: who is asking, and whether the time is still free.

import { revalidatePath } from "next/cache";
import { requestAsUser, toResult } from "@/lib/api";
import type { ActionResult } from "@/types";

export async function bookAppointment(booking: {
  slotId: string;
  startsAt: string;
  reason: string;
  symptoms: string;
}): Promise<ActionResult> {
  const result = await toResult(requestAsUser("/appointments", "POST", booking));
  // After a refusal the times on the page are out of date. After a booking the patient leaves
  // the page, and refreshing it at the same moment would stop the next page from opening.
  if (!result.ok) revalidatePath("/doctors/[id]", "page");
  return result;
}

/** Only works while the visit isn't paid. The time goes back to other patients. */
export async function cancelAppointment(id: string): Promise<ActionResult> {
  const result = await toResult(
    requestAsUser(`/appointments/${encodeURIComponent(id)}/cancel`, "PATCH"),
  );
  revalidatePath("/dashboard/patient", "layout");
  return result;
}
