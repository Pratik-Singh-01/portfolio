import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  SESSION_MAX_AGE_SECONDS,
  createCsrfToken,
  createLoginToken,
  createSessionToken,
  passwordFingerprint,
  verifyCsrfToken,
  verifyLoginToken,
  verifySessionToken,
} from "../src/lib/auth/session";
import {
  checkCredentials,
  decodePasswordHash,
  encodeHashForEnv,
  hashPassword,
  passwordProblem,
  safeEqual,
} from "../src/lib/auth/password";
import { RateLimiter } from "../src/lib/auth/rate-limit";
import { authConfigProblems, getAuthConfig } from "../src/lib/auth/config";

const SECRET = "test-secret-that-is-long-enough-1234567890";
const OTHER_SECRET = "another-secret-that-is-long-enough-0987654321";

describe("session tokens", () => {
  test("a fresh token verifies and carries a 7 day expiry", async () => {
    const now = Date.UTC(2026, 0, 1);
    const { token, payload } = await createSessionToken(SECRET, "pv1", now);
    const verified = await verifySessionToken(token, SECRET, "pv1", now + 1000);
    assert.ok(verified);
    assert.equal(verified.sid, payload.sid);
    assert.equal(payload.exp - payload.iat, SESSION_MAX_AGE_SECONDS);
  });

  test("expired tokens are rejected", async () => {
    const now = Date.UTC(2026, 0, 1);
    const { token } = await createSessionToken(SECRET, "pv1", now);
    const later = now + (SESSION_MAX_AGE_SECONDS + 1) * 1000;
    assert.equal(await verifySessionToken(token, SECRET, "pv1", later), null);
  });

  test("tampered payloads and wrong secrets are rejected", async () => {
    const { token } = await createSessionToken(SECRET, "pv1");
    const [body, sig] = token.split(".");
    const forgedBody = Buffer.from(
      JSON.stringify({ sid: "x", iat: 0, exp: 9_999_999_999, pv: "pv1" }),
    ).toString("base64url");
    assert.equal(await verifySessionToken(`${forgedBody}.${sig}`, SECRET, "pv1"), null);
    assert.equal(await verifySessionToken(`${body}.${sig}x`, SECRET, "pv1"), null);
    assert.equal(await verifySessionToken(token, OTHER_SECRET, "pv1"), null);
    assert.equal(await verifySessionToken("", SECRET, "pv1"), null);
    assert.equal(await verifySessionToken("a.b.c", SECRET, "pv1"), null);
  });

  test("changing the password hash invalidates existing sessions", async () => {
    const pvOld = await passwordFingerprint(SECRET, "$2b$12$old");
    const pvNew = await passwordFingerprint(SECRET, "$2b$12$new");
    assert.notEqual(pvOld, pvNew);
    const { token } = await createSessionToken(SECRET, pvOld);
    assert.ok(await verifySessionToken(token, SECRET, pvOld));
    assert.equal(await verifySessionToken(token, SECRET, pvNew), null);
  });
});

describe("CSRF tokens", () => {
  test("token is bound to the session id", async () => {
    const token = await createCsrfToken(SECRET, "session-a");
    assert.equal(await verifyCsrfToken(SECRET, "session-a", token), true);
    assert.equal(await verifyCsrfToken(SECRET, "session-b", token), false);
    assert.equal(await verifyCsrfToken(OTHER_SECRET, "session-a", token), false);
    assert.equal(await verifyCsrfToken(SECRET, "session-a", null), false);
    assert.equal(await verifyCsrfToken(SECRET, "session-a", ""), false);
  });

  test("login form token expires", async () => {
    const now = Date.UTC(2026, 0, 1);
    const token = await createLoginToken(SECRET, now);
    assert.equal(await verifyLoginToken(SECRET, token, now + 60_000), true);
    assert.equal(await verifyLoginToken(SECRET, token, now + 3 * 60 * 60 * 1000), false);
    assert.equal(await verifyLoginToken(OTHER_SECRET, token, now), false);
    assert.equal(await verifyLoginToken(SECRET, "123.abc", now), false);
  });
});

