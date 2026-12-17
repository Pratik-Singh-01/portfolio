import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { isHttpUrl, slugify, validateContent, type Content } from "../src/lib/content/schema";
import { seedContent } from "../src/lib/content/seed-data";
import { accentProblem, contrastRatio, darkModeAccent, DARK_BG } from "../src/lib/color";

function clone(): Content {
  return structuredClone(seedContent);
}

function errorsFor(content: unknown): string[] {
  const result = validateContent(content);
  return result.ok ? [] : result.errors;
}

describe("content validation", () => {
  test("the seed content is valid", () => {
    assert.deepEqual(errorsFor(seedContent), []);
  });

  test("seed keeps placeholders empty and private things hidden", () => {
    const swasthya = seedContent.projects.find((p) => p.slug === "swasthyaconnect")!;
    assert.equal(swasthya.role, "");
    assert.equal(swasthya.repoPublic, false);
    assert.match(swasthya.note, /not a diagnosis/);
    assert.equal(seedContent.home.currently, "");
    const dataMl = seedContent.skills.find((g) => g.name === "Data and ML")!;
    assert.ok(!dataMl.items.includes("Power BI"));
    assert.ok(dataMl.hiddenItems.includes("Power BI"));
    assert.doesNotMatch(JSON.stringify(seedContent), /\+91|\bphone\b/i);
  });

  test("URLs must be http or https", () => {
    const content = clone();
    content.profile.links[0].url = "javascript:alert(1)";
    assert.match(errorsFor(content).join(), /http/);
    content.profile.links[0].url = "ftp://example.com";
    assert.match(errorsFor(content).join(), /http/);
    content.profile.links[0].url = "https://example.com/ok";
    assert.deepEqual(errorsFor(content), []);
    assert.equal(isHttpUrl("http://localhost:3000"), true);
    assert.equal(isHttpUrl("data:text/html,hi"), false);
  });

  test("empty URLs are allowed and mean 'not filled in yet'", () => {
    const content = clone();
    content.projects[0].repoUrl = "";
    assert.deepEqual(errorsFor(content), []);
  });

  test("project slugs must be unique and well formed", () => {
    const content = clone();
    content.projects[1].slug = content.projects[0].slug;
    assert.match(errorsFor(content).join(), /already used/);

    const bad = clone();
    bad.projects[0].slug = "Not A Slug!";
    assert.match(errorsFor(bad).join(), /Slug may only contain/);
  });

  test("lengths are limited", () => {
    const content = clone();
    content.profile.tagline = "x".repeat(201);
    assert.match(errorsFor(content).join(), /at most 200/);
  });

  test("required fields cannot be blank", () => {
    const content = clone();
    content.profile.name = "   ";
    assert.match(errorsFor(content).join(), /Required/);
  });

  test("invalid email is rejected, empty email allowed", () => {
    const content = clone();
    content.profile.email = "not-an-email";
    assert.ok(errorsFor(content).length > 0);
    content.profile.email = "";
    assert.deepEqual(errorsFor(content), []);
  });

  test("every section must appear exactly once", () => {
    const content = clone();
    content.home.sections = [...content.home.sections, content.home.sections[0]];
    assert.match(errorsFor(content).join(), /exactly once/);
  });

  test("older documents missing new sections and fields are upgraded", () => {
    const old = clone() as unknown as Record<string, unknown> & { home: { sections: { key: string }[] } };
    old.home.sections = old.home.sections.filter((s) => s.key !== "stats");
    delete old.features;
    const result = validateContent(old);
    assert.ok(result.ok);
    if (result.ok) {
      assert.equal(result.content.home.sections[1].key, "stats");
      assert.equal(result.content.features.animations, true);
    }
  });

  test("gallery images must be http(s) URLs", () => {
    const content = clone();
    content.projects[0].gallery = [{ url: "javascript:alert(1)", caption: "" }];
    assert.match(errorsFor(content).join(), /Image URL/);
  });

  test("hero buttons accept anchors and safe links only", () => {
    const content = clone();
    content.home.heroButtons = [{ label: "Bad", href: "javascript:alert(1)" }];
    assert.ok(errorsFor(content).length > 0);
    content.home.heroButtons = [
      { label: "A", href: "#projects" },
      { label: "B", href: "/projects/farmlink" },
      { label: "C", href: "mailto:someone@example.com" },
    ];
    assert.deepEqual(errorsFor(content), []);
  });

  test("unknown status values are rejected", () => {
    const content = clone() as unknown as { projects: { status: string }[] };
    content.projects[0].status = "done";
    assert.ok(errorsFor(content).length > 0);
  });

  test("errors name the item that failed", () => {
    const content = clone();
    content.projects[0].links = [{ label: "Demo", url: "nope" }];
    assert.match(errorsFor(content).join(), /"SwasthyaConnect"/);
  });

  test("slugify", () => {
    assert.equal(slugify("ML Observability & Drift!"), "ml-observability-drift");
    assert.equal(slugify("  CI/CD Pipeline  "), "ci-cd-pipeline");
  });
});

describe("accent colour contrast", () => {
  test("low contrast accents are rejected with an explanation", () => {
    assert.match(accentProblem("#ffff00") ?? "", /contrast ratio/);
    assert.match(accentProblem("#88ccee") ?? "", /darker/);
    assert.match(accentProblem("blue") ?? "", /hex/);
    assert.equal(accentProblem("#0f766e"), null);
  });

  test("appearance with a pale accent fails validation", () => {
    const content = clone();
    content.appearance.accent = "#fde047";
    assert.match(errorsFor(content).join(), /contrast/);
  });

  test("dark mode accent always meets 4.5:1 on the dark background", () => {
    for (const hex of ["#0f766e", "#1d4ed8", "#7c2d12", "#000000", "#6d28d9"]) {
      assert.ok(contrastRatio(darkModeAccent(hex), DARK_BG) >= 4.5, hex);
    }
  });
});
