// Public requests that go from the browser straight to our Express server. No login is needed.
// The server limits how often one visitor may ask. It has to see the visitor's own address for
// that, so these don't go through a server action like the private ones do.

import { API_URL } from "@/lib/constants";
import type { ActionResult } from "@/types";

export async function postPublic<T>(
  path: string,
  body: unknown,
  longestWait = 15_000,
): Promise<ActionResult<T>> {
  try {
    const response = await fetch(`${API_URL}/api${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(longestWait),
    });
    const answer = await response.json();
    if (response.ok) return { ok: true, data: answer.data };
    // For a wrong field, its own message says more than the general one
    return { ok: false, message: answer.errors?.[0]?.message ?? answer.message };
  } catch {
    return { ok: false, message: "We couldn't reach the server. Please try again in a moment." };
  }
}
