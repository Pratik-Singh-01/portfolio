import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { isImageUrl, validateContent, type Content } from "../src/lib/content/schema";
import { seedContent } from "../src/lib/content/seed-data";
import { projectMedia } from "../src/lib/content/project-media";
import { referencedMediaIds, sniffImage } from "../src/lib/media";

function clone(): Content {
  return structuredClone(seedContent);
}

function errorsFor(content: unknown): string[] {
  const result = validateContent(content);
  return result.ok ? [] : result.errors;
}

describe("gallery image URLs", () => {
  test("accepts https, uploaded /media and bundled /shots paths", () => {
    assert.ok(isImageUrl("https://example.com/a.png"));
    assert.ok(isImageUrl("/media/0123456789abcdef0123.webp"));
    assert.ok(isImageUrl("/shots/farmlink/farmer-home.webp"));
  });

  test("rejects other paths, traversal and script URLs", () => {
    for (const bad of ["/admin/export", "/shots/../admin", "//evil.example/a.png", "javascript:alert(1)", "data:image/png;base64,AAAA", "shots/a.png"]) {
      assert.equal(isImageUrl(bad), false, bad);
    }
  });

  test("every bundled screenshot in project-media exists in public/", () => {
    for (const media of Object.values(projectMedia)) {
      for (const image of media.gallery) {
        if (image.url.startsWith("/shots/")) assert.ok(existsSync(join("public", image.url)), image.url);
      }
    }
  });

  test("every project-media key is a seed project", () => {
    const ids = new Set(seedContent.projects.map((p) => p.id));
    for (const id of Object.keys(projectMedia)) assert.ok(ids.has(id), id);
  });
});

describe("output snippets", () => {
  test("keeps leading spaces and trims trailing blank lines", () => {
    const content = clone();
    content.projects[0].snippets = [{ id: "sn-x", title: "Query", kind: "sql", caption: "", content: "  id | n\r\n----+--\r\n  1 | 2\r\n\r\n" }];
    const result = validateContent(content);
    assert.ok(result.ok);
    assert.equal(result.content.projects[0].snippets[0].content, "  id | n\n----+--\n  1 | 2");
  });

  test("empty output, unknown kinds and duplicate ids are rejected", () => {
    const content = clone();
    content.projects[0].snippets = [{ id: "sn-x", title: "Empty", kind: "sql", caption: "", content: "   \n " }];
    assert.match(errorsFor(content).join(), /Required/);

    const kind = clone();
    kind.projects[0].snippets = [{ id: "sn-x", title: "T", kind: "html" as never, caption: "", content: "x" }];
    assert.ok(errorsFor(kind).length > 0);

    const dup = clone();
    dup.projects[0].snippets = [
      { id: "sn-x", title: "A", kind: "text", caption: "", content: "a" },
      { id: "sn-x", title: "B", kind: "text", caption: "", content: "b" },
    ];
    assert.match(errorsFor(dup).join(), /Duplicate snippet id/);
  });

  test("older documents without snippets still validate", () => {
    const content = clone() as unknown as { projects: Record<string, unknown>[] };
    for (const p of content.projects) delete p.snippets;
    const result = validateContent(content);
    assert.ok(result.ok);
    assert.deepEqual(result.content.projects[0].snippets, []);
  });
});

describe("uploads", () => {
  test("image type comes from the file's bytes", () => {
    assert.equal(sniffImage(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0])), "png");
    assert.equal(sniffImage(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])), "jpg");
    assert.equal(sniffImage(new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50])), "webp");
    assert.equal(sniffImage(new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61])), "gif");
    assert.equal(sniffImage(new TextEncoder().encode("<svg onload=alert(1)>")), null);
    assert.equal(sniffImage(new TextEncoder().encode("<html>")), null);
  });

  test("finds uploads used by the draft or the live content", () => {
    const draft = clone();
    draft.projects[0].gallery.push({ url: "/media/aaaaaaaaaaaaaaaaaaaa.png", caption: "" });
    const live = clone();
    live.projects[1].gallery.push({ url: "/media/bbbbbbbbbbbbbbbbbbbb.webp", caption: "" });
    assert.deepEqual([...referencedMediaIds(draft, live, null)].sort(), ["aaaaaaaaaaaaaaaaaaaa.png", "bbbbbbbbbbbbbbbbbbbb.webp"]);
  });
});

