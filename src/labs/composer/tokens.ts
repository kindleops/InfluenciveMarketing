/*
 * Ascervon Composer · tokens · MIT licence · Copyright (c) 2026 Ascervon
 *
 * Colour, type and spacing tokens for a composed section. Visitors choose a
 * pair (a dark and a light colour from a fixed list), an accent (any hex,
 * validated) and a type width. Everything else is derived here, so the
 * preview and the exported source receive the same literal values. Contrast
 * follows WCAG 2 relative luminance.
 */

export type Ground = "dark" | "light";

/** Curated dark and light pairs. The background part decides which is the ground. */
export const PAIRS = [
  { id: "obsidian-bone", label: "Obsidian and bone", dark: "#07090b", light: "#ece8df" },
  { id: "graphite-paper", label: "Graphite and paper", dark: "#16181c", light: "#f4f1ea" },
  { id: "ink-titanium", label: "Ink and titanium", dark: "#0c1013", light: "#c9ccd4" },
  { id: "umber-linen", label: "Umber and linen", dark: "#1b1511", light: "#efe5d6" },
  { id: "basalt-limestone", label: "Basalt and limestone", dark: "#22211f", light: "#e4dfd4" },
] as const;
export type PairId = (typeof PAIRS)[number]["id"];

/** Accent suggestions; any #rrggbb is accepted. None is a purple or blue glow. */
export const ACCENTS = [
  { hex: "#e2492b", label: "Signal red" },
  { hex: "#f2d25c", label: "Sodium" },
  { hex: "#6fcf9f", label: "Verdigris" },
  { hex: "#ef7a5c", label: "Coral" },
  { hex: "#2f5bff", label: "Ascervon blue" },
  { hex: "#eceae6", label: "Bone" },
  { hex: "#9b5f2e", label: "Bronze" },
] as const;

export const HEX = /^#[0-9a-f]{6}$/;

/** Faces for running text (the glass line). Display type is always Archivo, for its width axis. */
export const FACES = [
  { id: "archivo", label: "Archivo", note: "Grotesque, follows the type width" },
  { id: "newsreader", label: "Newsreader", note: "Text serif, for editorial work" },
] as const;
export type FaceId = (typeof FACES)[number]["id"];

export function rgbOf(hex: string): [number, number, number] {
  const v = HEX.test(hex) ? parseInt(hex.slice(1), 16) : 0;
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

const toHex = (c: number[]) => `#${c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("")}`;

/** Mix two hex colours in sRGB; t = 0 gives a, 1 gives b. */
export function mix(a: string, b: string, t: number): string {
  const x = rgbOf(a);
  const y = rgbOf(b);
  return toHex(x.map((v, i) => v + (y[i] - v) * t));
}

function luminance(hex: string): number {
  const lin = rgbOf(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

/** WCAG 2 contrast ratio, 1 to 21. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * The nearest accent whose button label (the better of the pair's two
 * colours) reaches `target`: the accent is mixed towards white and towards
 * black in small steps and the smaller change wins. Null if it already passes.
 */
export function accessibleAccent(pairId: PairId, accent: string, target = 4.6): string | null {
  const pair = PAIRS.find((p) => p.id === pairId) ?? PAIRS[0];
  const label = (a: string) => Math.max(contrast(pair.dark, a), contrast(pair.light, a));
  if (label(accent) >= target) return null;
  for (let t = 0.02; t <= 1.0001; t += 0.02) {
    for (const towards of ["#000000", "#ffffff"]) {
      const c = mix(accent, towards, t);
      if (label(c) >= target) return c;
    }
  }
  return null;
}

export type DerivedTokens = {
  ground: string;
  ink: string;
  /** Secondary text: the furthest from the ink that still reaches 4.5:1 on the ground. */
  ink2: string;
  /** Hairlines, as an rgb() with alpha. */
  line: string;
  accent: string;
  /** Text on the accent: whichever of the pair reads better. */
  onAccent: string;
  /** The top-left light on solid grounds, as an rgb() with alpha. */
  glow: string;
  /** The ground, translucent: a veil behind text over moving light. */
  veil: string;
  /** Type width (Archivo wdth axis). */
  width: number;
  ratios: { ink: number; ink2: number; onAccent: number };
};

export function deriveTokens(pairId: PairId, accent: string, width: number, ground: Ground): DerivedTokens {
  const pair = PAIRS.find((p) => p.id === pairId) ?? PAIRS[0];
  const bg = ground === "dark" ? pair.dark : pair.light;
  const ink = ground === "dark" ? pair.light : pair.dark;
  let ink2: string = ink;
  for (let t = 0.5; t >= 0; t -= 0.02) {
    const c = mix(ink, bg, t);
    if (contrast(c, bg) >= 4.6) {
      ink2 = c;
      break;
    }
  }
  const [ir, ig, ib] = rgbOf(ink);
  const [gr, gg, gb] = rgbOf(bg);
  const onAccent = contrast(pair.dark, accent) >= contrast(pair.light, accent) ? pair.dark : pair.light;
  return {
    ground: bg,
    ink,
    ink2,
    line: `rgb(${ir} ${ig} ${ib} / ${ground === "dark" ? 0.16 : 0.2})`,
    accent,
    onAccent,
    glow: `rgb(${ir} ${ig} ${ib} / ${ground === "dark" ? 0.07 : 0})`,
    veil: `rgb(${gr} ${gg} ${gb} / 0.78)`,
    width,
    ratios: { ink: contrast(ink, bg), ink2: contrast(ink2, bg), onAccent: contrast(onAccent, accent) },
  };
}

/** The custom properties the shared section CSS reads. */
export function tokenVars(t: DerivedTokens): Record<string, string> {
  return {
    "--ac-ground": t.ground,
    "--ac-ink": t.ink,
    "--ac-ink-2": t.ink2,
    "--ac-line": t.line,
    "--ac-accent": t.accent,
    "--ac-on-accent": t.onAccent,
    "--ac-glow": t.glow,
    "--ac-veil": t.veil,
    "--ac-wdth": String(t.width),
  };
}
