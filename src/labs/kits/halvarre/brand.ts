/* MIT licence · Copyright (c) 2026 Ascervon
   Halvarre kit: the identity's data and rules in one place. Every page view,
   application, guideline and export is generated from a `KitConfig`, so a
   customised palette or type setting reaches all of them at once.
   Halvarre is a FICTIONAL brand, an example by Ascervon Labs. Products,
   formulas and batch numbers below are example data, not real products. */

import { contrast, hexToOklch, mix, normHex, oklchToHex, reachContrast } from "./color";

export const FICTIONAL_LINE = "Fictional brand · example by Ascervon Labs";
export const KIT_VERSION = "0.1.0";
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

export type Preset = { id: string; name: string; note: string; ink: string; paper: string; accent: string; board: string };

export const PRESETS: Preset[] = [
  { id: "winter", name: "Winter light", note: "The house palette: snow, spruce, lingonberry, birch", ink: "23362f", paper: "f4f4f1", accent: "9e2a3a", board: "d8cdb8" },
  { id: "polar", name: "Polar night", note: "The dark edition for the winter batch", ink: "e8eae5", paper: "17221e", accent: "e08a93", board: "2c3b35" },
  { id: "thaw", name: "Thaw", note: "Warmer paper and bark ink for spring", ink: "2e2b25", paper: "f6f2ea", accent: "8c4a1c", board: "e3d5ba" },
];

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
  const roles: Role[] = [
    { id: "snow", name: "Snow", hex: paper, role: "Surface", usage: "Paper, labels, screens. The field everything sits in." },
    { id: "spruce", name: "Spruce", hex: ink, role: "Ink", usage: "Type, wordmark, rules. One ink for nearly everything." },
    { id: "lingonberry", name: "Lingonberry", hex: accent, role: "Accent", usage: "The ingredient count and one mark per surface. Never a background for text blocks." },
    { id: "birch", name: "Birch", hex: board, role: "Material", usage: "Carton board, shelf cards, wooden caps. Uncoated, unbleached in feel." },
    { id: "lichen", name: "Lichen", hex: ink2, role: "Secondary ink", usage: "Captions, ingredient roles, metadata. Derived from Spruce to reach 4.6:1 on Snow." },
    { id: "frost", name: "Frost", hex: frost, role: "Glass", usage: "The frosted bottle and cold-light studies. Not for type." },
    { id: "night", name: "Polar night", hex: night, role: "Dark surface", usage: "Night edition, dark marks, film titles." },
  ];
  return { paper, ink, ink2, line, accent, board, boardInk, frost, night, onNight, accentOnNight, roles };
}

export type Pair = { fg: string; bg: string; fgName: string; bgName: string; ratio: number; use: string; need: number };

export function contrastPairs(p: Palette): Pair[] {
  const pairs: Omit<Pair, "ratio">[] = [
    { fg: p.ink, bg: p.paper, fgName: "Spruce", bgName: "Snow", use: "Body text, wordmark", need: 7 },
    { fg: p.ink2, bg: p.paper, fgName: "Lichen", bgName: "Snow", use: "Captions, metadata", need: 4.5 },
    { fg: p.accent, bg: p.paper, fgName: "Lingonberry", bgName: "Snow", use: "Ingredient count, links", need: 4.5 },
    { fg: p.ink, bg: p.board, fgName: "Spruce", bgName: "Birch", use: "Carton type", need: 4.5 },
    { fg: p.accent, bg: p.board, fgName: "Lingonberry", bgName: "Birch", use: "Count on carton (large only)", need: 3 },
    { fg: p.onNight, bg: p.night, fgName: "Snow", bgName: "Polar night", use: "Dark marks, night edition", need: 7 },
    { fg: p.accentOnNight, bg: p.night, fgName: "Lingonberry (night)", bgName: "Polar night", use: "Accent on dark", need: 4.5 },
    { fg: p.ink, bg: p.frost, fgName: "Spruce", bgName: "Frost", use: "Type on frosted glass", need: 4.5 },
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
