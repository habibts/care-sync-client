import { openPrivateFile } from "@/lib/api";

/**
 * Sends a private file to the browser. It passes through our server, so the API token stays out
 * of the browser. The API only sends it to the people the file belongs to.
 */
export async function sendPrivateFile(path: string) {
  let file: Response | null;
  try {
    file = await openPrivateFile(path);
  } catch (error) {
    console.error(error);
    return new Response("This file is taking too long to load. Please try again in a moment.", {
      status: 504,
    });
  }
  if (!file) return new Response("File not found. You may need to log in first.", { status: 404 });

  const headers = new Headers({
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff", // the browser must not guess another file type
  });
  for (const name of ["Content-Type", "Content-Disposition"]) {
    const value = file.headers.get(name);
    if (value) headers.set(name, value);
  }
  return new Response(file.body, { headers });
}
