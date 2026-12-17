// Helpers that turn submitted admin forms into content values.
// Everything is validated afterwards by the content schema.

export function str(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

/** Like str, but keeps line breaks tidy for multi-line text. */
export function multiline(formData: FormData, name: string): string {
  return str(formData, name).replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n");
}

export function bool(formData: FormData, name: string): boolean {
  const value = formData.get(name);
  return value === "on" || value === "true";
}

/** Comma- or newline-separated list, trimmed, without blanks or duplicates. */
export function list(formData: FormData, name: string): string[] {
  const seen = new Set<string>();
  for (const part of str(formData, name).split(/[,\n]/)) {
    const item = part.trim();
    if (item && ![...seen].some((s) => s.toLowerCase() === item.toLowerCase())) seen.add(item);
  }
  return [...seen];
}

function splitLines(formData: FormData, name: string): { label: string; value: string }[] {
  return str(formData, name)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const index = line.indexOf("|");
      return {
        label: (index === -1 ? line : line.slice(0, index)).trim(),
        value: index === -1 ? "" : line.slice(index + 1).trim(),
      };
    });
}

/**
 * One link per line, written as "Label | URL". A line with only a label keeps
 * an empty URL, which stays hidden on the site until filled in.
 */
export function linkLines(formData: FormData, name: string): { label: string; url: string }[] {
  return splitLines(formData, name).map(({ label, value }) => ({ label, url: value }));
}

/** Hero buttons, one per line: "Label | #section". */
export function buttonLines(formData: FormData, name: string): { label: string; href: string }[] {
  return splitLines(formData, name).map(({ label, value }) => ({ label, href: value }));
}

/** Gallery images, one per line: "https://image-url | caption". */
export function galleryLines(formData: FormData, name: string): { url: string; caption: string }[] {
  return str(formData, name)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const index = line.indexOf("|");
      return {
        url: (index === -1 ? line : line.slice(0, index)).trim(),
        caption: index === -1 ? "" : line.slice(index + 1).trim(),
      };
    });
}

/** Stats, one per line: "Label | 150 | +". A value that is not a whole number fails validation. */
export function statLines(formData: FormData, name: string): { label: string; value: number; suffix: string }[] {
  return str(formData, name)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label = "", value = "", suffix = ""] = line.split("|").map((part) => part.trim());
      return { label, value: /^\d+$/.test(value) ? Number(value) : -1, suffix };
    });
}

/** One item per line, blanks removed. */
export function lines(formData: FormData, name: string): string[] {
  return str(formData, name)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function formatLinkLines(links: { label: string; url?: string; href?: string }[]): string {
  return links.map((l) => `${l.label} | ${l.url ?? l.href ?? ""}`).join("\n");
}

export function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`;
}

/** Moves the item with this id one place up or down. Returns false if it cannot move. */
export function move<T extends { id: string }>(items: T[], id: string, direction: "up" | "down"): boolean {
  const index = items.findIndex((item) => item.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || target < 0 || target >= items.length) return false;
  [items[index], items[target]] = [items[target], items[index]];
  return true;
}
