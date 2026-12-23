"use server";

// The My Profile page. The photo has its own actions in uploads.ts.

import { revalidatePath } from "next/cache";
import { requestAsUser, toResult } from "@/lib/api";
import type { AccountDetails, ActionResult } from "@/types";

/** The person's own details. An empty text clears one. Email and role can't be changed. */
export async function saveDetails(details: AccountDetails): Promise<ActionResult> {
  const result = await toResult(requestAsUser("/users/me", "PATCH", details));
  revalidatePath("/profile");
  return result;
}
