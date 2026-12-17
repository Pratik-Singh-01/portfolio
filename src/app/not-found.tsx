import Link from "next/link";
import { SiteFrame } from "@/components/site/frame";
import { getPublishedContent } from "@/lib/content/store";

export const metadata = { title: "Page not found", robots: { index: false } };

export default async function NotFound() {
  const { appearance, profile } = await getPublishedContent();
  return (
    <SiteFrame appearance={appearance} name={profile.name} basePath="">
      <div className="py-24 sm:py-32">
        <p className="text-sm text-muted">404</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">This page does not exist.</h1>
        <p className="mt-4 text-muted">The link may be old, or the page may have moved.</p>
        <Link
          href="/"
          className="mt-8 inline-flex h-10 items-center rounded-card bg-accent px-5 text-sm font-medium text-on-accent"
        >
          Back to the home page
        </Link>
      </div>
    </SiteFrame>
  );
}