describe("passwords", () => {
  test("hash round trip and credential check", async () => {
    const hash = await hashPassword("correct horse battery staple");
    const config = { adminEmail: "Admin@Example.com", passwordHash: hash };
    assert.equal(await checkCredentials({ email: "admin@example.com", password: "correct horse battery staple" }, config), true);
    assert.equal(await checkCredentials({ email: "admin@example.com", password: "wrong password!!" }, config), false);
    assert.equal(await checkCredentials({ email: "other@example.com", password: "correct horse battery staple" }, config), false);
    assert.equal(await checkCredentials({ email: "admin@example.com", password: "x".repeat(100) }, config), false);
  });

  test("env hash can be raw or base64 encoded", async () => {
    const hash = await hashPassword("another long password");
    assert.equal(decodePasswordHash(hash), hash);
    assert.equal(decodePasswordHash(encodeHashForEnv(hash)), hash);
    assert.equal(decodePasswordHash("plain-text-password"), null);
    assert.equal(decodePasswordHash(""), null);
    assert.equal(decodePasswordHash(undefined), null);
  });

  test("weak passwords are refused", () => {
    assert.ok(passwordProblem("short"));
    assert.ok(passwordProblem("é".repeat(40))); // 80 bytes, over bcrypt's limit
    assert.equal(passwordProblem("a perfectly fine passphrase"), null);
  });

  test("safeEqual compares exactly", () => {
    assert.equal(safeEqual("abc", "abc"), true);
    assert.equal(safeEqual("abc", "abd"), false);
    assert.equal(safeEqual("abc", "abcd"), false);
  });
});

describe("auth configuration", () => {
  test("no default password: missing variables disable login", async () => {
    assert.equal(getAuthConfig({} as NodeJS.ProcessEnv), null);
    const problems = authConfigProblems({} as NodeJS.ProcessEnv);
    assert.equal(problems.length, 3);
  });

  test("short secrets and invalid hashes are reported", async () => {
    const hash = encodeHashForEnv(await hashPassword("a perfectly fine passphrase"));
    const env = { ADMIN_EMAIL: "a@b.co", ADMIN_PASSWORD_HASH: hash, SESSION_SECRET: "short" } as unknown as NodeJS.ProcessEnv;
    assert.equal(getAuthConfig(env), null);
    assert.deepEqual(authConfigProblems(env), ["SESSION_SECRET must be at least 32 characters"]);
    const good = { ...env, SESSION_SECRET: SECRET } as NodeJS.ProcessEnv;
    assert.ok(getAuthConfig(good));
    assert.deepEqual(authConfigProblems({ ...good, ADMIN_PASSWORD_HASH: "nope" } as NodeJS.ProcessEnv), [
      "ADMIN_PASSWORD_HASH is not a valid bcrypt hash",
    ]);
  });
});

describe("login rate limiting", () => {
  test("allows 5 attempts per 15 minutes per key", () => {
    let now = 0;
    const limiter = new RateLimiter(5, 15 * 60 * 1000, () => now);
    for (let i = 0; i < 5; i++) assert.equal(limiter.hit("1.2.3.4").allowed, true);
    const blocked = limiter.hit("1.2.3.4");
    assert.equal(blocked.allowed, false);
    assert.ok(blocked.retryAfterMs > 0);
    assert.equal(limiter.hit("5.6.7.8").allowed, true, "other IPs are not affected");
    now += 15 * 60 * 1000 + 1;
    assert.equal(limiter.hit("1.2.3.4").allowed, true, "window slides");
  });

  test("reset clears a key", () => {
    const limiter = new RateLimiter(1, 1000, () => 0);
    limiter.hit("k");
    assert.equal(limiter.check("k").allowed, false);
    limiter.reset("k");
    assert.equal(limiter.check("k").allowed, true);
  });
});
