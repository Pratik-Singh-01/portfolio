// Configuration for the simple list editors in /admin/lists/[collection].

export type ListField = {
  name: string;
  label: string;
  max: number;
  required?: boolean;
  multiline?: boolean;
  placeholder?: string;
  hint?: string;
};

export type ListConfig = {
  title: string;
  description: string;
  itemName: string;
  idPrefix: string;
  fields: ListField[];
  emptyHint: string;
};

export const LISTS = {
  achievements: {
    title: "Achievements",
    description: "Shown as a timeline. Put the newest first: the order here is the order on the site.",
    itemName: "achievement",
    idPrefix: "a",
    emptyHint: "No achievements yet.",
    fields: [
      { name: "when", label: "Year or label", max: 40, placeholder: "2025", hint: "A year, or a label such as Basketball." },
      { name: "title", label: "Title", max: 200, required: true },
      { name: "detail", label: "Detail", max: 500, hint: "Optional." },
      { name: "more", label: "More detail (shown when expanded on the Journey page)", max: 1500, multiline: true },
    ],
  },
  clubs: {
    title: "Clubs and leadership",
    description: "Clubs, councils and leadership roles. The section is hidden while this list is empty or all items are hidden.",
    itemName: "role",
    idPrefix: "c",
    emptyHint: "No clubs yet. Add the first one below.",
    fields: [
      { name: "role", label: "Role or position", max: 120, required: true },
      { name: "org", label: "Club or organisation", max: 120 },
      { name: "period", label: "Period", max: 40, placeholder: "2025-2026" },
      { name: "detail", label: "What you did", max: 1000, multiline: true },
      { name: "more", label: "More detail (shown when expanded)", max: 1500, multiline: true },
    ],
  },
  ventures: {
    title: "Entrepreneurship",
    description: "Ventures you started or co-founded. Shown as cards in the Beyond code section.",
    itemName: "venture",
    idPrefix: "v",
    emptyHint: "No ventures yet.",
    fields: [
      { name: "role", label: "Role", max: 120, required: true, placeholder: "Founder" },
      { name: "org", label: "Venture name", max: 120 },
      { name: "period", label: "Period", max: 40 },
      { name: "detail", label: "Description", max: 1000, multiline: true },
      { name: "imageUrl", label: "Photo URL", max: 500, hint: "Optional, https://… Shown on the back of the card." },
    ],
  },
  sports: {
    title: "Sports",
    description: "Shown as one card in the Beyond code section.",
    itemName: "sport",
    idPrefix: "s",
    emptyHint: "No sports yet.",
    fields: [
      { name: "title", label: "Sport", max: 80, required: true },
      { name: "detail", label: "Level or note", max: 200, hint: "Optional, e.g. District level." },
      { name: "story", label: "Short story (back of the card)", max: 600, multiline: true, hint: "Optional. The card flips only when there is a story or photo." },
      { name: "imageUrl", label: "Photo URL", max: 500, hint: "Optional, https://…" },
    ],
  },
  hobbies: {
    title: "Hobbies and passions",
    description: "Shown as one card in the Beyond code section.",
    itemName: "hobby",
    idPrefix: "h",
    emptyHint: "No hobbies yet. Add one below.",
    fields: [
      { name: "title", label: "Hobby or passion", max: 80, required: true },
      { name: "detail", label: "Note", max: 200, hint: "Optional." },
      { name: "story", label: "Short story (back of the card)", max: 600, multiline: true, hint: "Optional." },
      { name: "imageUrl", label: "Photo URL", max: 500, hint: "Optional, https://…" },
    ],
  },
} satisfies Record<string, ListConfig>;

export type ListKey = keyof typeof LISTS;

export function isListKey(value: string): value is ListKey {
  return Object.prototype.hasOwnProperty.call(LISTS, value);
}

export function itemLabel(item: Record<string, unknown>): string {
  const label = item.title ?? item.role ?? item.name;
  return typeof label === "string" && label ? label : "Untitled";
}
