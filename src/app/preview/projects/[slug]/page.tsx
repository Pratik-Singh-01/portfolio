import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFrame } from "@/components/site/frame";
import { PreviewBanner } from "@/components/site/preview-banner";
import { ProjectDetail } from "@/components/site/project-detail";
import { requireSession } from "@/lib/auth/server";
import { getDraftContent } from "@/lib/content/store";

export const instant = false;
export const metadata: Metadata = { title: "Draft preview", robots: { index: false, follow: false } };

export default async function PreviewProjectPage({ params }: PageProps<"/preview/projects/[slug]">) {
  await requireSession();
  const { slug } = await params;
  const content = await getDraftContent();
  const project = content.projects.find((p) => p.visible && p.slug === slug);
  if (!project) notFound();
  return (
    <SiteFrame appearance={content.appearance} name={content.profile.name} basePath="/preview" banner={<PreviewBanner />}>
      <ProjectDetail project={project} basePath="/preview" />
    </SiteFrame>
  );
}
