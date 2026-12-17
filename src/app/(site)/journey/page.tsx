import type { Metadata } from "next";
import { JourneyView } from "@/components/site/views";
import { getPublishedContent } from "@/lib/content/store";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getPublishedContent();
  return { title: "Journey", description: `Achievements, clubs and leadership of ${profile.name}.`, alternates: { canonical: "/journey" } };
}

export default async function JourneyPage() {
  return <JourneyView content={await getPublishedContent()} />;
}
