/* Copyright (c) 2026 Ascervon. Fictional demonstration brand assets. Not licensed under MIT; terms of use are proposed and pending legal review. Code in other files is MIT.
   Halvarre kit: the wordmark and the mark, drawn as geometry (no font).
   Fictional brand · example by Ascervon Labs. The marks may not be used as
   the identity of a real business or product.

   The wordmark is a wide, light capital with Didone-like contrast: stems and
   the thick diagonals are 7 units, horizontals are hairlines of 3.2, on a cap
   height of 100 (a heavier "small" cut serves sizes under 30 mm). The two As
   have no crossbar, so the middle of the name reads as a peak, its reflection
   and a second peak: Λ V Λ. The mark takes the peak, sets it on a horizon and
   draws the reflection as ripples, inside a ring with a north tick. */

const CAP = 100;

type Glyph = { w: number; d: string };
type Cut = { stem: number; hair: number; thin: number; thick: number; leg: number };

/** Two cuts: "display" for 30 mm / 160 px and up, "small" with heavier hairlines below that. */
export const CUTS: Record<"display" | "small", Cut> = {
  display: { stem: 7, hair: 3.2, thin: 3.6, thick: 7.9, leg: 8.4 },
  small: { stem: 9, hair: 5.8, thin: 6, thick: 10, leg: 10.6 },
};

const r = (n: number) => Math.round(n * 100) / 100;
const rect = (x: number, y: number, w: number, h: number) => `M${r(x)} ${r(y)}h${r(w)}v${r(h)}h${r(-w)}z`;
const poly = (pts: [number, number][]) => `M${pts.map(([x, y]) => `${r(x)} ${r(y)}`).join("L")}z`;

/** A crossbarless A: thin left leg, thick right leg, flat apex. */
function peak(w: number, thin: number, thick: number, flat: number, h = CAP): [number, number][] {
  const k = w / 2 - flat / 2;
  const s = (w - thick - thin) / (2 * k);
  return [
    [0, h],
    [k, 0],
    [w - k, 0],
    [w, h],
    [w - thick, h],
    [thin + s * k, h - h * s],
    [thin, h],
  ];
}

const A_W = 88;
const BAR = 47;

function glyphs(c: Cut): Record<string, Glyph> {
  const { stem, hair, thin, thick, leg } = c;
  const a = peak(A_W, thin, thick, 4.5);
  return {
    H: { w: 76, d: rect(0, 0, stem, CAP) + rect(76 - stem, 0, stem, CAP) + rect(stem, BAR, 76 - 2 * stem, hair) },
    A: { w: A_W, d: poly(a) },
    L: { w: 58, d: rect(0, 0, stem, CAP) + rect(0, CAP - hair, 58, hair) },
    // V is the A turned through 180 degrees: thick left leg, thin right leg.
    V: { w: A_W, d: poly(a.map(([x, y]) => [A_W - x, CAP - y] as [number, number])) },
    R: {
      w: 70,
      d:
        rect(0, 0, stem, CAP) +
        // bowl: outer contour minus an inner ellipse, so it is thick on the right
        `M${stem} 0H37A27 27.5 0 0 1 37 55H${stem}V${r(55 - hair)}H37A${r(27 - stem - 0.4)} ${r(27.5 - hair)} 0 0 0 37 ${hair}H${stem}z` +
        poly([
          [38.4 - leg, 52.5],
          [38.4, 52.5],
          [70, CAP],
          [70 - leg, CAP],
        ]),
    },
    E: { w: 60, d: rect(0, 0, stem, CAP) + rect(0, 0, 60, hair) + rect(0, BAR, 52, hair) + rect(0, CAP - hair, 60, hair) },
  };
}

const WORD = "HALVARRE";
// Optical spacing per pair (left edge of next box minus right edge of this box).
const PAIRS: Record<string, number> = { HA: 16, AL: 14, LV: -10, VA: -19, AR: 16, RR: 18, RE: 20 };
const gap = (i: number) => (i < WORD.length - 1 ? (PAIRS[WORD[i] + WORD[i + 1]] ?? 18) : 0);

function layout(c: Cut): { d: string; width: number } {
  const g = glyphs(c);
  let x = 0;
  const parts: string[] = [];
  for (let i = 0; i < WORD.length; i++) {
    parts.push(`<path transform="translate(${r(x)} 0)" d="${g[WORD[i]].d}"/>`);
    x += g[WORD[i]].w + gap(i);
  }
  return { d: parts.join(""), width: r(x) };
}

const LAID = { display: layout(CUTS.display), small: layout(CUTS.small) };

/** Each letter's box in wordmark units, for construction drawings. */
export function glyphBoxes(): { ch: string; x: number; w: number }[] {
  const g = glyphs(CUTS.display);
  let x = 0;
  return WORD.split("").map((ch, i) => {
    const box = { ch, x, w: g[ch].w };
    x += g[ch].w + gap(i);
    return box;
  });
}

export const STROKES = { stem: CUTS.display.stem, hair: CUTS.display.hair, cap: CAP, crossbar: BAR };
/** Wordmark advance width in wordmark units (cap height = 100). */
export const WORDMARK_W = LAID.display.width;
export const WORDMARK_H = CAP;
/** Clear space: the cap height of the wordmark on every side ("1 H"). */
export const CLEAR = CAP;
/** Minimum sizes, as wordmark widths. */
export const MIN = { displayPx: 160, displayMm: 30, smallPx: 88, smallMm: 16, markPx: 24, markMm: 7 };

/** The wordmark as an SVG group at (x, y) scaled to `height` (cap height).
    The small cut is chosen automatically when `small` is true. */
