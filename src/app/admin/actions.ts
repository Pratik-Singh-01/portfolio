"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import type { ActionResult } from "@/lib/action-result";
import { getAuthConfig } from "@/lib/auth/config";
import { checkCredentials } from "@/lib/auth/password";
import { loginRateLimiter } from "@/lib/auth/rate-limit";
import { CsrfError, getClientIp, requireAdminMutation, type AdminContext } from "@/lib/auth/server";
import {
  ADMIN_HINT_COOKIE,
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
  passwordFingerprint,
  verifyLoginToken,
} from "@/lib/auth/session";
import { bool, buttonLines, galleryLines, linkLines, lines, list, move, multiline, newId, statLines, str } from "@/lib/content/form";
import { addBundledContent } from "@/lib/content/bundled";
import { LISTS, isListKey } from "@/lib/content/lists";
import {
  PROJECT_STATUSES,
  SECTION_KEYS,
  SNIPPET_KINDS,
  slugify,
  validateContent,
  type Content,
  type Hackathon,
  type Project,
  type SectionKey,
  type Snippet,
} from "@/lib/content/schema";
import { PUBLISHED_TAG, discardDraft, getDraftContent, getEditorState, publishDraft, saveDraft } from "@/lib/content/store";
import { MAX_FILES_PER_UPLOAD, checkUpload, deleteUnusedMedia, referencedMediaIds, saveMedia } from "@/lib/media";

const SAVED = "Saved to your draft. Use Publish to make it live.";

// ---------------------------------------------------------------------------
// Guards
// ---------------------------------------------------------------------------

/** Session + CSRF check for every admin mutation. Redirects to login without a session. */
async function guarded(formData: FormData, run: (ctx: AdminContext) => Promise<ActionResult>): Promise<ActionResult> {
  let ctx: AdminContext;
  try {
    ctx = await requireAdminMutation(formData);
  } catch (error) {
    if (error instanceof CsrfError) return { ok: false, message: error.message };
    throw error; // redirect to the login page
  }
  return run(ctx);
}

/**
 * Loads the draft, applies a change, validates the whole document on the server
 * and saves it. The mutator may return an error message to abort.
 */
async function mutateDraft(
  formData: FormData,
  mutate: (draft: Content) => string | void,
  successMessage = SAVED,
): Promise<ActionResult> {
  return guarded(formData, () => applyToDraft(mutate, successMessage));
}

/** The unguarded part of mutateDraft, for actions that run their own checks first. */
async function applyToDraft(mutate: (draft: Content) => string | void, successMessage = SAVED): Promise<ActionResult> {
  const draft = structuredClone(await getDraftContent());
  const problem = mutate(draft);
  if (problem) return { ok: false, message: problem };
  const result = validateContent(draft);
  if (!result.ok) return { ok: false, message: "Not saved. Please fix the following:", errors: result.errors };
  await saveDraft(result.content);
  revalidatePath("/admin", "layout");
  return { ok: true, message: successMessage };
}

type RowIntent = "up" | "down" | "delete" | "visible" | "featured";

function rowIntent(formData: FormData): RowIntent | null {
  const intent = str(formData, "intent");
  return ["up", "down", "delete", "visible", "featured"].includes(intent) ? (intent as RowIntent) : null;
}

/** Shared up / down / delete / show-hide handling for ordered lists. */
function applyRowIntent<T extends { id: string; visible: boolean }>(items: T[], formData: FormData, noun: string): string | void {
  const id = str(formData, "id");
  const intent = rowIntent(formData);
  const index = items.findIndex((item) => item.id === id);
  if (index === -1 || !intent) return `That ${noun} no longer exists. Reload the page.`;
  if (intent === "up" || intent === "down") {
    move(items, id, intent);
  } else if (intent === "delete") {
    items.splice(index, 1);
  } else if (intent === "visible") {
    items[index].visible = !items[index].visible;
  }
}

function rowMessage(formData: FormData): string {
  const intent = rowIntent(formData);
  if (intent === "delete") return "Deleted from your draft.";
  if (intent === "up" || intent === "down") return "Order updated in your draft.";
  return SAVED;
}

// ---------------------------------------------------------------------------
// Login / logout
// ---------------------------------------------------------------------------

const GENERIC_LOGIN_ERROR = "Invalid email or password.";

