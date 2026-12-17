import type { Content } from "@/lib/content/schema";
import { projectTags } from "@/lib/site";
import { HighlightProvider } from "./interactive";
import { ProjectExplorer } from "./project-explorer";
import { PageHeader, card } from "./views";

// Kept separate so Motion (used by the explorer) is only bundled on /projects.
export function ProjectsView({ content, basePath }: { content: Content; basePath: string }) {
  const projects = content.projects.filter((p) => p.visible);
  return (
    <>
      <PageHeader eyebrow="Work" title="Projects" intro="Filter by area or search by name or technology. Open any card for the full case study." />
      <HighlightProvider>
        <ProjectExplorer projects={projects.map(card)} tags={projectTags(projects)} basePath={basePath} />
      </HighlightProvider>
    </>
  );
}

