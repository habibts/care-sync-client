import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

// Better Auth answers everything under /api/auth, e.g. POST /api/auth/sign-in/email
export const { GET, POST } = toNextJsHandler(auth);