export async function loginAction(formData: FormData): Promise<ActionResult> {
  const config = getAuthConfig();
  if (!config) {
    return {
      ok: false,
      message: "Admin login is not configured yet. Set ADMIN_EMAIL, ADMIN_PASSWORD_HASH and SESSION_SECRET (see the README).",
    };
  }
  if (!(await verifyLoginToken(config.sessionSecret, formData.get("token")))) {
    return { ok: false, message: "This form has expired. Reload the page and try again." };
  }

  const ip = await getClientIp();
  if (!loginRateLimiter.hit(ip).allowed) {
    return { ok: false, message: "Too many login attempts. Please wait 15 minutes and try again." };
  }

  const password = formData.get("password");
  const valid = await checkCredentials(
    { email: str(formData, "email"), password: typeof password === "string" ? password : "" },
    config,
  );
  if (!valid) return { ok: false, message: GENERIC_LOGIN_ERROR };

  loginRateLimiter.reset(ip);
  const pv = await passwordFingerprint(config.sessionSecret, config.passwordHash);
  const { token } = await createSessionToken(config.sessionSecret, pv);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  // UI hint only (not a credential): lets the public pages show an "Edit" pill.
  (await cookies()).set(ADMIN_HINT_COOKIE, "1", {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  redirect("/admin");
}

export async function logoutAction(formData: FormData): Promise<ActionResult> {
  const result = await guarded(formData, async () => ({ ok: true, message: "Signed out." }));
  if (!result.ok) return result;
  (await cookies()).delete(SESSION_COOKIE);
  (await cookies()).delete(ADMIN_HINT_COOKIE);
  redirect("/admin/login");
}

// ---------------------------------------------------------------------------
// Publish workflow
// ---------------------------------------------------------------------------

export async function publishAction(formData: FormData): Promise<ActionResult> {
  return guarded(formData, async () => {
    try {
      await publishDraft();
    } catch (error) {
      return { ok: false, message: error instanceof Error ? error.message : "Publishing failed." };
    }
    updateTag(PUBLISHED_TAG);
    revalidatePath("/", "layout");
    return { ok: true, message: "Published. The public site now shows your latest changes." };
  });
}

export async function discardDraftAction(formData: FormData): Promise<ActionResult> {
  return guarded(formData, async () => {
    await discardDraft();
    revalidatePath("/admin", "layout");
    return { ok: true, message: "Draft changes discarded. The draft now matches the live site." };
  });
}

// ---------------------------------------------------------------------------
// Profile
// ---------------------------------------------------------------------------

export async function saveProfileAction(formData: FormData): Promise<ActionResult> {
  return mutateDraft(formData, (draft) => {
    draft.profile = {
      name: str(formData, "name"),
      tagline: str(formData, "tagline"),
      about: multiline(formData, "about"),
      location: str(formData, "location"),
      education: str(formData, "education"),
      email: str(formData, "email"),
      links: linkLines(formData, "links"),
    };
  });
}

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------

export async function saveProjectAction(formData: FormData): Promise<ActionResult> {
  const existingId = str(formData, "id");
  const id = existingId || newId("p");
  const result = await mutateDraft(formData, (draft) => {
    const status = str(formData, "status");
    const title = str(formData, "title");
    const existing = draft.projects.find((p) => p.id === existingId);
    const project: Project = {
      id,
      slug: str(formData, "slug") || slugify(title),
      title,
      context: str(formData, "context"),
      summary: str(formData, "summary"),
      description: multiline(formData, "description"),
      role: multiline(formData, "role"),
      note: multiline(formData, "note"),
      stack: list(formData, "stack"),
      repoUrl: str(formData, "repoUrl"),
      repoPublic: bool(formData, "repoPublic"),
      links: linkLines(formData, "links"),
      tags: list(formData, "tags"),
      problem: multiline(formData, "problem"),
      challenges: multiline(formData, "challenges"),
      gallery: galleryLines(formData, "gallery"),
      // Snippets have their own forms on the project page.
      snippets: existing?.snippets ?? [],
      status: (PROJECT_STATUSES as readonly string[]).includes(status) ? (status as Project["status"]) : "",
      featured: bool(formData, "featured"),
      visible: bool(formData, "visible"),
    };
    if (existingId) {
      const index = draft.projects.findIndex((p) => p.id === existingId);
      if (index === -1) return "This project no longer exists. Reload the page.";
      draft.projects[index] = project;
    } else {
      draft.projects.push(project);
    }
  });
  if (result.ok && !existingId) redirect(`/admin/projects/${id}?created=1`);
  return result;
}

export async function projectRowAction(formData: FormData): Promise<ActionResult> {
  return mutateDraft(
    formData,
    (draft) => {
      if (rowIntent(formData) === "featured") {
        const project = draft.projects.find((p) => p.id === str(formData, "id"));
        if (!project) return "That project no longer exists. Reload the page.";
        project.featured = !project.featured;
        return;
      }
      return applyRowIntent(draft.projects, formData, "project");
    },
    rowMessage(formData),
  );
}

// ---------------------------------------------------------------------------
// Project screenshots (uploads) and output snippets
// ---------------------------------------------------------------------------

/** Checks and stores uploaded images; returns their URLs, or an error result. */
async function storeUploads(formData: FormData, room: number, limit: number): Promise<string[] | ActionResult> {
  const files = formData.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) return { ok: false, message: "Choose one or more images first." };
  if (files.length > MAX_FILES_PER_UPLOAD) return { ok: false, message: `Upload at most ${MAX_FILES_PER_UPLOAD} images at a time.` };
  if (files.length > room) return { ok: false, message: `There is room for ${room} more image${room === 1 ? "" : "s"} (${limit} at most): remove some first.` };
  // Check every file before storing any of them.
  const checks = await Promise.all(files.map(checkUpload));
  const problems = checks.flatMap((c) => (c.ok ? [] : [c.message]));
  if (problems.length > 0) return { ok: false, message: "Nothing was uploaded:", errors: problems };
  const urls: string[] = [];
  for (const [i, check] of checks.entries()) {
    if (check.ok) urls.push(await saveMedia(check, files[i].name));
  }
  return urls;
}

const addedMessage = (n: number, where: string) => `${n === 1 ? "Image" : `${n} images`} added to the ${where} in your draft. Edit captions and order in the box above.`;

export async function uploadProjectImagesAction(formData: FormData): Promise<ActionResult> {
  return guarded(formData, async () => {
    const id = str(formData, "targetId");
    const caption = str(formData, "caption").slice(0, 150);
    const project = (await getDraftContent()).projects.find((p) => p.id === id);
    if (!project) return { ok: false, message: "This project no longer exists. Reload the page." };
    const urls = await storeUploads(formData, 16 - project.gallery.length, 16);
    if (!Array.isArray(urls)) return urls;
    return applyToDraft((draft) => {
      const target = draft.projects.find((p) => p.id === id);
      if (!target) return "This project no longer exists. Reload the page.";
      target.gallery.push(...urls.map((url) => ({ url, caption })));
    }, addedMessage(urls.length, "gallery"));
  });
}

async function uploadHackathonImages(formData: FormData, field: "slides" | "photos"): Promise<ActionResult> {
  return guarded(formData, async () => {
    const id = str(formData, "targetId");
    const caption = str(formData, "caption").slice(0, 150);
    const hackathon = (await getDraftContent()).hackathons.find((h) => h.id === id);
    if (!hackathon) return { ok: false, message: "This hackathon no longer exists. Reload the page." };
    const urls = await storeUploads(formData, 20 - hackathon[field].length, 20);
    if (!Array.isArray(urls)) return urls;
    return applyToDraft((draft) => {
      const target = draft.hackathons.find((h) => h.id === id);
      if (!target) return "This hackathon no longer exists. Reload the page.";
      target[field].push(...urls.map((url) => ({ url, caption })));
    }, addedMessage(urls.length, field));
  });
}

export async function uploadHackathonSlidesAction(formData: FormData): Promise<ActionResult> {
  return uploadHackathonImages(formData, "slides");
}

export async function uploadHackathonPhotosAction(formData: FormData): Promise<ActionResult> {
  return uploadHackathonImages(formData, "photos");
}

export async function saveHackathonAction(formData: FormData): Promise<ActionResult> {
  const existingId = str(formData, "id");
  return mutateDraft(
    formData,
    (draft) => {
      const existing = draft.hackathons.find((h) => h.id === existingId);
      const hackathon: Hackathon = {
        id: existingId || newId("h"),
        name: str(formData, "name"),
        year: str(formData, "year"),
        result: str(formData, "result"),
        problemId: str(formData, "problemId"),
        problemTitle: str(formData, "problemTitle"),
        theme: str(formData, "theme"),
        team: str(formData, "team"),
        summary: multiline(formData, "summary"),
        projectSlug: str(formData, "projectSlug"),
        deckUrl: str(formData, "deckUrl"),
        slides: existingId ? galleryLines(formData, "slides") : [],
        photos: existingId ? galleryLines(formData, "photos") : [],
        visible: existing ? existing.visible : true,
      };
      if (existingId) {
        const index = draft.hackathons.findIndex((h) => h.id === existingId);
        if (index === -1) return "This hackathon no longer exists. Reload the page.";
        draft.hackathons[index] = hackathon;
      } else {
        draft.hackathons.push(hackathon);
      }
    },
    existingId ? SAVED : "Hackathon added to your draft. Upload its slides and photos below it.",
  );
}

export async function hackathonRowAction(formData: FormData): Promise<ActionResult> {
  return mutateDraft(formData, (draft) => applyRowIntent(draft.hackathons, formData, "hackathon"), rowMessage(formData));
}

export async function saveSnippetAction(formData: FormData): Promise<ActionResult> {
  const projectId = str(formData, "projectId");
  const existingId = str(formData, "snippetId");
  const kind = str(formData, "kind");
  // Not trimmed at the start: leading spaces line up table columns.
  const raw = formData.get("content");
  const snippet: Snippet = {
    id: existingId || newId("sn"),
    title: str(formData, "title"),
    kind: (SNIPPET_KINDS as readonly string[]).includes(kind) ? (kind as Snippet["kind"]) : "text",
    caption: multiline(formData, "caption"),
    content: typeof raw === "string" ? raw.replace(/\r\n/g, "\n").replace(/^\n+/, "").replace(/\s+$/, "") : "",
  };
  return mutateDraft(
    formData,
    (draft) => {
      const project = draft.projects.find((p) => p.id === projectId);
      if (!project) return "This project no longer exists. Reload the page.";
      if (existingId) {
        const index = project.snippets.findIndex((s) => s.id === existingId);
        if (index === -1) return "This snippet no longer exists. Reload the page.";
        project.snippets[index] = snippet;
      } else {
        project.snippets.push(snippet);
      }
    },
    existingId ? SAVED : "Snippet added to your draft.",
  );
}

export async function snippetRowAction(formData: FormData): Promise<ActionResult> {
  return mutateDraft(
    formData,
    (draft) => {
      const project = draft.projects.find((p) => p.id === str(formData, "projectId"));
      if (!project) return "This project no longer exists. Reload the page.";
      const id = str(formData, "id");
      const intent = str(formData, "intent");
      const index = project.snippets.findIndex((s) => s.id === id);
      if (index === -1) return "That snippet no longer exists. Reload the page.";
      if (intent === "up" || intent === "down") move(project.snippets, id, intent);
      else if (intent === "delete") project.snippets.splice(index, 1);
      else return "Unknown action.";
    },
    rowMessage(formData),
  );
}

/** Adds bundled screenshots, snippets and hackathon decks to the draft, filling only what is missing. */
export async function addBundledContentAction(formData: FormData): Promise<ActionResult> {
  let count = 0;
  const result = await mutateDraft(formData, (draft) => {
    count = addBundledContent(draft).length;
    if (count === 0) return "Nothing to add: the draft already has everything.";
  });
  return result.ok ? { ok: true, message: `Added ${count} item${count === 1 ? "" : "s"} to your draft. Use Preview draft to check, then Publish.` } : result;
}

/** Removes uploaded images that neither the draft nor the live site uses any more. */
export async function deleteUnusedMediaAction(formData: FormData): Promise<ActionResult> {
  return guarded(formData, async () => {
    const state = await getEditorState();
    const removed = await deleteUnusedMedia(referencedMediaIds(state.draft, state.published));
    revalidatePath("/admin", "layout");
    return { ok: true, message: removed === 0 ? "No unused uploads found." : `Deleted ${removed} unused upload${removed === 1 ? "" : "s"}.` };
  });
}

// ---------------------------------------------------------------------------
// Skills
// ---------------------------------------------------------------------------

export async function saveSkillGroupAction(formData: FormData): Promise<ActionResult> {
  const existingId = str(formData, "id");
  return mutateDraft(
    formData,
    (draft) => {
      const group = {
        id: existingId || newId("sk"),
        name: str(formData, "name"),
        items: list(formData, "items"),
        hiddenItems: list(formData, "hiddenItems"),
        visible: existingId ? bool(formData, "visible") : true,
      };
      if (existingId) {
        const index = draft.skills.findIndex((g) => g.id === existingId);
        if (index === -1) return "This group no longer exists. Reload the page.";
        draft.skills[index] = group;
      } else {
        draft.skills.push(group);
      }
    },
    existingId ? SAVED : "Group added to your draft.",
  );
}

export async function skillRowAction(formData: FormData): Promise<ActionResult> {
  return mutateDraft(formData, (draft) => applyRowIntent(draft.skills, formData, "group"), rowMessage(formData));
}

// ---------------------------------------------------------------------------
// Simple lists: achievements, clubs, ventures, sports, hobbies
// ---------------------------------------------------------------------------

export async function saveListItemAction(formData: FormData): Promise<ActionResult> {
  const collection = str(formData, "collection");
  if (!isListKey(collection)) return { ok: false, message: "Unknown list." };
  const config = LISTS[collection];
  const existingId = str(formData, "id");
  return mutateDraft(
    formData,
    (draft) => {
      const item: Record<string, unknown> = {
        id: existingId || newId(config.idPrefix),
        visible: existingId ? bool(formData, "visible") : true,
      };
      for (const field of config.fields) {
        item[field.name] = "multiline" in field && field.multiline ? multiline(formData, field.name) : str(formData, field.name);
      }
      const items = draft[collection] as unknown as Record<string, unknown>[];
      if (existingId) {
        const index = items.findIndex((i) => i.id === existingId);
        if (index === -1) return `This ${config.itemName} no longer exists. Reload the page.`;
        items[index] = item;
      } else {
        items.push(item);
      }
    },
    existingId ? SAVED : `New ${config.itemName} added to your draft.`,
  );
}

export async function listRowAction(formData: FormData): Promise<ActionResult> {
  const collection = str(formData, "collection");
  if (!isListKey(collection)) return { ok: false, message: "Unknown list." };
  return mutateDraft(
    formData,
    (draft) =>
      applyRowIntent(draft[collection] as { id: string; visible: boolean }[], formData, LISTS[collection].itemName),
    rowMessage(formData),
  );
}

// ---------------------------------------------------------------------------
// Home page control
// ---------------------------------------------------------------------------

export async function sectionRowAction(formData: FormData): Promise<ActionResult> {
  return mutateDraft(
    formData,
    (draft) => {
      const key = str(formData, "key") as SectionKey;
      const intent = str(formData, "intent");
      if (!SECTION_KEYS.includes(key)) return "Unknown section.";
      const sections = draft.home.sections.map((s) => ({ ...s, id: s.key }));
      if (intent === "up" || intent === "down") move(sections, key, intent);
      else if (intent === "toggle") {
        const section = sections.find((s) => s.key === key);
        if (section) section.enabled = !section.enabled;
      } else return "Unknown action.";
      draft.home.sections = sections.map(({ key: k, enabled }) => ({ key: k, enabled }));
    },
    "Home page layout updated in your draft.",
  );
}

export async function saveHomeAction(formData: FormData): Promise<ActionResult> {
  return mutateDraft(formData, (draft) => {
    draft.home.currently = str(formData, "currently");
    draft.home.heroButtons = buttonLines(formData, "heroButtons");
    draft.home.phrases = lines(formData, "phrases");
    draft.home.stats = statLines(formData, "stats");
    const featured = new Set(formData.getAll("featured").map(String));
    for (const project of draft.projects) project.featured = featured.has(project.id);
  });
}

// ---------------------------------------------------------------------------
// Appearance
// ---------------------------------------------------------------------------

export async function saveAppearanceAction(formData: FormData): Promise<ActionResult> {
  return mutateDraft(formData, (draft) => {
    draft.appearance = {
      accent: str(formData, "accent").toLowerCase(),
      defaultTheme: str(formData, "defaultTheme") as Content["appearance"]["defaultTheme"],
      font: str(formData, "font") as Content["appearance"]["font"],
      radius: str(formData, "radius") as Content["appearance"]["radius"],
    };
  });
}

export async function saveFeaturesAction(formData: FormData): Promise<ActionResult> {
  return mutateDraft(formData, (draft) => {
    draft.features = {
      animations: bool(formData, "animations"),
      cursorGlow: bool(formData, "cursorGlow"),
      shortcuts: bool(formData, "shortcuts"),
      easterEgg: bool(formData, "easterEgg"),
    };
  });
}

// ---------------------------------------------------------------------------
// Backup import
// ---------------------------------------------------------------------------

const MAX_IMPORT_BYTES = 1024 * 1024;

export async function importAction(formData: FormData): Promise<ActionResult> {
  return guarded(formData, async () => {
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Choose a JSON backup file first." };
    if (file.size > MAX_IMPORT_BYTES) return { ok: false, message: "That file is too large (limit 1 MB)." };

    let parsed: unknown;
    try {
      parsed = JSON.parse(await file.text());
    } catch {
      return { ok: false, message: "That file is not valid JSON." };
    }
    // Accept a full backup ({ format, draft, published }) or a bare content document.
    const candidate =
      parsed && typeof parsed === "object" && "draft" in parsed ? (parsed as { draft: unknown }).draft : parsed;
    const result = validateContent(candidate);
    if (!result.ok) return { ok: false, message: "Import refused. The file has problems:", errors: result.errors.slice(0, 20) };

    await saveDraft(result.content);
    revalidatePath("/admin", "layout");
    return { ok: true, message: "Imported into your draft. Check the preview, then publish." };
  });
}
