/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Scale generation and exporters for the OKLCH palette tool.
 *
 * A scale is 11 steps (50 to 950). Lightness is spaced evenly in OKLab L
 * between the lightest and darkest settings; with "pin seed" on, the seed
 * takes the step nearest its own lightness exactly and each side of it is
 * spaced evenly on its own. Chroma peaks at the seed and tapers towards both
 * ends (a quadratic fall-off to the "end chroma" share of the seed). Hue can
 * drift linearly across the scale. Every step is then gamut-mapped twice:
 * to sRGB (for hex and the default oklch() value) and to Display P3 (for the
 * optional wide-gamut block).
 */
import { cssOklch, inGamut, mapToGamut, oklchToSrgb, roundOklch, toHex, type Oklch } from "./color";

export const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export type Step = (typeof STEPS)[number];

export const ROLES = {
  p: "Primary",
  a: "Accent",
  n: "Neutral",
  s: "Success",
  w: "Warning",
  d: "Danger",
  o: "Other",
} as const;
export type RoleKey = keyof typeof ROLES;

export type Seed = { name: string; role: RoleKey; l: number; c: number; h: number };
export type ScaleSettings = { light: number; dark: number; endChroma: number; hueShift: number; pin: boolean };

/** Ascervon's own working system colours (ultramarine accent, warm titanium
 * neutral, signal green, amber, vermilion) and the scale settings they are
 * shown with. The tool opens on these, and other Labs pages draw from the
 * same list. */
export const ASCERVON_SEEDS: readonly Readonly<Seed>[] = Object.freeze(([
  { name: "ultramarine", role: "p", l: 0.5302, c: 0.2378, h: 266.2 },
  { name: "titanium", role: "n", l: 0.6202, c: 0.0108, h: 75.4 },
  { name: "signal", role: "s", l: 0.6197, c: 0.1386, h: 158.6 },
  { name: "amber", role: "w", l: 0.7887, c: 0.1478, h: 74.8 },
  { name: "vermilion", role: "d", l: 0.6146, c: 0.1952, h: 35.2 },
] as Seed[]).map((x) => Object.freeze(x)));
export const ASCERVON_SETTINGS: Readonly<ScaleSettings> = Object.freeze({ light: 0.975, dark: 0.27, endChroma: 0.3, hueShift: 0, pin: true });

export type Swatch = {
  step: Step;
  /** What the scale asks for, before gamut mapping. */
  target: Oklch;
  /** Mapped into sRGB and rounded for output. */
  srgb: Oklch;
  hex: string;
  /** Mapped into Display P3 and rounded for output. */
  p3: Oklch;
  /** True when P3 holds noticeably more chroma than sRGB at this step. */
  p3Wider: boolean;
  /** True when sRGB mapping reduced the target chroma. */
  reduced: boolean;
  isSeed: boolean;
};

export type Scale = { seed: Seed; swatches: Swatch[]; seedIndex: number };

const norm = (h: number) => ((h % 360) + 360) % 360;

export function buildScale(seed: Seed, s: ScaleSettings): Scale {
  const n = STEPS.length - 1;
  const even = STEPS.map((_, i) => s.light + ((s.dark - s.light) * i) / n);
  let k = 0;
  for (let i = 1; i <= n; i++) if (Math.abs(even[i] - seed.l) < Math.abs(even[k] - seed.l)) k = i;
  const L = s.pin
    ? STEPS.map((_, i) => (i === k ? seed.l : i < k ? s.light + ((seed.l - s.light) * i) / k : seed.l + ((s.dark - seed.l) * (i - k)) / (n - k)))
    : even;
  const swatches = STEPS.map((step, i): Swatch => {
    const side = i < k ? k : n - k;
    const t = side === 0 ? 0 : Math.abs(i - k) / side;
    const taper = 1 - (1 - s.endChroma) * t * t;
    const isSeed = s.pin && i === k;
    const target: Oklch = isSeed ? { l: seed.l, c: seed.c, h: seed.h } : { l: L[i], c: seed.c * taper, h: norm(seed.h + (s.hueShift * (k - i)) / n) };
    const srgb = roundOklch(mapToGamut(target, "srgb"), "srgb");
    const p3 = roundOklch(mapToGamut(target, "p3"), "p3");
    return {
      step,
      target,
      srgb,
      hex: toHex(oklchToSrgb(srgb)),
      p3,
      p3Wider: p3.c - srgb.c >= 0.005,
      reduced: target.c - srgb.c > 0.0005,
      isSeed,
    };
  });
  return { seed, swatches, seedIndex: k };
}

export function gamutOf(c: Oklch): "sRGB" | "Display P3" | "beyond Display P3" {
  if (inGamut(c, "srgb")) return "sRGB";
  if (inGamut(c, "p3")) return "Display P3";
  return "beyond Display P3";
}

