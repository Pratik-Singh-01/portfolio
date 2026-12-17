import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/admin/action-form";
import { Button, Field } from "@/components/admin/fields";
import { getAuthConfig } from "@/lib/auth/config";
import { getSession } from "@/lib/auth/server";
import { createLoginToken } from "@/lib/auth/session";
import { loginAction } from "../actions";

export const instant = false;
export const metadata: Metadata = { title: "Admin login", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await getSession()) redirect("/admin");
  const config = getAuthConfig();
  const token = config ? await createLoginToken(config.sessionSecret) : "";

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-5 py-16">
      <h1 className="font-display text-2xl font-semibold tracking-tight">Admin login</h1>
      {!config ? (
        <div role="alert" className="mt-6 rounded-card border border-border p-4 text-sm text-muted">
          Admin login is not configured yet. Set <code>ADMIN_EMAIL</code>, <code>ADMIN_PASSWORD_HASH</code> (run{" "}
          <code>npm run admin:hash</code>) and <code>SESSION_SECRET</code> in your environment, then restart the server.
        </div>
      ) : (
        <ActionForm action={loginAction} className="mt-6 space-y-4" aria-label="Admin login">
          <input type="hidden" name="token" value={token} />
          <Field label="Email" name="email" type="email" autoComplete="username" required maxLength={200} />
          <Field label="Password" name="password" type="password" autoComplete="current-password" required maxLength={200} />
          <Button className="w-full">Sign in</Button>
        </ActionForm>
      )}
    </main>
  );
}
