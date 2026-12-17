import { decodePasswordHash } from "./password";

export const MIN_SECRET_LENGTH = 32;

export type AuthConfig = {
  adminEmail: string;
  passwordHash: string;
  sessionSecret: string;
};

/** Returns the admin auth configuration, or null when it is incomplete. There is no default password. */
export function getAuthConfig(env: NodeJS.ProcessEnv = process.env): AuthConfig | null {
  const adminEmail = env.ADMIN_EMAIL?.trim();
  const passwordHash = decodePasswordHash(env.ADMIN_PASSWORD_HASH);
  const sessionSecret = env.SESSION_SECRET?.trim();
  if (!adminEmail || !passwordHash || !sessionSecret || sessionSecret.length < MIN_SECRET_LENGTH) {
    return null;
  }
  return { adminEmail, passwordHash, sessionSecret };
}

/** Lists what is missing or invalid. Used to refuse starting in production. */
export function authConfigProblems(env: NodeJS.ProcessEnv = process.env): string[] {
  const problems: string[] = [];
  if (!env.ADMIN_EMAIL?.trim()) problems.push("ADMIN_EMAIL is not set");
  if (!env.ADMIN_PASSWORD_HASH?.trim()) problems.push("ADMIN_PASSWORD_HASH is not set (run `npm run admin:hash`)");
  else if (!decodePasswordHash(env.ADMIN_PASSWORD_HASH)) problems.push("ADMIN_PASSWORD_HASH is not a valid bcrypt hash");
  const secret = env.SESSION_SECRET?.trim();
  if (!secret) problems.push("SESSION_SECRET is not set");
  else if (secret.length < MIN_SECRET_LENGTH) problems.push(`SESSION_SECRET must be at least ${MIN_SECRET_LENGTH} characters`);
  return problems;
}
