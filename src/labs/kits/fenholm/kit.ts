/* Copyright (c) 2026 Ascervon. Fictional demonstration brand assets. Not licensed under MIT; terms of use are proposed and pending legal review. Code in other files is MIT.
 *
 * Fenholm brand kit (K3): customiser state, presets and the text exports
 * (DTCG 2025.10 tokens, CSS custom properties, README and licences).
 * Fictional brand · example by Ascervon Labs. The token rules themselves
 * live in the example website's tokens.ts, so the kit and the site can never
 * disagree. */

import { contrast, cssText, deriveTokens, ensureContrast, hexToRgb, sanitiseInput, type TokenInput, type Tokens } from "@/labs/sites/fenholm/tokens";
import type { ImportMapping, ImportedPalette } from "../palette-import";

export const NOTICE = "Fictional brand · example by Ascervon Labs";
export const VERSION = "0.2.0";

/** URL state: short keys, every value a primitive (see _site/url-state.ts). */
export type KitState = { p: string; i: string; a: string; c: string; w: number; g: number; r: number; b: number; pen: number };

export const DEFAULT_STATE: KitState = { p: "f3f2ee", i: "16181a", a: "c8452f", c: "a7a39b", w: 68, g: 520, r: 1.25, b: 17, pen: 1.3 };

export const PRESETS: { id: string; name: string; note: string; state: Pick<KitState, "p" | "i" | "a" | "c"> }[] = [
  { id: "survey", name: "Survey", note: "The identity as drawn", state: { p: "f3f2ee", i: "16181a", a: "c8452f", c: "a7a39b" } },
  { id: "night", name: "Night sheet", note: "Ink as the ground, for screens and signs", state: { p: "17191b", i: "ecebe6", a: "e0674f", c: "5c5f62" } },
  { id: "tracing", name: "Tracing paper", note: "A cooler sheet and a deeper red", state: { p: "eceae4", i: "1c2326", a: "a63c2a", c: "989d9a" } },
  { id: "pencil", name: "Pencil", note: "Softer ink, ochre instead of red", state: { p: "f6f3ec", i: "2b2c2e", a: "b0651e", c: "b7b0a3" } },
];

const HEX6 = /^[0-9a-f]{6}$/i;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));

