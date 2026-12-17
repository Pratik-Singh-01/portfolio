import type { Metadata } from "next";
import { ProjectsView } from "@/components/site/projects-view";
import { getPublishedContent } from "@/lib/content/store";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getPublishedContent();
  return {
    title: "Projects",
    description: `Projects by ${profile.name}: backends, data tools and AI-assisted apps.`,
    alternates: { canonical: "/projects" },
  };
}

export default async function ProjectsPage() {
  return <ProjectsView content={await getPublishedContent()} basePath="" />;
}
