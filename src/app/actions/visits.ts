"use server";

// What a doctor does with a visit. The API checks that it's their own patient,
// and that the steps come in the right order.

import { revalidatePath } from "next/cache";
import { requestAsUser, toResult, uploadAsUser } from "@/lib/api";
import type { ActionResult, Attendance, Prescription } from "@/types";

/** Marks the attendance, or starts the consultation */
export async function updateVisit(
  id: string,
  change: { attendance: Attendance } | { status: "in-progress" },
): Promise<ActionResult> {
  const result = await toResult(
    requestAsUser(`/appointments/${encodeURIComponent(id)}`, "PATCH", change),
  );
  revalidatePath("/dashboard/operator", "layout");
  return result;
}

/** Adds the call link to an online visit. An empty one removes it. */
export async function saveVideoLink(id: string, videoLink: string): Promise<ActionResult> {
  const result = await toResult(
    requestAsUser(`/appointments/${encodeURIComponent(id)}/video-link`, "PUT", { videoLink }),
  );
  revalidatePath("/dashboard/operator", "layout");
  return result;
}

/** Saves the prescription, which completes the visit. The patient sees it straight away. */
export async function completeVisit(
  id: string,
  prescription: Prescription,
  file?: File,
): Promise<ActionResult> {
  const visit = `/appointments/${encodeURIComponent(id)}`;
  // The file goes first: if it fails, the visit is still open and the doctor can try again
  if (file) {
    const upload = await toResult(uploadAsUser(`${visit}/attachment`, file));
    if (!upload.ok) return upload;
  }
  const result = await toResult(requestAsUser(`${visit}/prescription`, "POST", prescription));
  revalidatePath("/dashboard/operator", "layout");
  return result;
}
