import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFrame } from "@/components/site/frame";
import { ProjectDetail } from "@/components/site/project-detail";
import { getPublishedContent } from "@/lib/content/store";

// Blocking route: pages are still prerendered from generateStaticParams, but each
// render completes on the server before responding. This keeps re-renders after
// Publish working and gives unknown slugs a real 404 status.
export const instant = false;

async function findProject(slug: string) {
  const content = await getPublishedContent();
  return { content, project: content.projects.find((p) => p.visible && p.slug === slug) };
}

export async function generateStaticParams() {
  const content = await getPublishedContent();
  const slugs = content.projects.filter((p) => p.visible).map((p) => ({ slug: p.slug }));
  // Cache Components needs at least one sample; an unknown slug renders the 404 page.
  return slugs.length > 0 ? slugs : [{ slug: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { project } = await findProject(slug);
  if (!project) return { title: "Project not found" };
  const description = project.summary || `${project.title}, a project by the site owner.`;
  return {
    title: project.title,
    description,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: { type: "article", title: project.title, description, url: `/projects/${project.slug}` },
  };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const { content, project } = await findProject(slug);
  if (!project) notFound();
  return (
    <SiteFrame appearance={content.appearance} name={content.profile.name} basePath="">
      <ProjectDetail project={project} basePath="" />
    </SiteFrame>
  );
}
