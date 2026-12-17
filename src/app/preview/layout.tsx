import type { Metadata } from "next";
import { SiteFrame } from "@/components/site/frame";
import { PreviewBanner } from "@/components/site/preview-banner";
import { requireSession } from "@/lib/auth/server";
import { getDraftContent } from "@/lib/content/store";

export const instant = false;
export const metadata: Metadata = { title: "Draft preview", robots: { index: false, follow: false } };

export default async function PreviewLayout({ children }: LayoutProps<"/preview">) {
  await requireSession();
  const content = await getDraftContent();
  return (
    <SiteFrame content={content} basePath="/preview" banner={<PreviewBanner />}>
      {children}
    </SiteFrame>
  );
}
