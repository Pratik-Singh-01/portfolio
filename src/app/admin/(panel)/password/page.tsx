import { PageTitle, Panel } from "@/components/admin/fields";
import { requireSession } from "@/lib/auth/server";

export const instant = false;
export const metadata = { title: "Change password" };

const code = "rounded-card border border-border bg-surface px-3 py-2 font-mono text-xs block overflow-x-auto";

export default async function PasswordPage() {
  await requireSession();
  return (
    <>
      <PageTitle
        title="Change password"
        description="Your password is never stored by the site. Only a bcrypt hash lives in the ADMIN_PASSWORD_HASH environment variable."
      />
      <Panel className="max-w-2xl">
        <ol className="list-decimal space-y-5 pl-5 text-sm">
          <li>
            On your computer, in the project folder, run:
            <code className={`${code} mt-2`}>npm run admin:hash</code>
            Type the new password twice (at least 12 characters). It prints a line like
            <code className={`${code} mt-2`}>ADMIN_PASSWORD_HASH=JDJiJDEyJ…</code>
          </li>
          <li>
            Locally: replace the <code>ADMIN_PASSWORD_HASH</code> line in <code>.env</code> and restart <code>npm run dev</code>.
          </li>
          <li>
            On Vercel: Project → Settings → Environment Variables → edit <code>ADMIN_PASSWORD_HASH</code>, paste the new value, then redeploy.
          </li>
          <li>All existing admin sessions are signed out automatically when the hash changes. Sign in again with the new password.</li>
        </ol>
      </Panel>
    </>
  );
}
