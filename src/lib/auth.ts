import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { mongoClient } from "@/lib/mongodb";
import { isHttpsUrl, isStrongPassword } from "@/lib/validation";
import type { Role } from "@/types";

const roles: Role[] = ["patient", "operator", "admin"];

const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;

function refuse(message: string): never {
  throw new APIError("BAD_REQUEST", { message });
}

/**
 * Login system. Users, sessions and passwords (hashed) are kept in MongoDB.
 * Only import this on the server; components in the browser use lib/auth-client.ts.
 */
export const auth = betterAuth({
  appName: "CareSync",
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(mongoClient.db(), { client: mongoClient }),

  emailAndPassword: { enabled: true, minPasswordLength: 6 },

  // Google login turns on by itself once both keys are in .env.local
  ...(GOOGLE_CLIENT_ID &&
    GOOGLE_CLIENT_SECRET && {
      socialProviders: {
        google: { clientId: GOOGLE_CLIENT_ID, clientSecret: GOOGLE_CLIENT_SECRET },
      },
    }),

  user: {
    additionalFields: {
      role: { type: roles, required: false, defaultValue: "patient" },
    },
  },

  hooks: {
    // The forms check these too, but anyone can send a request without using the form
    before: createAuthMiddleware(async ({ path, body }) => {
      if (path === "/sign-up/email") {
        // Admins are only made by another admin
        if (body?.role !== undefined && body.role !== "patient" && body.role !== "operator") {
          refuse("Choose a patient or a doctor account.");
        }
        if (typeof body?.password !== "string" || !isStrongPassword(body.password)) {
          refuse("Use at least 6 characters, with an uppercase and a lowercase letter.");
        }
      }

      // Nobody can change their own role
      if (path === "/update-user" && body && "role" in body) refuse("You can't change your role.");

      if (path === "/sign-up/email" || path === "/update-user") {
        if (path === "/sign-up/email" || body?.name !== undefined) {
          if (typeof body?.name !== "string" || body.name.trim().length < 2) {
            refuse("Enter your full name.");
          }
        }
        if (body?.image && (typeof body.image !== "string" || !isHttpsUrl(body.image))) {
          refuse("The photo needs a full link that starts with https://");
        }
      }
    }),
  },
});
