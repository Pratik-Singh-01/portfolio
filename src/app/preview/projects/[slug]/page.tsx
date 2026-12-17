import { notFound } from "next/navigation";
import { CaseStudyView } from "@/components/site/views";
import { requireSession } from "@/lib/auth/server";
import { getDraftContent } from "@/lib/content/store";

export const instant = false;

export default async function PreviewProject({ params }: PageProps<"/preview/projects/[slug]">) {
  await requireSession();
  const { slug } = await params;
  const content = await getDraftContent();
  const project = content.projects.find((p) => p.visible && p.slug === slug);
  if (!project) notFound();
  return <CaseStudyView content={content} project={project} basePath="/preview" />;
}