describe("hackathons", () => {
  test("slides and decks in the seed exist, and linked projects exist", () => {
    const slugs = new Set(seedContent.projects.map((p) => p.slug));
    for (const h of seedContent.hackathons) {
      for (const s of [...h.slides, ...h.photos]) assert.ok(existsSync(join("public", s.url)), s.url);
      if (h.deckUrl.startsWith("/decks/")) assert.ok(existsSync(join("public", h.deckUrl)), h.deckUrl);
      if (h.projectSlug) assert.ok(slugs.has(h.projectSlug), h.projectSlug);
    }
  });

  test("each hackathon with details has a unique page slug; placeholders have no page", async () => {
    const { hackathonHasPage, hackathonSlug } = await import("../src/lib/content/schema");
    const slugs = seedContent.hackathons.map(hackathonSlug);
    assert.equal(new Set(slugs).size, slugs.length);
    assert.equal(hackathonSlug({ id: "h-sih-2024" }), "sih-2024");
    assert.deepEqual(seedContent.hackathons.filter((h) => !hackathonHasPage(h)).map((h) => h.id), ["h-hackmit-ideathon-2024"]);
  });

  test("FarmLink is linked to SIH 2024 and Hack MIT-WPU 2025, in timeline order", () => {
    const linked = seedContent.hackathons.filter((h) => h.projectSlug === "farmlink").map((h) => h.name);
    assert.deepEqual(linked, ["Smart India Hackathon 2024", "Hack MIT-WPU 2025"]);
    assert.deepEqual(
      seedContent.hackathons.map((h) => h.id),
      ["h-hackmit-ideathon-2024", "h-sih-2024", "h-hackmit-2025", "h-mufg-2025", "h-workathon", "h-sih-2025"],
    );
  });

  test("older documents without hackathons validate and get the section", () => {
    const content = clone() as unknown as Record<string, unknown> & { home: { sections: { key: string }[] } };
    delete content.hackathons;
    content.home.sections = content.home.sections.filter((s) => s.key !== "hackathons");
    const result = validateContent(content);
    assert.ok(result.ok);
    assert.deepEqual(result.content.hackathons, []);
    const keys = result.content.home.sections.map((s) => s.key);
    assert.equal(keys[keys.indexOf("projects") + 1], "hackathons");
  });

  test("deck links must be https or a /decks file", () => {
    const content = clone();
    content.hackathons[0].deckUrl = "javascript:alert(1)";
    assert.ok(errorsFor(content).length > 0);
    content.hackathons[0].deckUrl = "/decks/../admin";
    assert.ok(errorsFor(content).length > 0);
    content.hackathons[0].deckUrl = "https://drive.google.com/file/d/abc";
    assert.deepEqual(errorsFor(content), []);
  });
});

