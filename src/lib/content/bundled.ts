import { corrections, farmlinkDetails, previousHackathonValues, seedHackathons } from "./hackathons";
import { projectMedia } from "./project-media";
import { bundledProjects } from "./bundled-projects";
import type { Content, Hackathon } from "./schema";

/**
 * Adds the content that ships with the code (project screenshots and output
 * snippets, Smart India Hackathon decks, FarmLink details) to a draft, without
 * changing anything already there:
 *
 *   - an image is added only if its URL is not in the gallery yet
 *   - a snippet or hackathon is added only if its id is missing; a new
 *     hackathon goes in its place in the timeline
 *   - a few first-seed mistakes (FarmLink's Hack-MIT 2024, the achievement
 *     and the hackathon count) are corrected only while the old text is unchanged
 *   - FarmLink's context, description and stack, and the SIH 2024 achievement
 *     detail, are filled only where they are still empty
 *
 * Mutates the draft and returns one line per change. Running it twice adds nothing.
 */
export function addBundledContent(draft: Content): string[] {
  const changes: string[] = [];

  // New projects (the Power BI dashboards): added once, after their neighbour, if the id and slug are free.
  for (const { after, project } of bundledProjects) {
    if (draft.projects.length >= 50) break;
    if (draft.projects.some((p) => p.id === project.id || p.slug === project.slug)) continue;
    const index = draft.projects.findIndex((p) => p.id === after);
    draft.projects.splice(index === -1 ? draft.projects.length : index + 1, 0, structuredClone(project));
    changes.push(`Projects: added ${project.title}`);
  }

  for (const [id, media] of Object.entries(projectMedia)) {
    const project = draft.projects.find((p) => p.id === id);
    if (!project) continue;
    const urls = new Set(project.gallery.map((g) => g.url));
    const images = media.gallery.filter((g) => !urls.has(g.url)).slice(0, Math.max(0, 16 - project.gallery.length));
    project.gallery.push(...structuredClone(images));

    const ids = new Set(project.snippets.map((s) => s.id));
    const snippets = media.snippets.filter((s) => !ids.has(s.id)).slice(0, Math.max(0, 8 - project.snippets.length));
    project.snippets.push(...structuredClone(snippets));

    if (images.length + snippets.length > 0) {
      changes.push(`${project.title}: ${images.length} screenshot${images.length === 1 ? "" : "s"}, ${snippets.length} snippet${snippets.length === 1 ? "" : "s"}`);
    }
  }

  changes.push(...addBundledHackathons(draft));

  const farmlink = draft.projects.find((p) => p.id === "p-farmlink");
  if (farmlink) {
    const filled: string[] = [];
    if (!farmlink.context) {
      farmlink.context = farmlinkDetails.context;
      filled.push("context");
    }
    if (!farmlink.description) {
      farmlink.description = farmlinkDetails.description;
      filled.push("description");
    }
    if (farmlink.stack.length === 0) {
      farmlink.stack = [...farmlinkDetails.stack];
      filled.push("stack");
    }
    if (filled.length) changes.push(`FarmLink: filled the empty ${filled.join(", ")}`);
  }

  const sih2024 = draft.achievements.find((a) => a.id === "a-sih-2024");
  if (sih2024 && !sih2024.detail) {
    sih2024.detail = "FarmLink, direct market access for farmers";
    changes.push("Achievements: SIH 2024 detail");
  }

  if (farmlink && farmlink.summary === corrections.farmlinkSummary.from) {
    farmlink.summary = corrections.farmlinkSummary.to;
    changes.push("FarmLink: summary now says Hack MIT-WPU 2025, not Hack-MIT 2024");
  }

  const hackmit = draft.achievements.find((a) => a.id === corrections.hackmitAchievement.id);
  const { from, to } = corrections.hackmitAchievement;
  if (hackmit && hackmit.when === from.when && hackmit.title === from.title) {
    Object.assign(hackmit, to);
    changes.push(`Achievements: “${from.title}” is now “${to.title}”`);
  }

  const stat = draft.home.stats.find((s) => s.label === corrections.hackathonCount.label);
  if (stat && stat.value === corrections.hackathonCount.from) {
    stat.value = corrections.hackathonCount.to;
    changes.push(`Home stats: Hackathons ${corrections.hackathonCount.from} → ${corrections.hackathonCount.to}`);
  }

  const projectStat = draft.home.stats.find((s) => s.label === corrections.projectCount.label);
  const hasPowerBi = bundledProjects.every(({ project }) => draft.projects.some((p) => p.id === project.id));
  if (projectStat && hasPowerBi && projectStat.value === corrections.projectCount.from) {
    projectStat.value = corrections.projectCount.to;
    changes.push(`Home stats: Projects built ${corrections.projectCount.from} → ${corrections.projectCount.to}`);
  }

  for (const phrase of corrections.removedPhrases) {
    if (draft.home.phrases.includes(phrase)) {
      draft.home.phrases = draft.home.phrases.filter((p) => p !== phrase);
      changes.push(`Home: removed hero phrase "${phrase}"`);
    }
  }

  return changes;
}

