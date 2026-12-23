"use server";

// The My Profile page. The photo has its own actions in uploads.ts.

import { revalidatePath, revalidateTag } from "next/cache";
import { DOCTOR_TOTALS, requestAsUser, toResult } from "@/lib/api";
import type { PracticeValues } from "@/lib/practice";
import type { AccountDetails, ActionResult, MyDoctorProfile } from "@/types";

/** The person's own details. An empty text clears one. Email and role can't be changed. */
export async function saveDetails(details: AccountDetails): Promise<ActionResult> {
  const result = await toResult(requestAsUser("/users/me", "PATCH", details));
  revalidatePath("/profile");
  return result;
}

/** What patients see of an approved doctor. What an admin has checked can't be changed here. */
export async function savePractice(values: PracticeValues): Promise<ActionResult<MyDoctorProfile>> {
  const result = await toResult(
    requestAsUser<MyDoctorProfile>("/doctor-profile", "PATCH", values),
  );
  revalidatePath("/profile");
  revalidateTag(DOCTOR_TOTALS); // the clinics page and the lowest fees
  return result;
}