describe("adding bundled content to an existing draft", () => {
  test("fills only what is missing, keeps edits, and is idempotent", async () => {
    const { addBundledContent } = await import("../src/lib/content/bundled");
    const draft = clone();
    // An older live document: no media, no hackathons, edited FarmLink text.
    for (const p of draft.projects) {
      p.gallery = [];
      p.snippets = [];
    }
    draft.hackathons = [];
    const farmlink = draft.projects.find((p) => p.id === "p-farmlink")!;
    farmlink.description = "My own words";
    farmlink.context = "";
    farmlink.gallery = [{ url: "https://example.com/mine.png", caption: "mine" }];

    const changes = addBundledContent(draft);
    assert.ok(changes.length > 0);
    assert.equal(farmlink.description, "My own words");
    assert.equal(farmlink.context, "Smart India Hackathon 2024 · Team Farmlink");
    assert.equal(farmlink.gallery[0].url, "https://example.com/mine.png");
    assert.equal(draft.hackathons.length, 6);
    assert.ok(validateContent(draft).ok);
    assert.deepEqual(addBundledContent(draft), []);
  });

  test("a draft from the first version gets new hackathons in order, photos, and text fixes", async () => {
    const { addBundledContent } = await import("../src/lib/content/bundled");
    const { corrections } = await import("../src/lib/content/hackathons");
    const draft = clone();
    // What the first "Add them to the draft" produced: SIH 2025 first, no photos.
    const sih2025 = draft.hackathons.find((h) => h.id === "h-sih-2025")!;
    const sih2024 = { ...draft.hackathons.find((h) => h.id === "h-sih-2024")!, photos: [] };
    draft.hackathons = [sih2025, sih2024];
    const farmlink = draft.projects.find((p) => p.id === "p-farmlink")!;
    farmlink.summary = corrections.farmlinkSummary.from;
    const achievement = draft.achievements.find((a) => a.id === "a-hackmit-2024")!;
    Object.assign(achievement, corrections.hackmitAchievement.from);
    draft.home.stats.find((s) => s.label === "Hackathons")!.value = 3;

    const changes = addBundledContent(draft);
    assert.equal(draft.hackathons.length, 6);
    assert.deepEqual(
      draft.hackathons.map((h) => h.id),
      ["h-hackmit-ideathon-2024", "h-sih-2024", "h-hackmit-2025", "h-mufg-2025", "h-workathon", "h-sih-2025"],
    );
    assert.equal(draft.hackathons[1].photos[0].url, "/shots/sih-2024/certificate.webp");
    assert.equal(farmlink.summary, corrections.farmlinkSummary.to);
    assert.equal(achievement.title, corrections.hackmitAchievement.to.title);
    assert.equal(draft.home.stats.find((s) => s.label === "Hackathons")!.value, 6);
    assert.ok(changes.some((c) => c.includes("1 photo")));
    assert.deepEqual(addBundledContent(draft), []);
  });

  test("placeholders shipped earlier are filled in, edited ones are not", async () => {
    const { addBundledContent } = await import("../src/lib/content/bundled");
    const { previousHackathonValues } = await import("../src/lib/content/hackathons");
    const draft = clone();
    const workathon = draft.hackathons.find((h) => h.id === "h-workathon")!;
    Object.assign(workathon, { name: "Workathon", year: "", result: "", problemTitle: "", theme: "", team: "", summary: "", deckUrl: "", slides: [] });
    const hackmit = draft.hackathons.find((h) => h.id === "h-hackmit-2025")!;
    Object.assign(hackmit, { summary: previousHackathonValues["h-hackmit-2025"].summary, team: "My team name", deckUrl: "", slides: [] });

    addBundledContent(draft);
    assert.equal(workathon.name, "Hack MIT-WPU Workathon 2025");
    assert.equal(workathon.result, "Finalist");
    assert.equal(workathon.slides.length, 9);
    assert.equal(hackmit.team, "My team name");
    assert.equal(hackmit.deckUrl, "/decks/hackmit-2025-farmlink.pdf");
    assert.ok(hackmit.summary.includes("CloudFormation"));
    assert.equal(hackmit.slides.length, 13);
    assert.deepEqual(addBundledContent(draft), []);
    assert.ok(validateContent(draft).ok);
  });

  test("edited text and a custom hackathon order are left alone", async () => {
    const { addBundledContent } = await import("../src/lib/content/bundled");
    const draft = clone();
    const mine = { ...draft.hackathons[0], id: "h-mine", name: "My own hackathon", slides: [], photos: [] };
    draft.hackathons = [draft.hackathons[5], mine, draft.hackathons[1]];
    const farmlink = draft.projects.find((p) => p.id === "p-farmlink")!;
    farmlink.summary = "My own summary";
    addBundledContent(draft);
    assert.equal(farmlink.summary, "My own summary");
    // Not every entry is a bundled one, so existing entries keep their relative order.
    const kept = draft.hackathons.map((h) => h.id).filter((id) => ["h-sih-2025", "h-mine", "h-sih-2024"].includes(id));
    assert.deepEqual(kept, ["h-sih-2025", "h-mine", "h-sih-2024"]);
    assert.equal(draft.hackathons.length, 7);
    assert.ok(validateContent(draft).ok);
  });
});
