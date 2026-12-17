import Link from "next/link";
import { PageTitle } from "@/components/admin/fields";
import { RowActions } from "@/components/admin/row-actions";
import { requireSession } from "@/lib/auth/server";
import { PROJECT_STATUS_LABELS } from "@/lib/content/schema";
import { getDraftContent } from "@/lib/content/store";
import { projectRowAction } from "../../actions";

export const instant = false;
export const metadata = { title: "Projects" };

export default async function ProjectsPage() {
  await requireSession();
  const { projects } = await getDraftContent();
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle
          title="Projects"
          description="Featured projects appear as large cards, the rest as a compact list. The order here is the order on the site."
        />
        <Link href="/admin/projects/new" className="inline-flex h-9 items-center rounded-card bg-accent px-4 text-sm font-medium text-on-accent hover:opacity-90">
          Add project
        </Link>
      </div>
      {projects.length === 0 ? (
        <p className="text-sm text-muted">No projects yet.</p>
      ) : (
        <ul className="divide-y divide-border rounded-card border border-border">
          {projects.map((project, index) => (
            <li key={project.id} className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <Link href={`/admin/projects/${project.id}`} className="font-medium underline decoration-border underline-offset-4 hover:decoration-fg">
                  {project.title}
                </Link>
                <p className="mt-0.5 text-xs text-muted">
                  /projects/{project.slug} · {PROJECT_STATUS_LABELS[project.status]}
                  {!project.visible && " · Hidden"}
                </p>
              </div>
              <RowActions
                action={projectRowAction}
                id={project.id}
                label={project.title}
                first={index === 0}
                last={index === projects.length - 1}
                visible={project.visible}
                featured={project.featured}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
