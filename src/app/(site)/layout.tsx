import { SiteFrame } from "@/components/site/frame";
import { getPublishedContent } from "@/lib/content/store";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const content = await getPublishedContent();
  return (
    <SiteFrame content={content} basePath="">
      {children}
    </SiteFrame>
  );
}
