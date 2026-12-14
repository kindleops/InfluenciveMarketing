/* MIT licence · Copyright (c) 2026 Ascervon
   Halvarre kit: the identity's data and rules in one place. Every page view,
   application, guideline and export is generated from a `KitConfig`, so a
   customised palette or type setting reaches all of them at once.
   Halvarre is a FICTIONAL brand, an example by Ascervon Labs. Products,
   formulas and batch numbers below are example data, not real products. */

import { contrast, hexToOklch, mix, normHex, oklchToHex, reachContrast } from "./color";
import type { ImportMapping, ImportedPalette } from "../palette-import";

export const FICTIONAL_LINE = "Fictional brand · example by Ascervon Labs";
export const KIT_VERSION = "0.1.1";
export const KIT_NAME = "Halvarre";

/** The flat, URL-safe settings shape (hex values are stored without "#"). */
export type KitConfig = {
  ink: string;
  paper: string;
  accent: string;
  board: string;
  disp: string; // display face: "serif" (Newsreader) | "wide" (Archivo wide)
  dw: number; // display weight
  lw: number; // label width axis (Archivo wdth)
  lg: number; // label weight
  lt: number; // label tracking, hundredths of an em
  ratio: number; // type scale ratio
  base: number; // base size, px
  prod: number; // which example product the applications show
};

export const DEFAULTS: KitConfig = {
  ink: "23362f",
  paper: "f4f4f1",
  accent: "9e2a3a",
  board: "d8cdb8",
  disp: "serif",
  dw: 300,
  lw: 118,
  lg: 320,
  lt: 14,
  ratio: 1.25,
  base: 16,
  prod: 1,
};

export const RATIOS = [
  { v: 1.2, label: "1.200 · minor third" },
  { v: 1.25, label: "1.250 · major third" },
  { v: 1.333, label: "1.333 · perfect fourth" },
  { v: 1.414, label: "1.414 · augmented fourth" },
];

export type ColourNames = { paper: string; ink: string; accent: string; board: string };

export type Preset = { id: string; name: string; note: string; ink: string; paper: string; accent: string; board: string; names: ColourNames };

export const PRESETS: Preset[] = [
  { id: "winter", name: "Winter light", note: "The house palette: snow, spruce, lingonberry, birch", ink: "23362f", paper: "f4f4f1", accent: "9e2a3a", board: "d8cdb8", names: { paper: "Snow", ink: "Spruce", accent: "Lingonberry", board: "Birch" } },
  { id: "polar", name: "Polar night", note: "The dark edition for the winter batch", ink: "e8eae5", paper: "17221e", accent: "e08a93", board: "2c3b35", names: { paper: "Night spruce", ink: "Snow", accent: "Rosehip", board: "Bark" } },
  { id: "thaw", name: "Thaw", note: "Warmer paper and bark ink for spring", ink: "2e2b25", paper: "f6f2ea", accent: "8c4a1c", board: "e3d5ba", names: { paper: "Meltwater", ink: "Peat", accent: "Amber", board: "Birch" } },
];

/** What to call the four chosen colours. A preset's colours keep their names;
    a palette of your own is named by role only, so a label never calls a
    near-black swatch "Snow". */
export function colourNames(c: Pick<KitConfig, "paper" | "ink" | "accent" | "board">): ColourNames {
  const p = PRESETS.find((x) => x.paper === c.paper && x.ink === c.ink && x.accent === c.accent && x.board === c.board);
  return p ? p.names : { paper: "Surface", ink: "Ink", accent: "Accent", board: "Material" };
}

const clamp = (n: number, lo: number, hi: number) => (Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo);

/** Validates a config from a URL: only allowed values get through. */
export function acceptConfig(n: KitConfig): KitConfig {
  const hex = (v: string, d: string) => normHex(v, `#${d}`).slice(1);
  return {
    ink: hex(n.ink, DEFAULTS.ink),
    paper: hex(n.paper, DEFAULTS.paper),
    accent: hex(n.accent, DEFAULTS.accent),
    board: hex(n.board, DEFAULTS.board),
    disp: n.disp === "wide" ? "wide" : "serif",
    dw: Math.round(clamp(n.dw, 200, 600)),
    lw: Math.round(clamp(n.lw, 100, 125)),
    lg: Math.round(clamp(n.lg, 200, 500)),
    lt: Math.round(clamp(n.lt, 0, 30)),
    ratio: RATIOS.some((r) => r.v === n.ratio) ? n.ratio : DEFAULTS.ratio,
    base: Math.round(clamp(n.base, 14, 20)),
    prod: Math.round(clamp(n.prod, 1, PRODUCTS.length)),
  };
}

