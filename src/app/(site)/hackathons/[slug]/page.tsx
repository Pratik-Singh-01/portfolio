import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HackathonView } from "@/components/site/views";
import { hackathonHasPage, hackathonSlug } from "@/lib/content/schema";
import { getPublishedContent } from "@/lib/content/store";

// Blocking route, like the project pages: prerendered from generateStaticParams,
// re-rendered after Publish, and a real 404 for unknown slugs.
export const instant = false;

async function findHackathon(slug: string) {
  const content = await getPublishedContent();
  const hackathon = content.hackathons.find((h) => h.visible && hackathonHasPage(h) && hackathonSlug(h) === slug);
  return { content, hackathon };
}

export async function generateStaticParams() {
  const content = await getPublishedContent();
  const slugs = content.hackathons.filter((h) => h.visible && hackathonHasPage(h)).map((h) => ({ slug: hackathonSlug(h) }));
  // Cache Components needs at least one sample; an unknown slug renders the 404 page.
  return slugs.length > 0 ? slugs : [{ slug: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/hackathons/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { hackathon: h } = await findHackathon(slug);
  if (!h) return { title: "Hackathon not found" };
  const description = [h.result, h.problemTitle].filter(Boolean).join(": ") || `${h.name}: pitch deck and photos.`;
  return {
    title: h.name,
    description,
    alternates: { canonical: `/hackathons/${slug}` },
    openGraph: { type: "article", title: h.name, description, url: `/hackathons/${slug}` },
  };
}

export default async function HackathonPage({ params }: PageProps<"/hackathons/[slug]">) {
  const { slug } = await params;
  const { content, hackathon } = await findHackathon(slug);
  if (!hackathon) notFound();
  return <HackathonView content={content} hackathon={hackathon} basePath="" />;
}
