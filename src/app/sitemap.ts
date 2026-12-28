import type { MetadataRoute } from "next";
import { hackathonHasPage, hackathonSlug } from "@/lib/content/schema";
import { getPublishedContent } from "@/lib/content/store";
import { siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const content = await getPublishedContent();
  const base = siteUrl();
  return [
    { url: `${base}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${base}/projects`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/journey`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/contact`, changeFrequency: "yearly", priority: 0.5 },
    ...content.projects
      .filter((p) => p.visible)
      .map((p) => ({ url: `${base}/projects/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...content.hackathons
      .filter((h) => h.visible && hackathonHasPage(h))
      .map((h) => ({ url: `${base}/hackathons/${hackathonSlug(h)}`, changeFrequency: "yearly" as const, priority: 0.6 })),
  ];
}
