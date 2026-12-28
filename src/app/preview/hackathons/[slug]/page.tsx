import { notFound } from "next/navigation";
import { HackathonView } from "@/components/site/views";
import { requireSession } from "@/lib/auth/server";
import { hackathonHasPage, hackathonSlug } from "@/lib/content/schema";
import { getDraftContent } from "@/lib/content/store";

export const instant = false;

export default async function PreviewHackathon({ params }: PageProps<"/preview/hackathons/[slug]">) {
  await requireSession();
  const { slug } = await params;
  const content = await getDraftContent();
  const hackathon = content.hackathons.find((h) => h.visible && hackathonHasPage(h) && hackathonSlug(h) === slug);
  if (!hackathon) notFound();
  return <HackathonView content={content} hackathon={hackathon} basePath="/preview" />;
}