/**
 * Adds missing hackathons in their place in the timeline (before the first
 * bundled entry that comes after them), and missing slides and photos to
 * bundled entries that are already there.
 */
function addBundledHackathons(draft: Content): string[] {
  const changes: string[] = [];
  const order = new Map(seedHackathons.map((h, i) => [h.id, i]));
  let inserted = false;

  seedHackathons.forEach((seed, seedIndex) => {
    const existing = draft.hackathons.find((h) => h.id === seed.id);
    if (existing) {
      const updated = updateHackathonText(existing, seed);
      if (updated.length) changes.push(`${seed.name}: ${updated.join(", ")}`);
      const added = (["slides", "photos"] as const).map((field) => {
        const urls = new Set(existing[field].map((g) => g.url));
        const images = seed[field].filter((g) => !urls.has(g.url)).slice(0, Math.max(0, 20 - existing[field].length));
        existing[field].push(...structuredClone(images));
        return images.length;
      });
      if (added[0] + added[1] > 0) {
        changes.push(`${existing.name}: ${[added[0] && `${added[0]} slides`, added[1] && `${added[1]} photo${added[1] === 1 ? "" : "s"}`].filter(Boolean).join(", ")}`);
      }
      return;
    }
    if (draft.hackathons.length >= 20) return;
    const before = draft.hackathons.findIndex((h) => (order.get(h.id) ?? -1) > seedIndex);
    draft.hackathons.splice(before === -1 ? draft.hackathons.length : before, 0, structuredClone(seed));
    const media = [seed.slides.length && `${seed.slides.length} slides`, seed.photos.length && `${seed.photos.length} photo${seed.photos.length === 1 ? "" : "s"}`].filter(Boolean);
    changes.push(`Hackathons: ${seed.name}${media.length ? ` with ${media.join(" and ")}` : " (name and year only, for now)"}`);
    inserted = true;
  });

  // The first bundled version listed SIH 2025 before SIH 2024. If every entry
  // is a bundled one, put them all in timeline order while adding the new ones.
  if (inserted && draft.hackathons.every((h) => order.has(h.id))) {
    draft.hackathons.sort((a, b) => order.get(a.id)! - order.get(b.id)!);
  }

  return changes;
}

/** True when the draft is missing any bundled content (for the admin dashboard prompt). */
export function hasMissingBundledContent(draft: Content): boolean {
  return addBundledContent(structuredClone(draft)).length > 0;
}

/** Updates fields that still hold a value an earlier version shipped (see previousHackathonValues). */
function updateHackathonText(existing: Hackathon, seed: Hackathon): string[] {
  const updated: string[] = [];
  for (const [field, old] of Object.entries(previousHackathonValues[seed.id] ?? {}) as [keyof Hackathon, string][]) {
    if (existing[field] === old && seed[field] !== old) {
      (existing as Record<string, unknown>)[field] = seed[field];
      updated.push(field === "deckUrl" ? "deck" : field === "problemTitle" ? "problem" : field);
    }
  }
  return updated;
}
