"use server";

// Reviews of completed visits. The API checks that the visit is the patient's own, is completed,
// and hasn't been reviewed yet. It also works out the doctor's new average.

import { revalidatePath } from "next/cache";
import { requestAsUser, toResult } from "@/lib/api";
import type { ActionResult } from "@/types";

export async function sendReview(review: {
  appointmentId: string;
  rating: number;
  comment: string;
}): Promise<ActionResult> {
  const result = await toResult(requestAsUser("/reviews", "POST", review));
  revalidatePath("/dashboard/patient", "layout");
  return result;
}
