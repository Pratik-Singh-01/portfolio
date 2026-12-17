import { NextResponse, type NextRequest } from "next/server";
import { getAuthConfig } from "@/lib/auth/config";
import { SESSION_COOKIE, passwordFingerprint, verifySessionToken } from "@/lib/auth/session";

/**
 * First line of defence for /admin and /preview: requests without a valid
 * session go to the login page. Every admin page and server action also checks
 * the session itself, so this is not the only check.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login") return NextResponse.next();

  const auth = getAuthConfig();
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session =
    auth && token
      ? await verifySessionToken(token, auth.sessionSecret, await passwordFingerprint(auth.sessionSecret, auth.passwordHash))
      : null;

  if (!session) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/preview", "/preview/:path*"],
};