/* ---------- URL codec for seeds ---------- */

export const sanitiseName = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 10) || "scale";

/** Compact URL form, at most 6 seeds of about 32 characters (the URL helper caps a value at 200). */
export function encodeSeeds(seeds: Seed[]): string {
  const n = (v: number, d: number) => String(+v.toFixed(d)).replace(/^0\./, ".");
  return seeds.map((x) => [x.name, x.role, n(x.l, 4), n(x.c, 4), n(x.h, 2)].join("~")).join("_");
}

export function decodeSeeds(raw: string): Seed[] | null {
  const out: Seed[] = [];
  for (const part of raw.split("_").slice(0, MAX_SEEDS)) {
    const [name, role, l, c, h] = part.split("~");
    const nl = Number(l);
    const nc = Number(c);
    const nh = Number(h);
    if (!name || !Object.hasOwn(ROLES, role) || ![nl, nc, nh].every(Number.isFinite)) return null;
    out.push({ name: sanitiseName(name), role: role as RoleKey, l: clamp(nl, 0, 1), c: clamp(nc, 0, 0.4), h: norm(nh) });
  }
  return out.length ? out : null;
}

export const MAX_SEEDS = 6;

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Unique token names: a repeated name gets -2, -3 … */
export function uniqueNames(scales: Scale[]): string[] {
  const seen = new Map<string, number>();
  return scales.map((sc) => {
    const n = (seen.get(sc.seed.name) ?? 0) + 1;
    seen.set(sc.seed.name, n);
    return n === 1 ? sc.seed.name : `${sc.seed.name}-${n}`;
  });
}

/* ---------- Exporters ---------- */

export type ExportOptions = { p3: boolean; source: string };

export function exportCss(scales: Scale[], o: ExportOptions): string {
  const names = uniqueNames(scales);
  const lines: string[] = [`/* OKLCH palette · ${o.source}`, `   Hex first for browsers without oklch(); oklch() values are the same colours, mapped to sRGB. */`, `:root {`];
  scales.forEach((sc, i) => sc.swatches.forEach((w) => lines.push(`  --${names[i]}-${w.step}: ${w.hex};`)));
  lines.push(`}`, ``, `@supports (color: oklch(0 0 0)) {`, `  :root {`);
  scales.forEach((sc, i) => sc.swatches.forEach((w) => lines.push(`    --${names[i]}-${w.step}: ${cssOklch(w.srgb)};`)));
  lines.push(`  }`, `}`);
  if (o.p3) {
    const wide: string[] = [];
    scales.forEach((sc, i) => sc.swatches.forEach((w) => w.p3Wider && wide.push(`      --${names[i]}-${w.step}: ${cssOklch(w.p3)};`)));
    if (wide.length) {
      lines.push(``, `/* Wide-gamut displays: the steps that hold more chroma in Display P3. */`, `@media (color-gamut: p3) {`, `  @supports (color: oklch(0 0 0)) {`, `    :root {`, ...wide, `    }`, `  }`, `}`);
    }
  }
  return lines.join("\n") + "\n";
}

export function exportTailwind(scales: Scale[], o: ExportOptions): string {
  const names = uniqueNames(scales);
  const lines: string[] = [`/* OKLCH palette for Tailwind CSS v4 · ${o.source}`, `   Paste after @import "tailwindcss"; in your main stylesheet. */`, `@theme {`];
  scales.forEach((sc, i) => {
    sc.swatches.forEach((w) => lines.push(`  --color-${names[i]}-${w.step}: ${cssOklch(w.srgb)};`));
    if (i < scales.length - 1) lines.push(``);
  });
  lines.push(`}`);
  return lines.join("\n") + "\n";
}

export function exportDtcg(scales: Scale[], o: ExportOptions): string {
  const names = uniqueNames(scales);
  const color: Record<string, unknown> = {
    $description: `OKLCH palette. Values are mapped to sRGB; hex is the 6-digit sRGB fallback. Source: ${o.source}`,
  };
  scales.forEach((sc, i) => {
    const group: Record<string, unknown> = {};
    for (const w of sc.swatches) {
      const token: Record<string, unknown> = {
        $type: "color",
        $value: { colorSpace: "oklch", components: [w.srgb.l, w.srgb.c, w.srgb.h], hex: w.hex },
      };
      if (o.p3 && w.p3Wider) token.$extensions = { "com.ascervon.labs.wide-gamut": { colorSpace: "oklch", components: [w.p3.l, w.p3.c, w.p3.h], gamut: "display-p3" } };
      group[String(w.step)] = token;
    }
    color[names[i]] = group;
  });
  return JSON.stringify({ color }, null, 2) + "\n";
}