export function wordmarkGroup(x: number, y: number, height: number, fill: string, small = false): string {
  const s = height / CAP;
  return `<g transform="translate(${r(x)} ${r(y)}) scale(${s.toFixed(5)})" fill="${fill}">${(small ? LAID.small : LAID.display).d}</g>`;
}

/** The mark's parts as paths in its own 100-unit square, for construction
    drawings: ring (centre 50, 50, radius 45.6, stroke 2.6), north tick
    (2.6 × 10), peak (50 wide, 28 high, legs 2.6 and 5, flat apex 3.4),
    horizon (74 × 1.8 at 50) and five ripples (1.8 thick, 5.2 apart). */
export function markGeometry(): { ring: { cx: number; cy: number; r: number; stroke: number }; tick: string; peak: string; horizon: string; ripples: string[] } {
  const W = 50;
  const peakPts = peak(W, 2.6, 5, 3.4, 28).map(([px, py]) => [50 - W / 2 + px, 22 + py] as [number, number]);
  const ripples = [54.2, 59.4, 64.6, 69.8, 75].map((yy, i) => {
    const half = (W / 2) * ((78 - yy) / 28) + 1.2;
    const shift = i % 2 ? 1.4 : -1.4;
    return rect(50 - half + shift, yy - 0.9, half * 2, 1.8);
  });
  return { ring: { cx: 50, cy: 50, r: 45.6, stroke: 2.6 }, tick: "M48.7 0h2.6v10h-2.6z", peak: poly(peakPts), horizon: "M13 49.1h74v1.8H13z", ripples };
}

/** The wordmark's glyph outlines (display cut), as one path string of positioned glyphs. */
export function wordmarkPaths(): string {
  return LAID.display.d;
}

/** The mark (100 × 100 units): a ring with a north tick; inside, a peak on the
    horizon and its reflection drawn as five ripples that shorten with depth. */
export function markGroup(x: number, y: number, size: number, ink: string, opts: { accent?: string; ring?: boolean } = {}): string {
  const s = size / 100;
  const W = 50;
  const peakPts = peak(W, 2.6, 5, 3.4, 28).map(([px, py]) => [50 - W / 2 + px, 22 + py] as [number, number]);
  const ripples: string[] = [];
  const ys = [54.2, 59.4, 64.6, 69.8, 75];
  ys.forEach((yy, i) => {
    const half = (W / 2) * ((78 - yy) / 28) + 1.2;
    const shift = i % 2 ? 1.4 : -1.4;
    ripples.push(rect(50 - half + shift, yy - 0.9, half * 2, 1.8));
  });
  const ring = opts.ring === false ? "" : `<circle cx="50" cy="50" r="45.6" fill="none" stroke="${ink}" stroke-width="2.6"/><path d="M48.7 0h2.6v10h-2.6z" fill="${ink}"/>`;
  return (
    `<g transform="translate(${r(x)} ${r(y)}) scale(${s.toFixed(5)})">` +
    ring +
    `<path d="${poly(peakPts)}" fill="${ink}"/>` +
    `<path d="M13 49.1h74v1.8H13z" fill="${ink}"/>` +
    `<path d="${ripples.join("")}" fill="${opts.accent ?? ink}"/>` +
    `</g>`
  );
}

type SvgOpts = { title: string; desc?: string; bg?: string; width?: string; height?: string };

export function svgDoc(viewW: number, viewH: number, body: string, o: SvgOpts): string {
  const size = o.width ? ` width="${o.width}" height="${o.height}"` : "";
  const bg = o.bg ? `<rect width="${r(viewW)}" height="${r(viewH)}" fill="${o.bg}"/>` : "";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r(viewW)} ${r(viewH)}"${size} role="img" aria-label="${esc(o.title)}">` +
    `<title>${esc(o.title)}</title>` +
    (o.desc ? `<desc>${esc(o.desc)}</desc>` : "") +
    bg +
    body +
    `</svg>`
  );
}

export function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const NOTE = "Fictional brand · example by Ascervon Labs. Not for use as the identity of a real business.";

/** Exportable wordmark with clear space (1 H on every side). */
export function wordmarkSvg(fill: string, bg?: string, small = false): string {
  const pad = CLEAR;
  return svgDoc(WORDMARK_W + pad * 2, CAP + pad * 2, wordmarkGroup(pad, pad, CAP, fill, small), {
    title: small ? "Halvarre wordmark, small cut (under 30 mm or 160 px)" : "Halvarre wordmark",
    desc: NOTE,
    bg,
    width: `${r((WORDMARK_W + pad * 2) / 4)}px`,
    height: `${r((CAP + pad * 2) / 4)}px`,
  });
}

/** Exportable mark with clear space (a quarter of its diameter). */
export function markSvg(ink: string, accent: string | undefined, bg?: string): string {
  return svgDoc(150, 150, markGroup(25, 25, 100, ink, { accent }), { title: "Halvarre mark", desc: NOTE, bg, width: "150px", height: "150px" });
}

/** Horizontal lockup: mark, then wordmark, aligned on the cap height. */
export function lockupSvg(ink: string, accent: string | undefined, bg?: string): string {
  const cap = 100;
  const markSize = 240;
  const gap = 80;
  const w = markSize + gap + WORDMARK_W * (cap / CAP);
  const pad = 100;
  const body = markGroup(pad, pad, markSize, ink, { accent }) + wordmarkGroup(pad + markSize + gap, pad + (markSize - cap) / 2, cap, ink);
  return svgDoc(w + pad * 2, markSize + pad * 2, body, { title: "Halvarre lockup", desc: NOTE, bg, width: `${r((w + pad * 2) / 4)}px`, height: `${r((markSize + pad * 2) / 4)}px` });
}
