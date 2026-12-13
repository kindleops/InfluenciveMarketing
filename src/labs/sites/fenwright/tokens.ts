/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Fenwright design tokens: the one source of truth for colour, type and
 * space on the Fenwright example website. Fictional brand · example by
 * Ascervon Labs.
 *
 * Four inputs (paper, ink, survey red, concrete) and four type settings are
 * chosen by a designer. Everything else is derived from them by rule, so a
 * new palette keeps its contrast promises: secondary text is mixed from ink
 * until it reaches 6:1 on paper, and the text version of the accent is mixed
 * until it reaches 4.5:1. The website applies these as CSS custom properties
 * (`cssVars`), and the brand kit's customiser calls the same functions.
 */

export type TokenInput = {
  /** Architectural white: the sheet. */
  paper: string;
  /** Drawing ink: text, linework, poché. */
  ink: string;
  /** Survey red: the red-line boundary, section marks, new work, one action per view. */
  accent: string;
  /** Concrete: hatching, rules and tone. Never text. */
  concrete: string;
  /** Archivo width axis for display type (62 to 100). */
  displayWidth: number;
  /** Archivo weight for display type (300 to 700). */
  displayWeight: number;
  /** Ratio of the type scale (1.2 to 1.333). */
  scaleRatio: number;
  /** Base text size in px (15 to 19). */
  baseSize: number;
};

export const defaultInput: TokenInput = {
  paper: "#f3f2ee",
  ink: "#16181a",
  accent: "#c8452f",
  concrete: "#a7a39b",
  displayWidth: 68,
  displayWeight: 520,
  scaleRatio: 1.25,
  baseSize: 17,
};

export type Tokens = TokenInput & {
  graphite: string;
  tracing: string;
  rule: string;
  glass: string;
  accentText: string;
  accentOnInk: string;
  scale: { step: number; name: string; px: number; lineHeight: number; tracking: number; use: string }[];
};

/* ---------- colour arithmetic (sRGB, WCAG 2 relative luminance) ---------- */

const HEX = /^#([0-9a-f]{6})$/i;

export function isHex(v: string): boolean {
  return HEX.test(v);
}

export function hexToRgb(hex: string): [number, number, number] {
  const m = HEX.exec(hex);
  if (!m) return [0, 0, 0];
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex([r, g, b]: [number, number, number]): string {
  return "#" + [r, g, b].map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("");
}

export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2 contrast ratio, 1 to 21. */
export function contrast(a: string, b: string): number {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

export function mix(a: string, b: string, t: number): string {
  const p = hexToRgb(a);
  const q = hexToRgb(b);
  return rgbToHex([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]);
}

/** Moves `fg` towards `toward` in small steps until it reaches `target` contrast on `bg`. */
export function ensureContrast(fg: string, bg: string, target: number, toward: string): string {
  let out = fg;
  for (let i = 1; i <= 40 && contrast(out, bg) < target; i++) out = mix(fg, toward, i / 40);
  return out;
}

/* ---------- derivation ---------- */

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));

/** Accepts any input, keeps only valid values, and fills the rest from the defaults. */
export function sanitiseInput(raw: Partial<Record<keyof TokenInput, unknown>>): TokenInput {
  const pick = (k: "paper" | "ink" | "accent" | "concrete") => (typeof raw[k] === "string" && isHex(raw[k] as string) ? (raw[k] as string).toLowerCase() : defaultInput[k]);
  return {
    paper: pick("paper"),
    ink: pick("ink"),
    accent: pick("accent"),
    concrete: pick("concrete"),
    displayWidth: Math.round(clamp(Number(raw.displayWidth ?? defaultInput.displayWidth), 62, 100)),
    displayWeight: Math.round(clamp(Number(raw.displayWeight ?? defaultInput.displayWeight), 300, 700)),
    scaleRatio: Math.round(clamp(Number(raw.scaleRatio ?? defaultInput.scaleRatio), 1.2, 1.333) * 1000) / 1000,
    baseSize: Math.round(clamp(Number(raw.baseSize ?? defaultInput.baseSize), 15, 19)),
  };
}

const STEPS: { step: number; name: string; use: string }[] = [
  { step: -2, name: "note", use: "Drawing annotation, captions, schedule labels" },
  { step: -1, name: "small", use: "Secondary text, navigation" },
  { step: 0, name: "body", use: "Running text" },
  { step: 1, name: "lead", use: "Introductions, schedule values" },
  { step: 2, name: "h4", use: "Small headings" },
  { step: 3, name: "h3", use: "Section headings" },
  { step: 5, name: "h2", use: "Page headings" },
  { step: 8, name: "h1", use: "Sheet titles" },
];

export function deriveTokens(input: TokenInput = defaultInput): Tokens {
  const darkPaper = luminance(input.paper) < luminance(input.ink);
  const away = darkPaper ? "#ffffff" : "#000000";
  const graphite = ensureContrast(mix(input.ink, input.paper, 0.42), input.paper, 6, input.ink);
  const accentText = ensureContrast(input.accent, input.paper, 4.5, darkPaper ? "#ffffff" : input.ink);
  const accentOnInk = ensureContrast(input.accent, input.ink, 4.5, darkPaper ? away : input.paper);
  const scale = STEPS.map(({ step, name, use }) => {
    const px = Math.round(input.baseSize * input.scaleRatio ** step * 10) / 10;
    return {
      step,
      name,
      use,
      px,
      lineHeight: px >= 40 ? 1.02 : px >= 24 ? 1.15 : px >= input.baseSize ? 1.5 : 1.4,
      tracking: px >= 40 ? -0.02 : px < input.baseSize ? 0.01 : 0,
    };
  });
  return {
    ...input,
    graphite,
    tracing: mix(input.paper, input.ink, 0.055),
    rule: mix(input.paper, input.ink, 0.22),
    glass: mix(input.paper, input.concrete, 0.38),
    accentText,
    accentOnInk,
    scale,
  };
}

export const tokens: Tokens = deriveTokens(defaultInput);

/** CSS custom properties for a root element (`style={cssVars(tokens)}`). */
export function cssVars(t: Tokens): Record<string, string> {
  const vars: Record<string, string> = {
    "--fw-paper": t.paper,
    "--fw-ink": t.ink,
    "--fw-accent": t.accent,
    "--fw-concrete": t.concrete,
    "--fw-graphite": t.graphite,
    "--fw-tracing": t.tracing,
    "--fw-rule": t.rule,
    "--fw-glass": t.glass,
    "--fw-accent-text": t.accentText,
    "--fw-accent-on-ink": t.accentOnInk,
    "--fw-display-wdth": String(t.displayWidth),
    "--fw-display-wght": String(t.displayWeight),
    "--fw-base": `${t.baseSize}px`,
  };
  for (const s of t.scale) {
    vars[`--fw-size-${s.name}`] = `${s.px}px`;
    vars[`--fw-lh-${s.name}`] = String(s.lineHeight);
  }
  return vars;
}

/** The same properties as a CSS rule, for export. */
export function cssText(t: Tokens, selector = ":root"): string {
  const lines = Object.entries(cssVars(t)).map(([k, v]) => `  ${k}: ${v};`);
  return `${selector} {\n${lines.join("\n")}\n}\n`;
}
