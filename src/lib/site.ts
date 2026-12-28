import type { Content, Link, Project, SectionKey } from "./content/schema";

/** Absolute URL of the site, for canonical links, Open Graph and the sitemap. */
export function siteUrl(): string {
  const configured = process.env.SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

/** Links a visitor may see for a project: public repo plus any filled-in links. */
export function projectLinks(project: Project): Link[] {
  const links: Link[] = [];
  if (project.repoUrl && project.repoPublic) links.push({ label: "Source code", url: project.repoUrl });
  for (const link of project.links) if (link.url) links.push(link);
  return links;
}

export type PublicView = ReturnType<typeof publicView>;

/** Everything the public site shows: hidden items and empty placeholders are removed here. */
export function publicView(content: Content) {
  const projects = content.projects.filter((p) => p.visible);
  const hackathons = content.hackathons.filter((h) => h.visible);
  const skills = content.skills.filter((g) => g.visible && g.items.length > 0);
  const achievements = content.achievements.filter((a) => a.visible);
  const clubs = content.clubs.filter((c) => c.visible);
  const ventures = content.ventures.filter((v) => v.visible);
  const sports = content.sports.filter((s) => s.visible);
  const hobbies = content.hobbies.filter((h) => h.visible);
  const profile = { ...content.profile, links: content.profile.links.filter((l) => l.url) };

  const hasContent: Record<SectionKey, boolean> = {
    hero: true,
    stats: content.home.stats.length > 0,
    projects: projects.length > 0,
    hackathons: hackathons.length > 0,
    skills: skills.length > 0,
    achievements: achievements.length > 0,
    clubs: clubs.length > 0,
    beyond: sports.length + hobbies.length + ventures.length > 0,
    contact: Boolean(profile.email) || profile.links.length > 0,
  };

  return {
    profile,
    projects,
    featured: projects.filter((p) => p.featured),
    otherProjects: projects.filter((p) => !p.featured),
    hackathons,
    skills,
    achievements,
    clubs,
    ventures,
    sports,
    hobbies,
    currently: content.home.currently,
    heroButtons: content.home.heroButtons,
    phrases: content.home.phrases,
    stats: content.home.stats,
    features: content.features,
    sections: content.home.sections.filter((s) => s.enabled && hasContent[s.key]).map((s) => s.key),
    appearance: content.appearance,
  };
}

/** Distinct project tags, in first-seen order. */
export function projectTags(projects: Project[]): string[] {
  const seen: string[] = [];
  for (const p of projects) for (const t of p.tags) if (!seen.includes(t)) seen.push(t);
  return seen;
}
