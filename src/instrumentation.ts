/**
 * Runs once when the server starts. In production the app refuses to start
 * without the admin security settings, so there is never a default password.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./instrumentation-node");
  }
}
