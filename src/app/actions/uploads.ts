"use server";

// Files that belong to an account. Each one is sent on its own, because Vercel refuses
// requests above 4.5 MB. The API reads the bytes and checks what the file really is.
// These don't refresh the page, because the forms that use them have more to save.

import { requestAsUser, toResult, uploadAsUser } from "@/lib/api";
import type { ActionResult, Attachment } from "@/types";

/** The doctor's medical license. A new file replaces the old one. */
export async function saveLicense(file: File): Promise<ActionResult<Attachment>> {
  return toResult(uploadAsUser<Attachment>("/doctor-profile/license", file));
}

/** The person's photo. It goes to ImgBB, and its address is saved with the account. */
export async function savePhoto(file: File): Promise<ActionResult<{ image: string }>> {
  return toResult(uploadAsUser<{ image: string }>("/users/me/photo", file));
}

/** A doctor's public profile keeps its photo, because it needs one. */
export async function removePhoto(): Promise<ActionResult<{ image: null }>> {
  return toResult(requestAsUser<{ image: null }>("/users/me/photo", "DELETE"));
}
