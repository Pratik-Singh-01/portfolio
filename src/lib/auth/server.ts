import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuthConfig, type AuthConfig } from "./config";
import {
  SESSION_COOKIE,
  createCsrfToken,
  passwordFingerprint,
  verifyCsrfToken,
  verifySessionToken,
  type SessionPayload,
} from "./session";

export type AdminContext = { session: SessionPayload; config: AuthConfig };

/** Reads and verifies the session cookie on the server. */
export async function getSession(): Promise<AdminContext | null> {
  // Read the cookie first, always: this marks every admin page as request-time
  // rendered, even when auth is not configured at build time.
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const config = getAuthConfig();
  if (!config) return null;
  const pv = await passwordFingerprint(config.sessionSecret, config.passwordHash);
  const session = await verifySessionToken(token, config.sessionSecret, pv);
  return session ? { session, config } : null;
}

/** For admin pages: redirects to the login page when there is no valid session. */
export async function requireSession(): Promise<AdminContext> {
  const ctx = await getSession();
  if (!ctx) redirect("/admin/login");
  return ctx;
}

export class CsrfError extends Error {
  constructor() {
    super("Your security token is missing or out of date. Reload the page and try again.");
  }
}

/** For every admin server action: valid session plus a CSRF token bound to it. */
export async function requireAdminMutation(formData: FormData): Promise<AdminContext> {
  const ctx = await requireSession();
  const ok = await verifyCsrfToken(ctx.config.sessionSecret, ctx.session.sid, formData.get("csrf"));
  if (!ok) throw new CsrfError();
  return ctx;
}

export async function csrfTokenFor(ctx: AdminContext): Promise<string> {
  return createCsrfToken(ctx.config.sessionSecret, ctx.session.sid);
}

/** Best-effort client IP for rate limiting. */
export async function getClientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || h.get("x-real-ip")?.trim() || "unknown";
}