export type Role = { id: string; name: string; hex: string; role: string; usage: string };

export type Palette = {
  paper: string;
  ink: string;
  ink2: string;
  line: string;
  accent: string;
  board: string;
  boardInk: string;
  frost: string;
  night: string;
  onNight: string;
  accentOnNight: string;
  roles: Role[];
  /** The four chosen colours' names, and the name of the lighter of paper and ink. */
  names: ColourNames & { light: string };
};

/** Derives the working palette (roles) from the four core colours. */
export function derivePalette(c: KitConfig): Palette {
  const paper = `#${c.paper}`;
  const ink = `#${c.ink}`;
  const accent = `#${c.accent}`;
  const board = `#${c.board}`;
  const ink2 = reachContrast(mix(ink, paper, 0.38), paper, 4.6, ink);
  const line = mix(ink, paper, 0.8);
  const boardInk = reachContrast(ink, board, 7, contrast("#000000", board) > contrast("#ffffff", board) ? "#000000" : "#ffffff");
  const frost = mix(paper, mix(ink, "#9fb3b9", 0.5), 0.16);
  const darker = contrast(ink, "#000000") < contrast(paper, "#000000") ? ink : paper;
  const lighter = darker === ink ? paper : ink;
  const d = hexToOklch(darker);
  const night = oklchToHex({ l: Math.min(d.l, 0.235), c: Math.min(d.c, 0.03), h: d.h });
  const onNight = reachContrast(lighter, night, 7, "#ffffff");
  const accentOnNight = reachContrast(accent, night, 4.6, onNight);
  const nm = colourNames(c);
  const roles: Role[] = [
    { id: "snow", name: nm.paper, hex: paper, role: "Surface", usage: "Paper, labels, screens. The field everything sits in." },
    { id: "spruce", name: nm.ink, hex: ink, role: "Ink", usage: "Type, wordmark, rules. One ink for nearly everything." },
    { id: "lingonberry", name: nm.accent, hex: accent, role: "Accent", usage: "The ingredient count and one mark per surface. Never a background for text blocks." },
    { id: "birch", name: nm.board, hex: board, role: "Material", usage: "Carton board, shelf cards, wooden caps. Uncoated, unbleached in feel." },
    { id: "lichen", name: "Lichen", hex: ink2, role: "Secondary ink", usage: `Captions, ingredient roles, metadata. Derived from ${nm.ink} to reach 4.6:1 on ${nm.paper}.` },
    { id: "frost", name: "Frost", hex: frost, role: "Glass", usage: "The frosted bottle and cold-light studies. Not for type." },
    { id: "night", name: "Polar night", hex: night, role: "Dark surface", usage: "Night edition, dark marks, film titles." },
  ];
  return { paper, ink, ink2, line, accent, board, boardInk, frost, night, onNight, accentOnNight, roles, names: { ...nm, light: lighter === paper ? nm.paper : nm.ink } };
}

export type Pair = { fg: string; bg: string; fgName: string; bgName: string; ratio: number; use: string; need: number };

export function contrastPairs(p: Palette): Pair[] {
  const N = p.names;
  const pairs: Omit<Pair, "ratio">[] = [
    { fg: p.ink, bg: p.paper, fgName: N.ink, bgName: N.paper, use: "Body text, wordmark", need: 7 },
    { fg: p.ink2, bg: p.paper, fgName: "Lichen", bgName: N.paper, use: "Captions, metadata", need: 4.5 },
    { fg: p.accent, bg: p.paper, fgName: N.accent, bgName: N.paper, use: "Ingredient count, links", need: 4.5 },
    { fg: p.ink, bg: p.board, fgName: N.ink, bgName: N.board, use: "Carton type", need: 4.5 },
    { fg: p.accent, bg: p.board, fgName: N.accent, bgName: N.board, use: "Count on carton (large only)", need: 3 },
    { fg: p.onNight, bg: p.night, fgName: N.light, bgName: "Polar night", use: "Dark marks, night edition", need: 7 },
    { fg: p.accentOnNight, bg: p.night, fgName: `${N.accent} (night)`, bgName: "Polar night", use: "Accent on dark", need: 4.5 },
    { fg: p.ink, bg: p.frost, fgName: N.ink, bgName: "Frost", use: "Type on frosted glass", need: 4.5 },
  ];
  return pairs.map((x) => ({ ...x, ratio: contrast(x.fg, x.bg) }));
}

