import { authConfigProblems } from "./lib/auth/config";

// Production start-up check (Node.js runtime only). Skipped during `next build`.
if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") {
  const problems = authConfigProblems();
  if (problems.length > 0) {
    console.error(
      `\n[startup] Refusing to start: required admin settings are missing or invalid.\n  - ${problems.join("\n  - ")}\nSee README.md, section "Admin login".\n`,
    );
    process.exit(1);
  }
}
