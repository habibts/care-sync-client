"use server";

import { revalidatePath } from "next/cache";
import { requestAsUser, toResult } from "@/lib/api";
import type { ActionResult } from "@/types";

/** The address of the Stripe page where the patient pays for this appointment */
export async function startPayment(appointmentId: string): Promise<ActionResult<{ url: string }>> {
  const result = await toResult(
    requestAsUser<{ url: string }>("/payments/checkout", "POST", { appointmentId }),
  );
  // It may be paid or cancelled in the meantime, so show the current state
  if (!result.ok) revalidatePath("/dashboard/patient", "layout");
  return result;
}