export function grade(ratio: number): string {
  if (ratio >= 7) return "AAA";
  if (ratio >= 4.5) return "AA";
  if (ratio >= 3) return "AA large";
  return "Fails";
}

export type Step = { id: string; n: number; px: number; rem: number; use: string };

export function typeScale(c: KitConfig): Step[] {
  const steps: [string, number, string][] = [
    ["fine", -2, "Legal lines, label small print"],
    ["small", -1, "Labels (Archivo, wide, capitals)"],
    ["body", 0, "Running text"],
    ["lead", 1, "Lead paragraphs, product names"],
    ["title-3", 2, "Section titles"],
    ["title-2", 3, "Page titles"],
    ["title-1", 4, "Campaign lines"],
    ["display", 5, "Covers"],
    ["count", 7, "The ingredient count"],
  ];
  return steps.map(([id, n, use]) => {
    const px = Math.round(c.base * c.ratio ** n * 100) / 100;
    return { id, n, px, rem: Math.round((px / 16) * 1000) / 1000, use };
  });
}

export type Ingredient = { inci: string; plain: string; what: string };
export type Product = { id: number; name: string; no: string; volume: string; batch: string; line: string; ingredients: Ingredient[] };

/** Example data: fictional products and formulas, for layout only. */
export const PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Facial oil",
    no: "No. 01",
    volume: "30 ml",
    batch: "Batch 0412",
    line: "Six ingredients. Each one named.",
    ingredients: [
      { inci: "Squalane", plain: "squalane", what: "Light oil" },
      { inci: "Prunus Amygdalus Dulcis Oil", plain: "sweet almond oil", what: "Plant oil" },
      { inci: "Vaccinium Vitis-Idaea Seed Oil", plain: "lingonberry seed oil", what: "Plant oil" },
      { inci: "Betula Alba Leaf Extract", plain: "birch leaf extract", what: "Plant extract" },
      { inci: "Picea Abies Leaf Oil", plain: "spruce needle oil", what: "Scent" },
      { inci: "Tocopherol", plain: "vitamin E", what: "Keeps the oils fresh" },
    ],
  },
  {
    id: 2,
    name: "Night balm",
    no: "No. 02",
    volume: "50 ml",
    batch: "Batch 0419",
    line: "Five ingredients. Each one named.",
    ingredients: [
      { inci: "Butyrospermum Parkii Butter", plain: "shea butter", what: "Butter" },
      { inci: "Helianthus Annuus Seed Oil", plain: "sunflower oil", what: "Plant oil" },
      { inci: "Cera Alba", plain: "beeswax", what: "Wax" },
      { inci: "Vaccinium Vitis-Idaea Seed Oil", plain: "lingonberry seed oil", what: "Plant oil" },
      { inci: "Tocopherol", plain: "vitamin E", what: "Keeps the oils fresh" },
    ],
  },
  {
    id: 3,
    name: "Hand cream",
    no: "No. 03",
    volume: "75 ml",
    batch: "Batch 0427",
    line: "Seven ingredients. Each one named.",
    ingredients: [
      { inci: "Aqua", plain: "water", what: "Base" },
      { inci: "Betula Alba Juice", plain: "birch sap", what: "Base" },
      { inci: "Glycerin", plain: "glycerin", what: "Humectant" },
      { inci: "Helianthus Annuus Seed Oil", plain: "sunflower oil", what: "Plant oil" },
      { inci: "Cetearyl Alcohol", plain: "fatty alcohol", what: "Texture" },
      { inci: "Sodium Benzoate", plain: "preservative", what: "Preservative" },
      { inci: "Citric Acid", plain: "citric acid", what: "Sets the pH" },
    ],
  },
];

export const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

export function product(c: KitConfig): Product {
  return PRODUCTS.find((p) => p.id === c.prod) ?? PRODUCTS[0];
}

/** Font stacks. `page` uses the Labs-hosted faces; `file` is for exports. */
export type Fonts = { serif: string; sans: string; display: string; displayVar: string };

export function fonts(c: KitConfig, where: "page" | "file"): Fonts {
  const serif = where === "page" ? "var(--l-newsreader), Newsreader, Georgia, serif" : "Newsreader, Georgia, serif";
  const sans = where === "page" ? "var(--l-archivo), Archivo, Helvetica, Arial, sans-serif" : "Archivo, Helvetica, Arial, sans-serif";
  return { serif, sans, display: c.disp === "wide" ? sans : serif, displayVar: c.disp === "wide" ? `'wdth' ${c.lw}` : "normal" };
}

