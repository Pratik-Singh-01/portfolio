import { JourneyView } from "@/components/site/views";
import { requireSession } from "@/lib/auth/server";
import { getDraftContent } from "@/lib/content/store";

export const instant = false;

export default async function PreviewJourney() {
  await requireSession();
  return <JourneyView content={await getDraftContent()} />;
}
