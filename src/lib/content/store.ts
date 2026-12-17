import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "../db";
import { seedContent } from "./seed-data";
import { validateContent, type Content } from "./schema";

/** Cache tag for everything rendered from published content. Publishing invalidates it. */
export const PUBLISHED_TAG = "published-content";

type DocKey = "draft" | "published";

async function readDocument(key: DocKey): Promise<{ content: Content; updatedAt: Date } | null> {
  const row = await prisma.contentDocument.findUnique({ where: { key } });
  if (!row) return null;
  const result = validateContent(row.data);
  if (!result.ok) {
    throw new Error(`Stored ${key} content failed validation: ${result.errors.join("; ")}`);
  }
  return { content: result.content, updatedAt: row.updatedAt };
}

async function writeDocument(key: DocKey, content: Content): Promise<void> {
  await prisma.contentDocument.upsert({
    where: { key },
    create: { key, data: content },
    update: { data: content },
  });
}

/**
 * Published content for the public site. Cached on the server and refreshed
 * when the admin publishes (updateTag(PUBLISHED_TAG)).
 *
 * If the database is not reachable while building (or no DATABASE_URL is set),
 * the seed content is used with a short cache lifetime so the real data replaces
 * it shortly after deploy. At runtime a database error is thrown instead, so the
 * last good page keeps being served.
 */
export async function getPublishedContent(): Promise<Content> {
  "use cache";
  cacheTag(PUBLISHED_TAG);

  let published: Content | null = null;
  let failure: unknown = null;
  if (process.env.DATABASE_URL) {
    try {
      published = (await readDocument("published"))?.content ?? null;
    } catch (error) {
      failure = error;
    }
  }

  if (published) {
    cacheLife("days");
    return published;
  }

  const building = process.env.NEXT_PHASE === "phase-production-build";
  if (failure && !building) throw failure;

  console.warn(
    failure
      ? "[content] Database unavailable during build, using seed content for now."
      : "[content] No published content in the database yet (run `npm run db:seed`), using seed content.",
  );
  cacheLife("minutes");
  return seedContent;
}

/** The draft the admin area edits. Falls back to published, then to the seed. Never cached. */
export async function getDraftContent(): Promise<Content> {
  return (await readDocument("draft"))?.content ?? (await readDocument("published"))?.content ?? seedContent;
}

export async function getEditorState() {
  const [draft, published] = await Promise.all([readDocument("draft"), readDocument("published")]);
  const draftContent = draft?.content ?? published?.content ?? seedContent;
  return {
    draft: draftContent,
    published: published?.content ?? null,
    draftUpdatedAt: draft?.updatedAt ?? null,
    publishedUpdatedAt: published?.updatedAt ?? null,
    hasUnpublishedChanges: !published || JSON.stringify(draftContent) !== JSON.stringify(published.content),
  };
}

export async function saveDraft(content: Content): Promise<void> {
  await writeDocument("draft", content);
}

/** Copies the draft to published, inside one transaction. */
export async function publishDraft(): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const draft = await tx.contentDocument.findUnique({ where: { key: "draft" } });
    const data = draft?.data ?? seedContent;
    const result = validateContent(data);
    if (!result.ok) throw new Error(`Draft is invalid: ${result.errors.join("; ")}`);
    await tx.contentDocument.upsert({
      where: { key: "published" },
      create: { key: "published", data: result.content },
      update: { data: result.content },
    });
  });
}

/** Throws away draft edits by copying published back to the draft. */
export async function discardDraft(): Promise<void> {
  const published = await readDocument("published");
  await writeDocument("draft", published?.content ?? seedContent);
}
