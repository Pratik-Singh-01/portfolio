import { z } from "zod";
import { accentProblem } from "../color";

// ---------------------------------------------------------------------------
// Shared field rules. Everything is plain text: React escapes it on render and
// no admin-entered HTML is ever injected into the page.
// ---------------------------------------------------------------------------

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

const text = (max: number) => z.string().trim().max(max, `Must be at most ${max} characters`);
const requiredText = (max: number) => text(max).min(1, "Required");

/** Empty string (not filled in yet, hidden on the site) or an http(s) URL. */
const optionalUrl = z
  .string()
  .trim()
  .max(500, "URL is too long")
  .refine((v) => v === "" || isHttpUrl(v), "Must start with http:// or https://");

export const idSchema = z
  .string()
  .regex(/^[a-z0-9-]{1,40}$/, "Invalid id");

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const slugSchema = z
  .string()
  .trim()
  .max(80, "Slug must be at most 80 characters")
  .regex(SLUG_PATTERN, "Slug may only contain lowercase letters, numbers and single dashes");

export const linkSchema = z.object({
  label: requiredText(40),
  url: optionalUrl,
});

/** Hero buttons may point at a section (#projects), a page (/projects/x), mailto: or an http(s) URL. */
const hrefSchema = z
  .string()
  .trim()
  .min(1, "Required")
  .max(300)
  .refine(
    (v) =>
      /^#[A-Za-z0-9_-]+$/.test(v) ||
      /^\/[A-Za-z0-9/_-]*$/.test(v) ||
      /^mailto:[^\s<>"]+$/.test(v) ||
      isHttpUrl(v),
    "Use #section, /path, mailto: or an http(s) URL",
  );

// ---------------------------------------------------------------------------
// Content sections
// ---------------------------------------------------------------------------

export const profileSchema = z.object({
  name: requiredText(80),
  tagline: text(200),
  about: text(1500),
  location: text(80),
  education: text(200),
  email: z.union([z.literal(""), z.email("Must be a valid email address").max(200)]),
  links: z.array(linkSchema).max(10, "At most 10 links"),
});

export const PROJECT_STATUSES = ["", "live", "in-progress", "private"] as const;
export const PROJECT_STATUS_LABELS: Record<(typeof PROJECT_STATUSES)[number], string> = {
  "": "Not set",
  live: "Live",
  "in-progress": "In progress",
  private: "Private",
};

/**
 * Images may live on this site: /shots/... are files shipped in public/shots,
 * /media/... are images uploaded from the admin area and stored in the database.
 */
export const LOCAL_IMAGE_PATTERN = /^\/(shots|media)\/[A-Za-z0-9][A-Za-z0-9._/-]*$/;

export function isImageUrl(value: string): boolean {
  return (LOCAL_IMAGE_PATTERN.test(value) && !value.includes("..")) || isHttpUrl(value);
}

export const galleryImageSchema = z.object({
  url: z
    .string()
    .trim()
    .max(500)
    .refine(isImageUrl, "Image URL must start with http:// or https://, or be an uploaded /media/… or /shots/… path"),
  caption: text(150),
});

export const SNIPPET_KINDS = ["sql", "terminal", "json", "code", "text"] as const;
export type SnippetKind = (typeof SNIPPET_KINDS)[number];
export const SNIPPET_KIND_LABELS: Record<SnippetKind, string> = {
  sql: "Database query",
  terminal: "Terminal output",
  json: "API response (JSON)",
  code: "Code",
  text: "Plain output",
};

/** A block of real output shown on the case study: a DB query result, test run, API response… */
export const snippetSchema = z.object({
  id: idSchema,
  title: requiredText(100),
  kind: z.enum(SNIPPET_KINDS).default("text"),
  caption: text(300).default(""),
  // Leading spaces are kept: they align table columns in query output.
  content: z
    .string()
    .transform((v) => v.replace(/\r\n/g, "\n").replace(/\s+$/, ""))
    .refine((v) => v.trim().length > 0, "Required")
    .refine((v) => v.length <= 8000, "Must be at most 8000 characters"),
});

export const projectSchema = z.object({
  id: idSchema,
  slug: slugSchema,
  title: requiredText(100),
  context: text(120).default(""),
  summary: text(300),
  description: text(4000),
  role: text(500).default(""),
  note: text(500).default(""),
  stack: z.array(requiredText(40)).max(30, "At most 30 stack items"),
  repoUrl: optionalUrl.default(""),
  repoPublic: z.boolean().default(true),
  links: z.array(linkSchema).max(6, "At most 6 links").default([]),
  tags: z.array(requiredText(30)).max(8, "At most 8 tags").default([]),
  problem: text(2000).default(""),
  challenges: text(3000).default(""),
  gallery: z.array(galleryImageSchema).max(16, "At most 16 images").default([]),
  snippets: z.array(snippetSchema).max(8, "At most 8 output snippets").default([]),
  status: z.enum(PROJECT_STATUSES).default(""),
  featured: z.boolean().default(false),
  visible: z.boolean().default(true),
});

/** A downloadable file shipped in public/decks, or any http(s) URL. Empty = hidden. */
const deckUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || isHttpUrl(v) || (/^\/decks\/[A-Za-z0-9][A-Za-z0-9._-]*$/.test(v) && !v.includes("..")), "Use https://…, a /decks/… file, or leave empty");

