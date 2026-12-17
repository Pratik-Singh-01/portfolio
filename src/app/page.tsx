import { SiteFrame } from "@/components/site/frame";
import { HomeView } from "@/components/site/home-view";
import { getPublishedContent } from "@/lib/content/store";
import { publicView } from "@/lib/site";

export default async function HomePage() {
  const view = publicView(await getPublishedContent());
  return (
    <SiteFrame appearance={view.appearance} name={view.profile.name} basePath="" nav={view.sections}>
      <HomeView view={view} basePath="" />
    </SiteFrame>
  );
}
