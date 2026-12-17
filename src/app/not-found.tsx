import Link from "next/link";
import { SiteFrame } from "@/components/site/frame";
import { getPublishedContent } from "@/lib/content/store";

export const metadata = { title: "Page not found", robots: { index: false } };

export default async function NotFound() {
  const content = await getPublishedContent();
  return (
    <SiteFrame content={content} basePath="">
      <div className="py-24 sm:py-32">
        <p className="font-display text-7xl font-semibold text-accent">404</p>
        <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight">This page does not exist.</h1>
        <p className="mt-4 text-muted">The link may be old, or the page may have moved.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="inline-flex h-11 items-center rounded-card bg-accent px-5 text-sm font-medium text-on-accent">
            Back to the home page
          </Link>
          <Link href="/projects" className="inline-flex h-11 items-center rounded-card border border-border px-5 text-sm font-medium hover:border-accent hover:text-accent">
            See projects
          </Link>
        </div>
      </div>
    </SiteFrame>
  );
}
