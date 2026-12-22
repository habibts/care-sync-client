import { inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { auth } from "@/lib/auth";

/** Login, sign-up and logout from the browser. */
export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<typeof auth>()],
});

/** What to tell the person when login or sign-up fails. */
export function authErrorMessage(error: { code?: string; status: number; message?: string }) {
  if (error.code === "INVALID_EMAIL_OR_PASSWORD") return "The email or password is wrong.";
  if (error.code === "PROVIDER_NOT_FOUND") {
    return "Google login isn't available right now. Please use your email.";
  }
  if (error.status === 429) return "Too many tries. Please wait a minute and try again.";
  // Our own rules in lib/auth.ts answer with a message people can read
  if (error.status === 400 && error.message) return error.message;
  return "We couldn't connect to the login service. Please try again in a moment.";
}