/** A hackathon entry, with its pitch deck slides and its photos and certificates. */
export const hackathonSchema = z.object({
  id: idSchema,
  name: requiredText(120),
  year: text(20).default(""),
  result: text(80).default(""),
  problemId: text(40).default(""),
  problemTitle: text(200).default(""),
  theme: text(120).default(""),
  team: text(120).default(""),
  summary: text(1500).default(""),
  /** Slug of the project that came out of it; links both ways. Empty = none. */
  projectSlug: z.union([z.literal(""), slugSchema]).default(""),
  deckUrl: deckUrl.default(""),
  slides: z.array(galleryImageSchema).max(20, "At most 20 slides").default([]),
  /** Photos, certificates and trophies, shown apart from the deck slides. */
  photos: z.array(galleryImageSchema).max(20, "At most 20 photos").default([]),
  visible: z.boolean().default(true),
});

export const skillGroupSchema = z.object({
  id: idSchema,
  name: requiredText(60),
  items: z.array(requiredText(40)).max(40),
  hiddenItems: z.array(requiredText(40)).max(40).default([]),
  visible: z.boolean().default(true),
});

export const achievementSchema = z.object({
  id: idSchema,
  when: text(40),
  title: requiredText(200),
  detail: text(500),
  more: text(1500).default(""),
  visible: z.boolean().default(true),
});

/** Used for clubs/leadership and for entrepreneurship ventures. */
export const roleEntrySchema = z.object({
  id: idSchema,
  role: requiredText(120),
  org: text(120),
  period: text(40),
  detail: text(1000),
  more: text(1500).default(""),
  imageUrl: optionalUrl.default(""),
  visible: z.boolean().default(true),
});

/** Used for sports and for hobbies/passions. */
export const simpleItemSchema = z.object({
  id: idSchema,
  title: requiredText(80),
  detail: text(200),
  story: text(600).default(""),
  imageUrl: optionalUrl.default(""),
  visible: z.boolean().default(true),
});

export const SECTION_KEYS = [
  "hero",
  "stats",
  "projects",
  "hackathons",
  "skills",
  "achievements",
  "clubs",
  "beyond",
  "contact",
] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];

export const SECTION_LABELS: Record<SectionKey, string> = {
  hero: "Hero",
  stats: "Stats strip",
  projects: "Projects",
  hackathons: "Hackathons",
  skills: "Skills",
  achievements: "Journey (achievements)",
  clubs: "Clubs and leadership",
  beyond: "Beyond code",
  contact: "Contact",
};

