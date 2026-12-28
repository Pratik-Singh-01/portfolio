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
      for (const s of h.slides) assert.ok(existsSync(join("public", s.url)), s.url);
      if (h.deckUrl.startsWith("/decks/")) assert.ok(existsSync(join("public", h.deckUrl)), h.deckUrl);
      if (h.projectSlug) assert.ok(slugs.has(h.projectSlug), h.projectSlug);
    }
  });

  test("FarmLink is linked to Smart India Hackathon 2024", () => {
    const sih = seedContent.hackathons.find((h) => h.projectSlug === "farmlink");
    assert.equal(sih?.name, "Smart India Hackathon 2024");
    assert.equal(sih?.problemId, "1637");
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
    assert.equal(draft.hackathons.length, 2);
    assert.ok(validateContent(draft).ok);
    assert.deepEqual(addBundledContent(draft), []);
  });
});
