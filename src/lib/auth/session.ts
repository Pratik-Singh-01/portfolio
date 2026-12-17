// Signed session tokens and CSRF tokens, built on Web Crypto HMAC-SHA256.
// No framework imports, so this module is unit-testable and usable in the proxy.
// Signature checks use crypto.subtle.verify, which compares in constant time.

export const SESSION_COOKIE = "ps_admin_session";
/** Readable by JavaScript; only used to show an "Edit" pill. Grants nothing. */
export const ADMIN_HINT_COOKIE = "ps_admin_hint";
export const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60; // 7 days
export const LOGIN_TOKEN_MAX_AGE_MS = 2 * 60 * 60 * 1000; // login form token: 2 hours

export type SessionPayload = {
  /** random session id, also the CSRF token seed */
  sid: string;
  /** issued at, seconds since epoch */
  iat: number;
  /** expires at, seconds since epoch */
  exp: number;
  /** fingerprint of the current password hash; a new hash invalidates old sessions */
  pv: string;
};

const encoder = new TextEncoder();

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecode(value: string): Uint8Array<ArrayBuffer> | null {
  if (!/^[A-Za-z0-9_-]*$/.test(value)) return null;
  try {
    const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
    const binary = atob(padded);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}

async function hmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

async function sign(secret: string, data: string): Promise<string> {
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(secret), encoder.encode(data));
  return base64UrlEncode(new Uint8Array(sig));
}

async function verify(secret: string, data: string, signature: string): Promise<boolean> {
  const sig = base64UrlDecode(signature);
  if (!sig || sig.length !== 32) return false;
  return crypto.subtle.verify("HMAC", await hmacKey(secret), sig, encoder.encode(data));
}

function randomId(): string {
  return base64UrlEncode(crypto.getRandomValues(new Uint8Array(18)));
}

/** Short fingerprint of the password hash, so that changing ADMIN_PASSWORD_HASH logs out every session. */
export async function passwordFingerprint(secret: string, passwordHash: string): Promise<string> {
  return (await sign(secret, `pv:${passwordHash}`)).slice(0, 16);
}

export async function createSessionToken(
  secret: string,
  pv: string,
  nowMs: number = Date.now(),
): Promise<{ token: string; payload: SessionPayload }> {
  const iat = Math.floor(nowMs / 1000);
  const payload: SessionPayload = { sid: randomId(), iat, exp: iat + SESSION_MAX_AGE_SECONDS, pv };
  const body = base64UrlEncode(encoder.encode(JSON.stringify(payload)));
  return { token: `${body}.${await sign(secret, `session:${body}`)}`, payload };
}

export async function verifySessionToken(
  token: string | undefined | null,
  secret: string,
  pv: string,
  nowMs: number = Date.now(),
): Promise<SessionPayload | null> {
  if (!token || token.length > 1024) return null;
  const [body, signature, extra] = token.split(".");
  if (!body || !signature || extra !== undefined) return null;
  if (!(await verify(secret, `session:${body}`, signature))) return null;

  const raw = base64UrlDecode(body);
  if (!raw) return null;
  let payload: SessionPayload;
  try {
    payload = JSON.parse(new TextDecoder().decode(raw));
  } catch {
    return null;
  }
  if (
    typeof payload?.sid !== "string" ||
    typeof payload.exp !== "number" ||
    typeof payload.iat !== "number" ||
    typeof payload.pv !== "string"
  ) {
    return null;
  }
  const now = Math.floor(nowMs / 1000);
  if (payload.exp <= now || payload.iat > now + 60) return null;
  if (payload.pv !== pv) return null;
  return payload;
}

/** CSRF token bound to the session id. Every admin mutation must send it back. */
export async function createCsrfToken(secret: string, sid: string): Promise<string> {
  return sign(secret, `csrf:${sid}`);
}

export async function verifyCsrfToken(secret: string, sid: string, token: unknown): Promise<boolean> {
  if (typeof token !== "string" || token.length > 100) return false;
  return verify(secret, `csrf:${sid}`, token);
}

/** Token for the login form (there is no session yet): a signed timestamp. */
export async function createLoginToken(secret: string, nowMs: number = Date.now()): Promise<string> {
  const ts = String(nowMs);
  return `${ts}.${await sign(secret, `login:${ts}`)}`;
}

export async function verifyLoginToken(secret: string, token: unknown, nowMs: number = Date.now()): Promise<boolean> {
  if (typeof token !== "string" || token.length > 120) return false;
  const [ts, signature] = token.split(".");
  if (!ts || !signature || !/^\d{10,16}$/.test(ts)) return false;
  const age = nowMs - Number(ts);
  if (age < -60_000 || age > LOGIN_TOKEN_MAX_AGE_MS) return false;
  return verify(secret, `login:${ts}`, signature);
}
