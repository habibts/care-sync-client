import type { ActionResult } from "@/types";

/** For server actions called in the browser: a lost connection becomes a normal "not ok" answer. */
export const settle = <T>(action: Promise<ActionResult<T>>): Promise<ActionResult<T>> =>
  action.catch(() => ({
    ok: false,
    message: "We couldn't reach the server. Please try again.",
  }));
