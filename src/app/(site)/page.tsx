import { HomeView } from "@/components/site/views";
import { getPublishedContent } from "@/lib/content/store";

export default async function HomePage() {
  return <HomeView content={await getPublishedContent()} basePath="" />;
}
