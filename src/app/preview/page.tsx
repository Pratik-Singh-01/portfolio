import type { Metadata } from "next";
import { SiteFrame } from "@/components/site/frame";
import { HomeView } from "@/components/site/home-view";
import { PreviewBanner } from "@/components/site/preview-banner";
import { requireSession } from "@/lib/auth/server";
import { getDraftContent } from "@/lib/content/store";
import { publicView } from "@/lib/site";

export const instant = false;
export const metadata: Metadata = { title: "Draft preview", robots: { index: false, follow: false } };

export default async function PreviewPage() {
  await requireSession();
  const view = publicView(await getDraftContent());
  return (
    <SiteFrame appearance={view.appearance} name={view.profile.name} basePath="/preview" nav={view.sections} banner={<PreviewBanner />}>
      <HomeView view={view} basePath="/preview" />
    </SiteFrame>
  );
}
