"use server";

// What an admin can change. The API checks that the person asking really is an admin.

import { revalidatePath, revalidateTag } from "next/cache";
import { DOCTOR_TOTALS, requestAsUser, toResult } from "@/lib/api";
import type { ActionResult, DoctorApplication, ManagedDoctor, Role } from "@/types";

/** Shows the change in the admin pages, and in the doctor numbers on the public ones */
function refresh() {
  revalidatePath("/dashboard/admin", "layout");
  revalidateTag(DOCTOR_TOTALS);
}

/** Approves an application, or rejects it when there is a reason */
export async function decideApplication(
  { _id, submittedAt }: Pick<DoctorApplication, "_id" | "submittedAt">,
  rejectReason?: string,
): Promise<ActionResult> {
  const decision = rejectReason ? { decision: "reject", reason: rejectReason } : { decision: "approve" };
  const result = await toResult(
    requestAsUser(`/admin/applications/${encodeURIComponent(_id)}`, "PATCH", {
      ...decision,
      submittedAt, // so nobody approves a version they haven't read
    }),
  );
  refresh();
  return result;
}

/** Turns the verified badge on or off, suspends a doctor or brings them back */
export async function updateDoctor(
  id: string,
  change: Partial<Pick<ManagedDoctor, "isVerifiedBadge" | "status">>,
): Promise<ActionResult> {
  const result = await toResult(
    requestAsUser(`/admin/doctors/${encodeURIComponent(id)}`, "PATCH", change),
  );
  refresh();
  return result;
}

/** The API refuses changes to your own role, so there is always at least one admin */
export async function changeRole(userId: string, role: Role): Promise<ActionResult> {
  const result = await toResult(
    requestAsUser(`/admin/users/${encodeURIComponent(userId)}/role`, "PATCH", { role }),
  );
  refresh();
  return result;
}
