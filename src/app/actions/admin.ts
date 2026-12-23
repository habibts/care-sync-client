"use server";

// What an admin can change. The API checks that the person asking really is an admin.

import { revalidatePath, revalidateTag } from "next/cache";
import { DOCTOR_TOTALS, requestAsUser, toResult } from "@/lib/api";
import type { ActionResult, Role } from "@/types";

/** Shows the change in the admin pages, and in the doctor numbers on the public ones */
function refresh() {
  revalidatePath("/dashboard/admin", "layout");
  revalidateTag(DOCTOR_TOTALS);
}

/** The API refuses changes to your own role, so there is always at least one admin */
export async function changeRole(userId: string, role: Role): Promise<ActionResult> {
  const result = await toResult(
    requestAsUser(`/admin/users/${encodeURIComponent(userId)}/role`, "PATCH", { role }),
  );
  refresh();
  return result;
}
