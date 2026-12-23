import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/**
 * A quick first check: without a session cookie, private pages lead to the login page,
 * which brings the person back afterwards. A cookie alone proves nothing, so the pages
 * check the real session and the role with requireUser().
 */
export function middleware(request: NextRequest) {
  if (getSessionCookie(request)) return NextResponse.next();

  const { pathname, search } = request.nextUrl;
  const login = new URL("/login", request.url);
  if (pathname !== "/dashboard") login.searchParams.set("redirect", pathname + search);
  return NextResponse.redirect(login);
}

export const config = { matcher: ["/dashboard/:path*", "/payment/:path*", "/profile"] };
