import { HomeView } from "@/components/site/views";
import { requireSession } from "@/lib/auth/server";
import { getDraftContent } from "@/lib/content/store";

export const instant = false;

export default async function PreviewHome() {
  await requireSession();
  return <HomeView content={await getDraftContent()} basePath="/preview" />;
}
