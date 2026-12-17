import Link from "next/link";
import type { Project } from "@/lib/content/schema";
import { projectLinks } from "@/lib/site";
import { Chips, ExternalLink, Prose, StatusBadge } from "./ui";

export function ProjectDetail({ project, basePath }: { project: Project; basePath: string }) {
  const links = projectLinks(project);
  return (
    <article className="py-12 sm:py-16">
      <Link href={`${basePath || "/"}#projects`} className="text-sm text-muted transition-colors hover:text-fg">
        ← All projects
      </Link>
      <header className="mt-8">
        {project.context && <p className="text-sm text-muted">{project.context}</p>}
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{project.title}</h1>
        {project.summary && <p className="mt-4 text-lg leading-relaxed">{project.summary}</p>}
        {project.status && (
          <p className="mt-4">
            <StatusBadge status={project.status} />
          </p>
        )}
      </header>

      {project.note && (
        <p role="note" className="mt-8 border-l-2 border-accent pl-4 text-sm leading-relaxed text-muted">
          {project.note}
        </p>
      )}

      <div className="mt-10 space-y-10">
        {project.description && (
          <section aria-labelledby="built-title">
            <h2 id="built-title" className="text-sm font-medium uppercase tracking-wide text-muted">
              What I built
            </h2>
            <Prose text={project.description} className="mt-3" />
          </section>
        )}
        {project.role && (
          <section aria-labelledby="role-title">
            <h2 id="role-title" className="text-sm font-medium uppercase tracking-wide text-muted">
              My role
            </h2>
            <Prose text={project.role} className="mt-3" />
          </section>
        )}
        {project.stack.length > 0 && (
          <section aria-labelledby="stack-title">
            <h2 id="stack-title" className="text-sm font-medium uppercase tracking-wide text-muted">
              Stack
            </h2>
            <div className="mt-3">
              <Chips items={project.stack} />
            </div>
          </section>
        )}
        {links.length > 0 && (
          <section aria-labelledby="links-title">
            <h2 id="links-title" className="text-sm font-medium uppercase tracking-wide text-muted">
              Links
            </h2>
            <ul className="mt-3 flex flex-wrap gap-3">
              {links.map((link) => (
                <li key={link.url}>
                  <ExternalLink
                    href={link.url}
                    className="inline-flex h-9 items-center rounded-card border border-border px-4 text-sm transition-colors hover:border-fg"
                  >
                    {link.label} ↗
                  </ExternalLink>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  );
}