/** Clamps a state read from a link, so a crafted URL can only select allowed values. */
export function acceptState(s: KitState): KitState {
  const hex = (v: string, d: string) => (HEX6.test(v.replace(/^#/, "")) ? v.replace(/^#/, "").toLowerCase() : d);
  return {
    p: hex(s.p, DEFAULT_STATE.p),
    i: hex(s.i, DEFAULT_STATE.i),
    a: hex(s.a, DEFAULT_STATE.a),
    c: hex(s.c, DEFAULT_STATE.c),
    w: Math.round(clamp(s.w, 62, 100)),
    g: Math.round(clamp(s.g, 300, 700) / 10) * 10,
    r: [1.2, 1.25, 1.333].includes(s.r) ? s.r : DEFAULT_STATE.r,
    b: Math.round(clamp(s.b, 15, 19)),
    pen: Math.round(clamp(s.pen, 0.9, 1.8) * 10) / 10,
  };
}

export function inputFrom(s: KitState): TokenInput {
  return sanitiseInput({ paper: `#${s.p}`, ink: `#${s.i}`, accent: `#${s.a}`, concrete: `#${s.c}`, displayWidth: s.w, displayWeight: s.g, scaleRatio: s.r, baseSize: s.b });
}

export function tokensFrom(s: KitState): Tokens {
  return deriveTokens(inputFrom(s));
}

export function isDefault(s: KitState): boolean {
  return (Object.keys(DEFAULT_STATE) as (keyof KitState)[]).every((k) => s[k] === DEFAULT_STATE[k]);
}

/** Query string the example website's TokenBridge understands. */
export function siteQuery(s: KitState): string {
  if (isDefault(s)) return "";
  const q = new URLSearchParams({ "fh-paper": s.p, "fh-ink": s.i, "fh-accent": s.a, "fh-concrete": s.c, "fh-wdth": String(s.w), "fh-wght": String(s.g), "fh-ratio": String(s.r), "fh-base": String(s.b) });
  return `?${q.toString()}`;
}

/* ---------- palette import (?import=, see ../palette-import.ts) ----------
   Fenholm is ink, paper and one colour, so the five roles map like this:
     paper   -> Paper (p)
     ink     -> Ink (i)
     primary -> Survey red (a), the palette's main colour
     accent  -> Survey red (a), only when no primary is given; with a
                primary present, accent is not used (one colour only)
     neutral -> Concrete (c)
   Graphite, red text and red on ink are then re-derived by tokens.ts, and
   the customiser's contrast check runs on the result as on any other edit. */

export function mapImport(r: ImportedPalette): { patch: Partial<Pick<KitState, "p" | "i" | "a" | "c">>; mapping: ImportMapping[] } {
  const patch: Partial<Pick<KitState, "p" | "i" | "a" | "c">> = {};
  const mapping: ImportMapping[] = [];
  if (r.paper) {
    patch.p = r.paper;
    mapping.push({ role: "paper", hex: r.paper, to: "Paper" });
  }
  if (r.ink) {
    patch.i = r.ink;
    mapping.push({ role: "ink", hex: r.ink, to: "Ink" });
  }
  if (r.primary) {
    patch.a = r.primary;
    mapping.push({ role: "primary", hex: r.primary, to: "Survey red" });
  }
  if (r.accent) {
    if (!r.primary) patch.a = r.accent;
    mapping.push({ role: "accent", hex: r.accent, to: r.primary ? null : "Survey red" });
  }
  if (r.neutral) {
    patch.c = r.neutral;
    mapping.push({ role: "neutral", hex: r.neutral, to: "Concrete" });
  }
  return { patch, mapping };
}

/** An ink for the fictional notices that always reads on the sheet, whatever the customiser chose. */
export function noticeInk(t: Tokens): string {
  if (contrast(t.ink, t.paper) >= 7) return t.ink;
  const toward = contrast("#000000", t.paper) >= contrast("#ffffff", t.paper) ? "#000000" : "#ffffff";
  return ensureContrast(t.ink, t.paper, 7, toward);
}

/* ---------- contrast pairs (WCAG 2) ---------- */

export type Pair = { fg: string; bg: string; fgName: string; bgName: string; ratio: number; use: string; need: number };

export function contrastPairs(t: Tokens): Pair[] {
  const pair = (fgName: string, fg: string, bgName: string, bg: string, use: string, need: number): Pair => ({ fg, bg, fgName, bgName, ratio: contrast(fg, bg), use, need });
  return [
    pair("Ink", t.ink, "Paper", t.paper, "All text and linework", 4.5),
    pair("Graphite", t.graphite, "Paper", t.paper, "Secondary text, captions", 4.5),
    pair("Red, text", t.accentText, "Paper", t.paper, "Red text and buttons on paper", 4.5),
    pair("Survey red", t.accent, "Paper", t.paper, "Marks, section lines, new work (graphics)", 3),
    pair("Ink", t.ink, "Tracing", t.tracing, "Text on panels", 4.5),
    pair("Paper", t.paper, "Ink", t.ink, "Reversed text", 4.5),
    pair("Red, reversed", t.accentOnInk, "Ink", t.ink, "Red text on ink", 4.5),
    pair("Concrete", t.concrete, "Paper", t.paper, "Hatching and rules only, never text", 1),
  ];
}

export function grade(ratio: number): string {
  if (ratio >= 7) return "AAA";
  if (ratio >= 4.5) return "AA";
  if (ratio >= 3) return "AA large text and graphics";
  return "Below 3:1, decorative only";
}

/* ---------- DTCG 2025.10 ---------- */

const color = (hex: string, description: string) => {
  const [r, g, b] = hexToRgb(hex).map((v) => Math.round((v / 255) * 10000) / 10000);
  return { $value: { colorSpace: "srgb", components: [r, g, b], alpha: 1, hex }, $description: description };
};
const px = (value: number) => ({ value: Math.round(value * 100) / 100, unit: "px" });

export function tokensJson(t: Tokens): string {
  const size: Record<string, unknown> = { $type: "dimension" };
  const typography: Record<string, unknown> = { $type: "typography" };
  for (const s of t.scale) {
    size[s.name] = { $value: px(s.px), $description: s.use };
    const display = s.px >= 24;
    typography[s.name] = {
      $value: {
        fontFamily: display ? "{font.display}" : s.name === "body" || s.name === "lead" ? "{font.text}" : "{font.display}",
        fontSize: `{size.${s.name}}`,
        fontWeight: display ? "{fontWeight.display}" : "{fontWeight.text}",
        letterSpacing: px(s.tracking * s.px),
        lineHeight: s.lineHeight,
      },
      $description: s.use,
    };
  }
  const doc = {
    $description: `Fenholm design tokens, v${VERSION}. ${NOTICE}: Fenholm is not a real practice and these marks may not be used as the identity of a real business. Tokens: MIT licence, Copyright (c) 2026 Ascervon. Brand assets: proposed terms, pending legal review (see LICENSE.txt).`,
    $extensions: {
      "com.ascervon.labs": { kit: "K3", name: "Fenholm", fictional: true, version: VERSION, archivoWidthAxis: t.displayWidth, source: "https://ascervon.com/labs" },
    },
    color: {
      $type: "color",
      paper: color(t.paper, "Architectural white: the sheet, every background"),
      ink: color(t.ink, "Drawing ink: text, linework, poché"),
      accent: color(t.accent, "Survey red: red-line boundary, section marks, new work, one action per view. Graphics and large text only."),
      concrete: color(t.concrete, "Concrete: hatching, rules and tone. Never text."),
      graphite: color(t.graphite, "Derived: ink mixed towards paper to 6:1. Secondary text."),
      tracing: color(t.tracing, "Derived: paper with a trace of ink. Panels and hover."),
      rule: color(t.rule, "Derived: hairline rules between rows."),
      glass: color(t.glass, "Derived: glazing tone in drawings."),
      "accent-text": color(t.accentText, "Derived: survey red deepened to 4.5:1 on paper, for red text and buttons."),
      "accent-on-ink": color(t.accentOnInk, "Derived: survey red lightened to 4.5:1 on ink."),
    },
    font: {
      $type: "fontFamily",
      display: { $value: ["Archivo", "Arial Narrow", "sans-serif"], $description: "Archivo (SIL OFL 1.1), narrow widths, for display, interface and annotation" },
      text: { $value: ["Archivo", "Arial Narrow", "sans-serif"], $description: "Archivo at width 90 for running interface text" },
      essay: { $value: ["Newsreader", "Georgia", "serif"], $description: "Newsreader (SIL OFL 1.1) for essays and project narratives" },
    },
    fontWeight: {
      $type: "fontWeight",
      display: { $value: t.displayWeight },
      text: { $value: 420 },
    },
    fontWidth: {
      $type: "number",
      display: { $value: t.displayWidth, $description: "Archivo wdth axis for display type (62 to 100)" },
      text: { $value: 90, $description: "Archivo wdth axis for interface text" },
      annotation: { $value: 82, $description: "Archivo wdth axis for labels and drawing annotation" },
    },
    size,
    typography,
    space: {
      $type: "dimension",
      ...Object.fromEntries([4, 8, 12, 16, 24, 32, 48, 72, 96, 144].map((v, i) => [String(i + 1), { $value: px(v) }])),
    },
    pen: {
      $type: "dimension",
      $description: "Line weights for drawings, in screen pixels (non-scaling)",
      hair: { $value: px(0.5), $description: "Hatching, dimension lines, beyond" },
      thin: { $value: px(0.8), $description: "Seen edges, glazing" },
      medium: { $value: px(1.2), $description: "Door leaves, dimension ticks" },
      heavy: { $value: px(2), $description: "Ground line, sheet borders" },
    },
    motion: {
      duration: { $type: "duration", $value: { value: 1500, unit: "ms" }, $description: "Exploded axonometric settling into place" },
      ease: { $type: "cubicBezier", $value: [0.2, 0.75, 0.15, 1] },
    },
  };
  return JSON.stringify(doc, null, 2) + "\n";
}

export function tokensCss(t: Tokens): string {
  return `/* Fenholm design tokens v${VERSION} as CSS custom properties.
   ${NOTICE}. Fenholm is not a real practice; the marks may not be used
   as the identity of a real business.
   MIT licence · Copyright (c) 2026 Ascervon.
   Fonts: Archivo and Newsreader (SIL OFL 1.1), see fonts/OFL.txt. */

${cssText(t)}
:root {
  --fh-sans: "Archivo", "Arial Narrow", ui-sans-serif, system-ui, sans-serif;
  --fh-serif: "Newsreader", "Iowan Old Style", Georgia, serif;
}
`;
}

export const LICENCE_TEXT = `Fenholm brand kit (K3) · ${NOTICE}

Fenholm is a fictional architecture practice made by Ascervon Labs as an
example of a complete identity system. It is not client work, not a case
study and not a real business. The name was checked only by preliminary web
research on name and visual similarity (15 December 2026); that is
not a trademark clearance.

BRAND ASSETS (marks, drawings, layouts, applications, guidelines)
Proposed terms, pending legal review:
- You may use and adapt them, including commercially, for example as a
  reference for your own identity or drawing system.
- You may not redistribute or resell the unchanged assets.
- You may not use the Fenholm name, wordmark or mark as the identity of a
  real business, product or practice, or present the kit as client work.
- Keep the fictional notice on copies you share.
These are not Creative Commons terms. A CC BY licence would allow anyone to
redistribute and sell unchanged copies, which these terms do not.

CODE AND TOKENS
The design tokens (fenholm.tokens.json) and CSS (fenholm.css) are under
the MIT licence (below).

FONTS
Archivo and Newsreader are licensed under the SIL Open Font License 1.1
(fonts/OFL.txt). They are included unmodified.

MIT LICENCE (tokens and CSS)
Copyright (c) 2026 Ascervon

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`;

export function readme(t: Tokens, custom: boolean): string {
  return `FENHOLM · Identity kit v${VERSION}
${NOTICE}

${custom ? "This copy was exported with customised settings from the kit page.\n" : ""}Contents
  tokens/fenholm.tokens.json     Design tokens, DTCG format 2025.10
  tokens/fenholm.css             The same tokens as CSS custom properties
  marks/                         Mark, wordmark and lockup, light and dark (SVG)
  applications/                  The launch campaign, all SVG at real size:
                                 business card front and back (85 x 55 mm, 3 mm bleed),
                                 letterhead (A4), compliments slip (210 x 99 mm),
                                 drawing tube wrap label (263 x 110 mm) and elevation,
                                 drawing sheet with title block (A3), site hoarding
                                 (2440 x 1220 mm), site board (1200 x 900 mm),
                                 social posts (1080 x 1080, 1080 x 1350)
  drawings/                      Four Yards: plan, section, elevation, axonometric (SVG)
  fonts/                         Archivo and Newsreader (woff2) with OFL.txt
  LICENSE.txt                    Proposed terms, pending legal review, for the brand assets; MIT for tokens and CSS

Palette
  Paper     ${t.paper}   the sheet
  Ink       ${t.ink}   text and linework (${contrast(t.ink, t.paper).toFixed(2)}:1 on paper)
  Red       ${t.accent}   marks and new work (${contrast(t.accent, t.paper).toFixed(2)}:1 on paper, graphics only)
  Red text  ${t.accentText}   red text (${contrast(t.accentText, t.paper).toFixed(2)}:1 on paper)
  Concrete  ${t.concrete}   hatching and rules, never text

Type
  Archivo, width ${t.displayWidth}, weight ${t.displayWeight} for display; Newsreader for essays.
  Scale ratio ${t.scaleRatio} from a ${t.baseSize}px base.

SVG files set text in Archivo; install the fonts in fonts/ to see them as drawn.
The wordmark and mark are geometry and need no font.

Guidelines: open the kit page and choose "Print or save as PDF".
More: https://ascervon.com/labs
`;
}
