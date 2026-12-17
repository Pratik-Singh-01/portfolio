import bcrypt from "bcryptjs";
import { createHash, timingSafeEqual } from "node:crypto";

export const MIN_PASSWORD_LENGTH = 12;
export const MAX_PASSWORD_BYTES = 72; // bcrypt ignores anything past 72 bytes
const BCRYPT_COST = 12;

// A valid bcrypt hash of a random string, used so a wrong email still costs one
// bcrypt comparison and takes the same time as a wrong password.
const DUMMY_HASH = "$2b$12$ggh5RLvwUdz0YYamlodkNeXJna4/s2aGaf/C9PljCgrNTHIO65ZDq";

const BCRYPT_PATTERN = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;

/**
 * ADMIN_PASSWORD_HASH may be stored either as a raw bcrypt hash or base64-encoded.
 * `npm run admin:hash` prints the base64 form because raw bcrypt hashes contain `$`,
 * which .env loaders try to expand as variables.
 */
export function decodePasswordHash(value: string | undefined | null): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  if (BCRYPT_PATTERN.test(trimmed)) return trimmed;
  try {
    const decoded = Buffer.from(trimmed, "base64").toString("utf8").trim();
    return BCRYPT_PATTERN.test(decoded) ? decoded : null;
  } catch {
    return null;
  }
}

export function encodeHashForEnv(hash: string): string {
  return Buffer.from(hash, "utf8").toString("base64");
}

export function passwordProblem(password: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) return `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  if (Buffer.byteLength(password, "utf8") > MAX_PASSWORD_BYTES) return `Use at most ${MAX_PASSWORD_BYTES} bytes.`;
  return null;
}

export async function hashPassword(password: string): Promise<string> {
  const problem = passwordProblem(password);
  if (problem) throw new Error(problem);
  return bcrypt.hash(password, BCRYPT_COST);
}

/** Constant-time string comparison (hashing first so lengths always match). */
export function safeEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a, "utf8").digest();
  const hb = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(ha, hb);
}

/**
 * Checks email and password together. Always runs exactly one bcrypt comparison,
 * whatever was wrong, so the response time does not reveal which field failed.
 */
export async function checkCredentials(
  input: { email: string; password: string },
  config: { adminEmail: string; passwordHash: string },
): Promise<boolean> {
  const emailOk = safeEqual(input.email.trim().toLowerCase(), config.adminEmail.trim().toLowerCase());
  const tooLong = Buffer.byteLength(input.password, "utf8") > MAX_PASSWORD_BYTES;
  const hash = emailOk && !tooLong ? config.passwordHash : DUMMY_HASH;
  const passwordOk = await bcrypt.compare(tooLong ? "" : input.password, hash);
  return emailOk && !tooLong && passwordOk;
}
