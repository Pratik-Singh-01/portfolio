// Colour helpers for the accent picker. WCAG 2.x relative luminance and contrast.

export const LIGHT_BG = "#ffffff";
export const DARK_BG = "#0c0c0e";
export const MIN_CONTRAST = 4.5;

const HEX = /^#[0-9a-fA-F]{6}$/;

export function isHexColor(value: string): boolean {
  return HEX.test(value);
}

function toRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex([r, g, b]: [number, number, number]): string {
  return "#" + [r, g, b].map((c) => Math.round(c).toString(16).padStart(2, "0")).join("");
}

export function luminance(hex: string): number {
  const [r, g, b] = toRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/** The accent is used as text on the light background and as a button background with white text. */
export function accentProblem(hex: string): string | null {
  if (!isHexColor(hex)) return "Use a 6-digit hex colour such as #0f766e.";
  const ratio = contrastRatio(hex, LIGHT_BG);
  if (ratio < MIN_CONTRAST) {
    return `This colour has a contrast ratio of ${ratio.toFixed(2)}:1 against the white background. It needs at least ${MIN_CONTRAST}:1 to be readable. Pick a darker shade.`;
  }
  return null;
}

/**
 * Dark mode needs a lighter version of the accent. Mix the accent with white
 * until it reaches the minimum contrast against the dark background.
 */
export function darkModeAccent(hex: string): string {
  if (!isHexColor(hex)) return "#93c5fd";
  const base = toRgb(hex);
  for (let t = 0; t <= 1.0001; t += 0.05) {
    const mixed = toHex(base.map((c) => c + (255 - c) * t) as [number, number, number]);
    if (contrastRatio(mixed, DARK_BG) >= MIN_CONTRAST + 0.3) return mixed;
  }
  return "#ffffff";
}