export function shareQuery(c: KitConfig): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(c)) if (v !== DEFAULTS[k as keyof KitConfig]) q.set(k, String(v));
  const s = q.toString();
  return s ? `?${s}` : "";
}

/* ------------------------------------------------- readable text, always */

/** Black or white, whichever reads better on `bg`. */
export function bestOn(bg: string): string {
  return contrast("#000000", bg) >= contrast("#ffffff", bg) ? "#000000" : "#ffffff";
}

/** A colour moved just far enough towards black or white to reach `ratio` on `bg`. */
export function readable(fg: string, bg: string, ratio: number): string {
  return contrast(fg, bg) >= ratio ? fg : reachContrast(fg, bg, ratio, bestOn(bg));
}

/** The book's own text colours. Prose, folios, notices and the fictional
    labels use these, so they stay readable with any palette; the swatches,
    specimens and artwork keep the colours exactly as chosen. */
export function textColours(p: Palette): { ink: string; ink2: string; accent: string } {
  return { ink: readable(p.ink, p.paper, 7), ink2: readable(p.ink2, p.paper, 4.6), accent: readable(p.accent, p.paper, 4.5) };
}

/* ------------------------------------------------- contrast correction */

/** The pairs a customised palette can break (the rest are derived to pass). */
export function failingPairs(p: Palette): Pair[] {
  return contrastPairs(p).filter((x) => x.ratio < x.need);
}

/** Moves the chosen colours the least distance that makes every pair pass:
    Spruce towards black or white for 7:1 on Snow; Lingonberry towards Spruce
    for 4.5:1 on Snow and 3:1 on Birch; Birch towards Snow for 4.5:1 under
    Spruce. Hue is kept as far as the targets allow. */
export function correctContrast(cfg: KitConfig): KitConfig {
  const paper = `#${cfg.paper}`;
  const ink = readable(`#${cfg.ink}`, paper, 7.05);
  let board = `#${cfg.board}`;
  if (contrast(ink, board) < 4.55) board = reachContrast(board, ink, 4.55, paper);
  if (contrast(ink, board) < 4.55) board = reachContrast(board, ink, 4.55, bestOn(ink));
  let accent = `#${cfg.accent}`;
  if (contrast(accent, paper) < 4.55) accent = reachContrast(accent, paper, 4.55, ink);
  if (contrast(accent, board) < 3.05) accent = reachContrast(accent, board, 3.05, ink);
  const next = { ...cfg, ink: ink.slice(1), board: board.slice(1), accent: accent.slice(1) };
  // Frost is derived from paper and ink; if text on it still fails, darken the ink further.
  const pal = derivePalette(next);
  if (contrast(pal.ink, pal.frost) < 4.5) next.ink = reachContrast(pal.ink, pal.frost, 4.55, bestOn(pal.frost)).slice(1);
  return next;
}

/* ------------------------------------------------- palette import
   ?import= (see ../palette-import.ts). Halvarre is one ink, one paper, one
   red and a material, so the five roles map like this:
     paper   -> Snow (surface)
     ink     -> Spruce (ink)
     primary -> Lingonberry (accent), the palette's main colour
     accent  -> Lingonberry (accent), only when no primary is given; with a
                primary present, accent is not used (one colour only)
     neutral -> Birch (material)
   Lichen, Frost, Polar night and the on-dark colours are re-derived, and the
   contrast check runs on the result as on any other edit. */

export function mapImport(r: ImportedPalette): { patch: Partial<Pick<KitConfig, "paper" | "ink" | "accent" | "board">>; mapping: ImportMapping[] } {
  const patch: Partial<Pick<KitConfig, "paper" | "ink" | "accent" | "board">> = {};
  const mapping: ImportMapping[] = [];
  if (r.paper) {
    patch.paper = r.paper;
    mapping.push({ role: "paper", hex: r.paper, to: "Snow" });
  }
  if (r.ink) {
    patch.ink = r.ink;
    mapping.push({ role: "ink", hex: r.ink, to: "Spruce" });
  }
  if (r.primary) {
    patch.accent = r.primary;
    mapping.push({ role: "primary", hex: r.primary, to: "Lingonberry" });
  }
  if (r.accent) {
    if (!r.primary) patch.accent = r.accent;
    mapping.push({ role: "accent", hex: r.accent, to: r.primary ? null : "Lingonberry" });
  }
  if (r.neutral) {
    patch.board = r.neutral;
    mapping.push({ role: "neutral", hex: r.neutral, to: "Birch" });
  }
  return { patch, mapping };
}
