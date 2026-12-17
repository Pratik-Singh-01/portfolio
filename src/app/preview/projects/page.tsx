import { ProjectsView } from "@/components/site/projects-view";
import { requireSession } from "@/lib/auth/server";
import { getDraftContent } from "@/lib/content/store";

export const instant = false;

export default async function PreviewProjects() {
  await requireSession();
  return <ProjectsView content={await getDraftContent()} basePath="/preview" />;
}
