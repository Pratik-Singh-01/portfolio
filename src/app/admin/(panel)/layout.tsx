import type { Metadata } from "next";
import Link from "next/link";
import { CsrfProvider } from "@/components/admin/action-form";
import { AdminNav } from "@/components/admin/nav";
import { PublishBar } from "@/components/admin/publish-bar";
import { csrfTokenFor, requireSession } from "@/lib/auth/server";
import { getEditorState } from "@/lib/content/store";

export const instant = false;
export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const ctx = await requireSession();
  const [csrf, state] = await Promise.all([csrfTokenFor(ctx), getEditorState()]);

  return (
    <CsrfProvider token={csrf}>
      <div className="min-h-dvh">
        <header className="border-b border-border">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3">
            <div className="flex items-baseline gap-3">
              <Link href="/admin" className="font-display text-lg font-semibold">
                Admin
              </Link>
              <Link href="/" target="_blank" className="text-sm text-muted hover:text-fg">
                View live site<span className="sr-only"> (opens in a new tab)</span>
              </Link>
            </div>
            <PublishBar hasUnpublishedChanges={state.hasUnpublishedChanges} />
          </div>
        </header>
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-8 md:grid-cols-[13rem_1fr]">
          <AdminNav />
          <main id="main" className="min-w-0">
            {children}
          </main>
        </div>
      </div>
    </CsrfProvider>
  );
}