/** Older documents may miss newer section keys: add them (switched on) and drop unknown ones. */
function normaliseSections(input: unknown): unknown {
  if (!Array.isArray(input)) return input;
  const known = input.filter(
    (s): s is { key: SectionKey } => !!s && typeof s === "object" && SECTION_KEYS.includes((s as { key: SectionKey }).key),
  );
  const present = new Set(known.map((s) => s.key));
  const missing = SECTION_KEYS.filter((k) => !present.has(k)).map((key) => ({ key, enabled: true }));
  if (missing.length === 0) return known;
  // Insert a missing key right after the key that precedes it in the default order.
  const result = [...known] as { key: SectionKey; enabled: boolean }[];
  for (const m of missing) {
    const before = SECTION_KEYS[SECTION_KEYS.indexOf(m.key) - 1];
    const at = result.findIndex((s) => s.key === before);
    result.splice(at + 1, 0, m);
  }
  return result;
}

export const statSchema = z.object({
  label: requiredText(60),
  value: z.number().int("Must be a whole number").min(0).max(1_000_000),
  suffix: text(4).default(""),
});

export const homeSchema = z.object({
  sections: z.preprocess(
    normaliseSections,
    z
      .array(z.object({ key: z.enum(SECTION_KEYS), enabled: z.boolean() }))
      .refine(
        (list) =>
          list.length === SECTION_KEYS.length &&
          SECTION_KEYS.every((k) => list.filter((s) => s.key === k).length === 1),
        "Every section must appear exactly once",
      ),
  ),
  currently: text(200),
  heroButtons: z
    .array(z.object({ label: requiredText(30), href: hrefSchema }))
    .max(3, "At most 3 hero buttons"),
  phrases: z.array(requiredText(60)).max(8, "At most 8 phrases").default([]),
  stats: z.array(statSchema).max(4, "At most 4 stats").default([]),
});

export const featuresSchema = z.object({
  animations: z.boolean().default(true),
  cursorGlow: z.boolean().default(true),
  shortcuts: z.boolean().default(true),
  easterEgg: z.boolean().default(true),
});
const DEFAULT_FEATURES = { animations: true, cursorGlow: true, shortcuts: true, easterEgg: true };

export const FONT_PRESETS = ["inter-fraunces", "inter-space-grotesk", "system"] as const;
export const FONT_PRESET_LABELS: Record<(typeof FONT_PRESETS)[number], string> = {
  "inter-fraunces": "Inter + Fraunces (serif headings)",
  "inter-space-grotesk": "Inter + Space Grotesk (geometric headings)",
  system: "System fonts (no web fonts)",
};
export const RADIUS_OPTIONS = ["none", "small", "large"] as const;

export const appearanceSchema = z.object({
  accent: z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      const problem = accentProblem(value);
      if (problem) ctx.addIssue({ code: "custom", message: problem });
    }),
  defaultTheme: z.enum(["light", "dark"]),
  font: z.enum(FONT_PRESETS),
  radius: z.enum(RADIUS_OPTIONS),
});

