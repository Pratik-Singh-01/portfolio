"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, LazyMotion, m } from "motion/react";
import { ProjectCard, type CardProject } from "./interactive";
import { useAnimationsOn } from "./motion";

// Motion's layout-animation features load lazily, only on this page.
const loadFeatures = () => import("motion/react").then((mod) => mod.domMax);

// ---------------------------------------------------------------------------
// /projects: filter chips + search with animated reordering
// ---------------------------------------------------------------------------

export function ProjectExplorer({ projects, tags, basePath }: { projects: CardProject[]; tags: string[]; basePath: string }) {
  const [tag, setTag] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const on = useAnimationsOn();

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("search")) searchRef.current?.focus();
  }, []);

  const q = query.trim().toLowerCase();
  const shown = projects.filter(
    (p) =>
      (!tag || p.tags.includes(tag)) &&
      (!q || [p.title, p.summary, p.context, ...p.stack, ...p.tags].some((field) => field.toLowerCase().includes(q))),
  );

  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div role="group" aria-label="Filter by tag" className="flex flex-wrap gap-2">
          {[null, ...tags].map((t) => {
            const count = t ? projects.filter((p) => p.tags.includes(t)).length : projects.length;
            const pressed = tag === t;
            return (
              <button
                key={t ?? "all"}
                type="button"
                aria-pressed={pressed}
                onClick={() => setTag(t)}
                className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                  pressed ? "border-accent bg-accent text-on-accent" : "border-border hover:border-accent-line hover:bg-accent-softer"
                }`}
              >
                {t ?? "All"} <span className={pressed ? "opacity-80" : "text-muted"}>{count}</span>
              </button>
            );
          })}
        </div>
        <div className="relative md:w-64">
          <label htmlFor="project-search" className="sr-only">
            Search projects
          </label>
          <input
            ref={searchRef}
            id="project-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects  ( / )"
            className="h-10 w-full rounded-card border border-border bg-bg px-3 text-sm placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </div>
      </div>
      <p aria-live="polite" className="mt-4 text-sm text-muted">
        Showing {shown.length} of {projects.length} projects
      </p>
      <LazyMotion features={loadFeatures} strict>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((project) => (
            <m.li
              key={project.id}
              layout={on ? "position" : false}
              initial={on ? { opacity: 0, scale: 0.97 } : false}
              animate={{ opacity: 1, scale: 1 }}
              exit={on ? { opacity: 0, scale: 0.97 } : { opacity: 0 }}
              transition={{ duration: on ? 0.25 : 0, ease: "easeOut" }}
            >
              <ProjectCard project={project} href={`${basePath}/projects/${project.slug}`} />
            </m.li>
          ))}
        </AnimatePresence>
      </ul>
      </LazyMotion>
      {shown.length === 0 && (
        <p className="mt-6 rounded-card border border-dashed border-border p-6 text-center text-sm text-muted">
          No projects match. <button type="button" className="text-accent underline underline-offset-4" onClick={() => { setTag(null); setQuery(""); }}>Clear filters</button>
        </p>
      )}
    </div>
  );
}

