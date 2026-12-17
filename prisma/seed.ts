/**
 * Loads the seed content into the database.
 *
 *   npm run db:seed            creates the draft and published documents if they are missing
 *   npm run db:seed -- --force resets both to the seed content (overwrites admin edits)
 *
 * Running it twice without --force changes nothing, so it is safe to re-run.
 */
import { PrismaClient } from "@prisma/client";
import { seedContent } from "../src/lib/content/seed-data";
import { validateContent } from "../src/lib/content/schema";

const prisma = new PrismaClient();

async function main() {
  const force = process.argv.includes("--force");
  const result = validateContent(seedContent);
  if (!result.ok) throw new Error(`Seed content is invalid:\n${result.errors.join("\n")}`);

  for (const key of ["published", "draft"] as const) {
    const existing = await prisma.contentDocument.findUnique({ where: { key } });
    if (existing && !force) {
      console.log(`- ${key}: already exists, left unchanged`);
      continue;
    }
    await prisma.contentDocument.upsert({
      where: { key },
      create: { key, data: result.content },
      update: { data: result.content },
    });
    console.log(`- ${key}: ${existing ? "reset to seed content" : "created from seed content"}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
