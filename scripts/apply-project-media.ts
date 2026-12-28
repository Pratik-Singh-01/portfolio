/**
 * Adds the content that ships with the code (project screenshots and output
 * snippets, Smart India Hackathon decks, FarmLink details) to the DRAFT in the
 * database, without changing anything you edited. See src/lib/content/bundled.ts.
 * The admin dashboard has a button that does the same.
 *
 *   npm run content:media                  add what is missing to the draft
 *   npm run content:media -- --dry         only show what would be added
 *   npm run content:media -- --publish     also publish, but only if the draft had
 *                                          no unpublished edits of yours before
 *
 * Without --publish: open /admin, check Preview draft, and Publish.
 */
import { PrismaClient } from "@prisma/client";
import { addBundledContent } from "../src/lib/content/bundled";
import { validateContent } from "../src/lib/content/schema";
import { seedContent } from "../src/lib/content/seed-data";

const prisma = new PrismaClient();

async function main() {
  const dry = process.argv.includes("--dry");
  const publish = process.argv.includes("--publish");
  const publishedRow = await prisma.contentDocument.findUnique({ where: { key: "published" } });
  const draftRow = (await prisma.contentDocument.findUnique({ where: { key: "draft" } })) ?? publishedRow;
  const current = validateContent(draftRow?.data ?? seedContent);
  if (!current.ok) throw new Error(`The stored draft is invalid:\n${current.errors.join("\n")}`);
  const publishedBefore = publishedRow ? validateContent(publishedRow.data) : null;
  const hadUnpublishedEdits = !publishedBefore?.ok || JSON.stringify(publishedBefore.content) !== JSON.stringify(current.content);

  const draft = current.content;
  const changes = addBundledContent(draft);
  for (const line of changes) console.log(`- ${line}`);

  const result = validateContent(draft);
  if (!result.ok) throw new Error(`Result would be invalid, nothing saved:\n${result.errors.join("\n")}`);
  if (dry) {
    const note = publish ? (hadUnpublishedEdits ? " --publish would be refused: the draft has unpublished edits." : " --publish would publish.") : "";
    console.log(`\nDry run: ${changes.length} change(s). Nothing saved.${note}`);
    return;
  }
  if (changes.length > 0) {
    await prisma.contentDocument.upsert({ where: { key: "draft" }, create: { key: "draft", data: result.content }, update: { data: result.content } });
    console.log(`\nSaved ${changes.length} change(s) to the draft.`);
  } else {
    console.log("\nNothing to add: the draft already has everything.");
  }
  if (!publish) {
    console.log("Open /admin, preview, then Publish.");
    return;
  }
  if (hadUnpublishedEdits) {
    console.log("Not published: the draft already had unpublished edits. Review them in /admin and publish there.");
    process.exitCode = 2;
    return;
  }
  await prisma.contentDocument.upsert({ where: { key: "published" }, create: { key: "published", data: result.content }, update: { data: result.content } });
  console.log("Published. Publish once from /admin (or redeploy) so cached pages pick it up.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
