// Checks for files people choose. The server must repeat these before saving anything.

export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const PHOTO_MAX_MB = 2;

export const DOCUMENT_TYPES = ["application/pdf", "image/jpeg", "image/png"];
export const DOCUMENT_MAX_MB = 4; // Vercel refuses requests above 4.5 MB

const isTooBig = (file: File, maxMb: number) => file.size > maxMb * 1024 * 1024;

/** Returns what is wrong with the photo, or undefined if it can be used. */
export async function checkPhoto(file: File): Promise<string | undefined> {
  if (!PHOTO_TYPES.includes(file.type)) return "Choose a JPG, PNG or WebP image.";
  if (isTooBig(file, PHOTO_MAX_MB)) return `Choose an image smaller than ${PHOTO_MAX_MB} MB.`;
  try {
    // Opens the image, so a damaged or renamed file is caught here.
    (await createImageBitmap(file)).close();
  } catch {
    return "This image can't be opened. Try another one.";
  }
}

/** Same, for documents such as a medical license or consultation notes. */
export function checkDocument(file: File): string | undefined {
  if (!DOCUMENT_TYPES.includes(file.type)) return "Choose a PDF, JPG or PNG file.";
  if (isTooBig(file, DOCUMENT_MAX_MB)) return `Choose a file smaller than ${DOCUMENT_MAX_MB} MB.`;
}
