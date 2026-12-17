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
import { LISTS, isListKey } from "@/lib/content/lists";
import {
  PROJECT_STATUSES,
  SECTION_KEYS,
  slugify,
  validateContent,
  type Content,
  type Project,
  type SectionKey,
} from "@/lib/content/schema";
import { PUBLISHED_TAG, discardDraft, getDraftContent, publishDraft, saveDraft } from "@/lib/content/store";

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
  return guarded(formData, async () => {
    const draft = structuredClone(await getDraftContent());
    const problem = mutate(draft);
    if (problem) return { ok: false, message: problem };
    const result = validateContent(draft);
    if (!result.ok) return { ok: false, message: "Not saved. Please fix the following:", errors: result.errors };
    await saveDraft(result.content);
    revalidatePath("/admin", "layout");
    return { ok: true, message: successMessage };
  });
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
