"use server";

// The doctor's application. An admin reads it before patients can see the profile.
// The API checks every value again, and it takes the doctor's name and account from the login.

import { revalidatePath } from "next/cache";
import { requestAsUser, toResult } from "@/lib/api";
import type { PracticeValues } from "@/lib/practice";
import type { ActionResult } from "@/types";

export interface ApplicationValues extends PracticeValues {
  specialization: string;
  department: string; // slug
  qualifications: string[];
  experienceYears: number;
  licenseNumber: string;
  /** A link to a photo. Without it, the photo of the account is used. */
  image?: string;
}

/** Sends the application, or sends it again. The license has to be uploaded first. */
export async function sendApplication(values: ApplicationValues): Promise<ActionResult> {
  const result = await toResult(requestAsUser("/doctor-profile", "PUT", values));
  revalidatePath("/dashboard/operator", "layout");
  return result;
}
