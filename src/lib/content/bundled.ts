import { farmlinkDetails, seedHackathons } from "./hackathons";
import { projectMedia } from "./project-media";
import type { Content } from "./schema";

/**
 * Adds the content that ships with the code (project screenshots and output
 * snippets, Smart India Hackathon decks, FarmLink details) to a draft, without
 * changing anything already there:
 *
 *   - an image is added only if its URL is not in the gallery yet
 *   - a snippet or hackathon is added only if its id is missing
 *   - FarmLink's context, description and stack, and the SIH 2024 achievement
 *     detail, are filled only where they are still empty
 *
 * Mutates the draft and returns one line per change. Running it twice adds nothing.
 */
export function addBundledContent(draft: Content): string[] {
  const changes: string[] = [];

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

  const known = new Set(draft.hackathons.map((h) => h.id));
  for (const h of seedHackathons) {
    if (known.has(h.id) || draft.hackathons.length >= 20) continue;
    draft.hackathons.push(structuredClone(h));
    changes.push(`Hackathons: ${h.name} with ${h.slides.length} slides`);
  }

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

  // Older documents get the hackathons section switched on by the schema; nothing to do here.
  return changes;
}

/** True when the draft is missing any bundled content (for the admin dashboard prompt). */
export function hasMissingBundledContent(draft: Content): boolean {
  return addBundledContent(structuredClone(draft)).length > 0;
}