export const contentSchema = z
  .object({
    version: z.literal(1),
    profile: profileSchema,
    projects: z.array(projectSchema).max(50, "At most 50 projects"),
    hackathons: z.array(hackathonSchema).max(20, "At most 20 hackathons").default([]),
    skills: z.array(skillGroupSchema).max(20, "At most 20 skill groups"),
    achievements: z.array(achievementSchema).max(50),
    clubs: z.array(roleEntrySchema).max(30),
    ventures: z.array(roleEntrySchema).max(20),
    sports: z.array(simpleItemSchema).max(30),
    hobbies: z.array(simpleItemSchema).max(30),
    home: homeSchema,
    appearance: appearanceSchema,
    features: featuresSchema.default(DEFAULT_FEATURES),
  })
  .superRefine((content, ctx) => {
    const seenSlugs = new Set<string>();
    content.projects.forEach((project, index) => {
      if (seenSlugs.has(project.slug)) {
        ctx.addIssue({
          code: "custom",
          path: ["projects", index, "slug"],
          message: `The slug "${project.slug}" is already used by another project`,
        });
      }
      seenSlugs.add(project.slug);

      const snippetIds = new Set<string>();
      project.snippets.forEach((snippet, s) => {
        if (snippetIds.has(snippet.id)) {
          ctx.addIssue({ code: "custom", path: ["projects", index, "snippets", s, "id"], message: "Duplicate snippet id" });
        }
        snippetIds.add(snippet.id);
      });
    });

    const collections = ["projects", "hackathons", "skills", "achievements", "clubs", "ventures", "sports", "hobbies"] as const;
    for (const key of collections) {
      const ids = new Set<string>();
      (content[key] as { id: string }[]).forEach((item, index) => {
        if (ids.has(item.id)) {
          ctx.addIssue({ code: "custom", path: [key, index, "id"], message: "Duplicate id" });
        }
        ids.add(item.id);
      });
    }
  });

export type Content = z.infer<typeof contentSchema>;
export type Profile = z.infer<typeof profileSchema>;
export type Project = z.infer<typeof projectSchema>;
export type SkillGroup = z.infer<typeof skillGroupSchema>;
export type Achievement = z.infer<typeof achievementSchema>;
export type RoleEntry = z.infer<typeof roleEntrySchema>;
export type SimpleItem = z.infer<typeof simpleItemSchema>;
export type Appearance = z.infer<typeof appearanceSchema>;
export type Link = z.infer<typeof linkSchema>;
export type Features = z.infer<typeof featuresSchema>;
export type Stat = z.infer<typeof statSchema>;
export type Snippet = z.infer<typeof snippetSchema>;
export type Hackathon = z.infer<typeof hackathonSchema>;

/** URL segment of a hackathon's page: its id without the "h-" prefix (ids are unique). */
export const hackathonSlug = (h: Pick<Hackathon, "id">) => h.id.replace(/^h-/, "");

/** An entry with only a name and year is a line on the home page, not a page of its own. */
export const hackathonHasPage = (h: Hackathon) =>
  Boolean(h.summary || h.deckUrl || h.photos.length || h.slides.length || h.problemTitle || h.team || h.theme);
export type GalleryImage = z.infer<typeof galleryImageSchema>;

export type ValidationResult =
  | { ok: true; content: Content }
  | { ok: false; errors: string[] };

const FIELD_NAMES: Record<string, string> = {
  ventures: "entrepreneurship",
  hobbies: "hobbies",
  heroButtons: "hero buttons",
  repoUrl: "repository URL",
};

function describePath(path: PropertyKey[], content: unknown): string {
  const parts: string[] = [];
  let node: unknown = content;
  for (const key of path) {
    if (typeof key === "number") {
      const item = (node as unknown[] | undefined)?.[key] as Record<string, unknown> | undefined;
      const name = item && (item.title ?? item.name ?? item.role ?? item.label);
      parts.push(typeof name === "string" && name ? `"${name}"` : `#${key + 1}`);
    } else {
      parts.push(FIELD_NAMES[String(key)] ?? String(key));
    }
    node = (node as Record<PropertyKey, unknown> | undefined)?.[key];
  }
  return parts.join(" › ");
}

/** Validate a full content document and return readable error messages. */
export function validateContent(input: unknown): ValidationResult {
  const result = contentSchema.safeParse(input);
  if (result.success) return { ok: true, content: result.data };
  const errors = result.error.issues.map((issue) => {
    const where = describePath(issue.path, input);
    return where ? `${where}: ${issue.message}` : issue.message;
  });
  return { ok: false, errors: [...new Set(errors)] };
}

/** Lower-case, dash-separated slug for a title. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}
