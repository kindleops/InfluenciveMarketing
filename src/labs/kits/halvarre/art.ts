/* Copyright (c) 2026 Ascervon. Fictional demonstration brand assets. Not licensed under MIT; terms of use are proposed and pending legal review. Code in other files is MIT.
   Halvarre kit: the label grid, the carton and the printed applications as
   SVG, in millimetres. The same builders draw the page previews and the
   exported files. Fictional brand · example by Ascervon Labs; products and
   formulas are example data.

   Label grid (40 × 64 mm): 3 mm margins, six columns with 1.6 mm gutters,
   five zones: A wordmark, B product, C count, D ingredients, E batch line. */

import { FICTIONAL_LINE, NUMBER_WORDS, product, type Fonts, type KitConfig, type Palette, type Product } from "./brand";
import { mix } from "./color";
import { esc, markGroup, svgDoc, wordmarkGroup, WORDMARK_W } from "./marks";

export type Ctx = { cfg: KitConfig; pal: Palette; f: Fonts; prod: Product };

export function ctx(cfg: KitConfig, pal: Palette, f: Fonts): Ctx {
  return { cfg, pal, f, prod: product(cfg) };
}

const n = (v: number) => (Math.round(v * 1000) / 1000).toString();

type T = { size: number; fill: string; fam: string; weight?: number; anchor?: "start" | "middle" | "end"; track?: number; fvs?: string; upper?: boolean; extra?: string };

export function text(x: number, y: number, s: string, o: T): string {
  const style = [`font-family:${o.fam}`, o.fvs && o.fvs !== "normal" ? `font-variation-settings:${o.fvs}` : ""].filter(Boolean).join(";");
  return (
    `<text x="${n(x)}" y="${n(y)}" font-size="${n(o.size)}" fill="${o.fill}"` +
    (o.weight ? ` font-weight="${o.weight}"` : "") +
    (o.anchor && o.anchor !== "start" ? ` text-anchor="${o.anchor}"` : "") +
    (o.track ? ` letter-spacing="${n(o.track)}"` : "") +
    ` style="${style}"${o.extra ?? ""}>${esc(o.upper ? s.toUpperCase() : s)}</text>`
  );
}

/** Label-style text: Archivo, light and wide, capitals, tracked. */
export function lab(c: Ctx, x: number, y: number, s: string, size: number, fill: string, anchor: T["anchor"] = "start"): string {
  return text(x, y, s, { size, fill, fam: c.f.sans, weight: c.cfg.lg, fvs: `'wdth' ${c.cfg.lw}`, track: (size * c.cfg.lt) / 100, upper: true, anchor });
}

/** Display-style text in the configured display face. */
export function disp(c: Ctx, x: number, y: number, s: string, size: number, fill: string, anchor: T["anchor"] = "start", weight?: number): string {
  return text(x, y, s, { size, fill, fam: c.f.display, weight: weight ?? c.cfg.dw, fvs: c.f.displayVar, anchor, track: c.cfg.disp === "wide" ? -size * 0.01 : -size * 0.012 });
}

export function serif(c: Ctx, x: number, y: number, s: string, size: number, fill: string, anchor: T["anchor"] = "start", weight = 400): string {
  return text(x, y, s, { size, fill, fam: c.f.serif, weight, anchor });
}

const hair = (x1: number, y1: number, x2: number, y2: number, stroke: string, w = 0.15) => `<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}" stroke="${stroke}" stroke-width="${n(w)}" fill="none"/>`;

/* ------------------------------------------------------------------ label */

export const LABEL = { w: 40, h: 64, bleed: 2, margin: 3, cols: 6, gutter: 1.6 };

export function labelColumns(): { x: number; w: number }[] {
  const { w, margin, cols, gutter } = LABEL;
  const cw = (w - margin * 2 - gutter * (cols - 1)) / cols;
  return Array.from({ length: cols }, (_, i) => ({ x: margin + i * (cw + gutter), w: cw }));
}

export const LABEL_ZONES = [
  { id: "A", name: "Wordmark", y0: 3, y1: 8.4, rule: "The wordmark spans the full measure. Nothing beside it." },
  { id: "B", name: "Product", y0: 10, y1: 15.2, rule: "Product name in the display face; its number in label type, set right." },
  { id: "C", name: "Count", y0: 16.6, y1: 34.2, rule: "The number of ingredients, in the accent, columns 1 to 3. Its words in columns 4 to 6." },
  { id: "D", name: "Ingredients", y0: 35.8, y1: 53.4, rule: "Every ingredient, one per line, in order of quantity. Index in column 1, name from column 2." },
  { id: "E", name: "Batch", y0: 55, y1: 61, rule: "Volume, batch and the fictional-brand line. Nothing else." },
];

/** Label artwork in label coordinates (0..40 × 0..64 mm), background to the bleed. */
export function labelArtwork(c: Ctx): string {
  const { w, h, bleed, margin } = LABEL;
  const { pal, prod } = c;
  const cols = labelColumns();
  const right = w - margin;
  const out: string[] = [];
  out.push(`<rect x="${-bleed}" y="${-bleed}" width="${w + bleed * 2}" height="${h + bleed * 2}" fill="${pal.paper}"/>`);
  out.push(wordmarkGroup(margin, 3.4, ((right - margin) * 100) / WORDMARK_W, pal.ink));
  out.push(hair(margin, 10, right, 10, pal.ink));
  out.push(disp(c, margin, 14.6, prod.name, c.cfg.disp === "wide" ? 2.9 : 3.5, pal.ink, "start", c.cfg.disp === "wide" ? Math.max(c.cfg.dw, 300) : 400));
  out.push(lab(c, right, 14.4, prod.no, 1.3, pal.ink2, "end"));
  const count = String(prod.ingredients.length);
  out.push(disp(c, margin - 0.6, 33.2, count, 22, pal.accent));
  out.push(lab(c, cols[3].x, 29.6, "Ingredients,", 1.2, pal.ink));
  out.push(lab(c, cols[3].x, 31.8, "each one", 1.2, pal.ink));
  out.push(lab(c, cols[3].x, 34, "named below", 1.2, pal.ink));
  out.push(hair(margin, 35.8, right, 35.8, pal.ink));
  const k = prod.ingredients.length;
  const step = Math.min(3, (52.6 - 39) / Math.max(1, k - 1));
  prod.ingredients.forEach((ing, i) => {
    const y = 39 + i * step;
    out.push(lab(c, margin, y, String(i + 1).padStart(2, "0"), 1.15, pal.ink2));
    out.push(serif(c, cols[1].x, y, ing.inci, 1.72, pal.ink));
  });
  out.push(hair(margin, 54.4, right, 54.4, pal.ink));
  out.push(lab(c, margin, 57, `${prod.volume} · ${prod.batch}`, 1.15, pal.ink));
  out.push(lab(c, right, 57, "Example data", 1.15, pal.ink2, "end"));
  out.push(lab(c, margin, 60.3, FICTIONAL_LINE, 0.9, pal.ink2));
  return out.join("");
}

/** The label grid overlay (columns and zones) in label coordinates. */
export function labelGridOverlay(stroke: string, fill: string): string {
  const cols = labelColumns();
  const out: string[] = [];
  for (const col of cols) out.push(`<rect x="${n(col.x)}" y="${LABEL.margin}" width="${n(col.w)}" height="${LABEL.h - LABEL.margin * 2}" fill="${fill}" fill-opacity="0.08"/>`);
  for (const z of LABEL_ZONES) {
    out.push(`<rect x="${LABEL.margin}" y="${n(z.y0)}" width="${LABEL.w - LABEL.margin * 2}" height="${n(z.y1 - z.y0)}" fill="none" stroke="${stroke}" stroke-width="0.12"/>`);
  }
  out.push(`<rect x="${LABEL.margin}" y="${LABEL.margin}" width="${LABEL.w - LABEL.margin * 2}" height="${LABEL.h - LABEL.margin * 2}" fill="none" stroke="${stroke}" stroke-width="0.12" stroke-dasharray="0.6 0.4"/>`);
  return out.join("");
}

const DIE = { cut: "#d0006f", fold: "#00a0c6", note: "#4a4f4c" };

function dimension(x1: number, y1: number, x2: number, y2: number, label: string, f: Fonts, vertical = false): string {
  const tick = 1.6;
  const lines = vertical
    ? `M${n(x1)} ${n(y1)}V${n(y2)}M${n(x1 - tick)} ${n(y1)}h${tick * 2}M${n(x1 - tick)} ${n(y2)}h${tick * 2}`
    : `M${n(x1)} ${n(y1)}H${n(x2)}M${n(x1)} ${n(y1 - tick)}v${tick * 2}M${n(x2)} ${n(y1 - tick)}v${tick * 2}`;
  const tx = vertical ? x1 - 2.4 : (x1 + x2) / 2;
  const ty = vertical ? (y1 + y2) / 2 : y1 - 1.8;
  const t = text(tx, ty, label, { size: 2.4, fill: DIE.note, fam: f.sans, anchor: "middle", extra: vertical ? ` transform="rotate(-90 ${n(tx)} ${n(ty)})"` : "" });
  return `<path d="${lines}" stroke="${DIE.note}" stroke-width="0.2" fill="none"/>` + t;
}

/** Label dieline: artwork, bleed, cut and safe area, with dimensions. Size in mm. */
export function labelDielineSvg(c: Ctx, opts: { grid?: boolean; forFile?: boolean } = {}): string {
  const { w, h, bleed, margin } = LABEL;
  const pad = 14;
  const W = w + pad * 2 + 30;
  const H = h + pad * 2 + 4;
  const ox = pad + 4;
  const oy = pad;
  const body =
    `<g id="artwork" transform="translate(${ox} ${oy})">${labelArtwork(c)}${opts.grid ? labelGridOverlay(c.pal.accent, c.pal.accent) : ""}</g>` +
    `<g id="bleed" transform="translate(${ox} ${oy})"><rect x="${-bleed}" y="${-bleed}" width="${w + bleed * 2}" height="${h + bleed * 2}" fill="none" stroke="${DIE.note}" stroke-width="0.15" stroke-dasharray="1 0.8"/></g>` +
    `<g id="cut" transform="translate(${ox} ${oy})"><rect width="${w}" height="${h}" fill="none" stroke="${DIE.cut}" stroke-width="0.25"/></g>` +
    `<g id="safe" transform="translate(${ox} ${oy})"><rect x="${margin}" y="${margin}" width="${w - margin * 2}" height="${h - margin * 2}" fill="none" stroke="${DIE.fold}" stroke-width="0.15" stroke-dasharray="0.4 0.6"/></g>` +
    `<g id="notes">` +
    dimension(ox, oy - 5, ox + w, oy - 5, `${w} mm`, c.f) +
    dimension(ox - 5, oy, ox - 5, oy + h, `${h} mm`, c.f, true) +
    text(ox + w + 5, oy + 2, "Cut", { size: 2.2, fill: DIE.cut, fam: c.f.sans }) +
    text(ox + w + 5, oy + 5.4, `Bleed ${bleed} mm`, { size: 2.2, fill: DIE.note, fam: c.f.sans }) +
    text(ox + w + 5, oy + 8.8, `Safe ${margin} mm`, { size: 2.2, fill: DIE.fold, fam: c.f.sans }) +
    text(ox + w + 5, oy + 14, "Front label", { size: 2.2, fill: DIE.note, fam: c.f.sans }) +
    text(ox + w + 5, oy + 17.4, `${c.prod.name} ${c.prod.no}`, { size: 2.2, fill: DIE.note, fam: c.f.sans }) +
    text(ox, H - 3, `${FICTIONAL_LINE} · Example data`, { size: 2, fill: DIE.note, fam: c.f.sans }) +
    `</g>`;
  return svgDoc(W, H, body, {
    title: `Halvarre front label dieline, ${w} × ${h} mm`,
    desc: `${FICTIONAL_LINE}. Layers: artwork, bleed, cut, safe, notes. Type is live: Newsreader and Archivo (SIL OFL 1.1).`,
    bg: opts.forFile ? "#ffffff" : undefined,
    width: `${W}mm`,
    height: `${H}mm`,
  });
}

/* ----------------------------------------------------------------- carton */

export const CARTON = { w: 40, d: 40, h: 120, glue: 12, tuck: 14, bleed: 3 };

/** Front panel artwork, 0..40 × 0..120. */
export function cartonFront(c: Ctx): string {
  const { w, h } = CARTON;
  const { pal, prod } = c;
  const ink = pal.boardInk;
  const m = 4;
  const out: string[] = [];
  out.push(wordmarkGroup(m, 9, ((w - m * 2) * 100) / WORDMARK_W, ink));
  out.push(hair(m, 17, w - m, 17, ink, 0.2));
  out.push(disp(c, w / 2, 27, prod.name, c.cfg.disp === "wide" ? 4 : 5, ink, "middle", c.cfg.disp === "wide" ? Math.max(c.cfg.dw, 300) : 400));
  out.push(lab(c, w / 2, 32, prod.no, 1.7, ink, "middle"));
  out.push(disp(c, w / 2, 76, String(prod.ingredients.length), 40, pal.accent, "middle"));
  out.push(lab(c, w / 2, 83, `${NUMBER_WORDS[prod.ingredients.length]} ingredients`, 1.7, ink, "middle"));
  out.push(lab(c, w / 2, 86.4, "each one named", 1.7, ink, "middle"));
  out.push(hair(m, h - 22, w - m, h - 22, ink, 0.2));
  out.push(lab(c, w / 2, h - 16, prod.volume, 1.7, ink, "middle"));
  out.push(lab(c, w / 2, h - 7, FICTIONAL_LINE, 1.1, ink, "middle"));
  return out.join("");
}

/** Back panel: the full ingredient grid. */
export function cartonBack(c: Ctx): string {
  const { w, h } = CARTON;
  const { pal, prod } = c;
  const ink = pal.boardInk;
  const m = 4;
  const out: string[] = [];
  out.push(lab(c, m, 12, "Ingredients, in order", 1.6, ink));
  out.push(lab(c, w - m, 12, String(prod.ingredients.length).padStart(2, "0"), 1.6, pal.accent, "end"));
  out.push(hair(m, 14.5, w - m, 14.5, ink, 0.2));
  const row = Math.min(8.6, 62 / prod.ingredients.length);
  prod.ingredients.forEach((ing, i) => {
    const y = 19.6 + i * row;
    out.push(lab(c, m, y, String(i + 1).padStart(2, "0"), 1.3, ink));
    out.push(serif(c, m + 5, y, ing.inci, 2.05, ink));
    out.push(serif(c, m + 5, y + 2.9, `${ing.plain} · ${ing.what.toLowerCase()}`, 1.75, ink, "start", 400));
    out.push(hair(m, y + 4.6, w - m, y + 4.6, ink, 0.1));
  });
  const y0 = 19.6 + prod.ingredients.length * row + 3;
  out.push(lab(c, m, y0, "To use", 1.4, ink));
  out.push(serif(c, m, y0 + 4, "Warm a little between the palms", 2, ink));
  out.push(serif(c, m, y0 + 6.8, "and press onto the skin.", 2, ink));
  out.push(hair(m, h - 22, w - m, h - 22, ink, 0.2));
  out.push(lab(c, m, h - 16.5, `${prod.volume} · ${prod.batch}`, 1.4, ink));
  out.push(lab(c, m, h - 13, "Example label: fictional formula", 1.2, ink));
  out.push(lab(c, m, h - 10, "Not a real product", 1.2, ink));
  out.push(lab(c, m, h - 5.5, FICTIONAL_LINE, 1.05, ink));
  return out.join("");
}

/** Right side panel: the wordmark set vertically. */
export function cartonSide(c: Ctx): string {
  const { d, h } = CARTON;
  const ink = c.pal.boardInk;
  const len = h - 24;
  const capH = (len * 100) / WORDMARK_W;
  return `<g transform="translate(${n(d / 2 + capH / 2)} ${h - 12}) rotate(-90)">${wordmarkGroup(0, 0, capH, ink)}</g>` + `<g transform="translate(${n(d / 2 + capH / 2 + 5.6)} ${h - 12}) rotate(-90)">${lab(c, 0, 0, "Cold light, few ingredients", 1.5, ink)}</g>`;
}

/** Left side panel: the mark and the idea. */
export function cartonSide2(c: Ctx): string {
  const { d, h } = CARTON;
  const ink = c.pal.boardInk;
  return markGroup(d / 2 - 11, h / 2 - 20, 22, ink) + serif(c, d / 2, h / 2 + 12, "Cold light,", 3, ink, "middle") + serif(c, d / 2, h / 2 + 16, "few ingredients.", 3, ink, "middle") + lab(c, d / 2, h - 7, FICTIONAL_LINE, 1.05, ink, "middle");
}

export function cartonTop(c: Ctx): string {
  const { w, d } = CARTON;
  return markGroup(w / 2 - 8, d / 2 - 8, 16, c.pal.boardInk);
}

function dust(x0: number, x1: number, y: number, dir: 1 | -1, notch: "start" | "end" = "end"): string {
  // A dust flap from x0 to x1, with its relief notch at the end nearest a tuck lid.
  const sg = Math.sign(x1 - x0);
  const a = notch === "end" ? x0 : x1;
  const b = notch === "end" ? x1 : x0;
  const s = notch === "end" ? sg : -sg;
  let pts: [number, number][] = [
    [a, y],
    [a + 2 * s, y + 15 * dir],
    [a + 8 * s, y + 18 * dir],
    [b - 5 * s, y + 18 * dir],
    [b - 0.8 * s, y + 3 * dir],
    [b, y],
  ];
  if (notch === "start") pts = pts.reverse();
  return pts.map(([x, yy]) => `L${n(x)} ${n(yy)}`).join("");
}

function lid(x0: number, x1: number, y: number, dir: 1 | -1, d: number, t: number): string {
  const s = Math.sign(x1 - x0);
  const a = y + d * dir;
  const b = a + t * dir;
  const shoulder = a + (t - 5) * dir;
  return `L${n(x0)} ${n(a)}L${n(x0 + 1.5 * s)} ${n(shoulder)}Q${n(x0 + 2.5 * s)} ${n(b)} ${n(x0 + 8 * s)} ${n(b)}L${n(x1 - 8 * s)} ${n(b)}Q${n(x1 - 2.5 * s)} ${n(b)} ${n(x1 - 1.5 * s)} ${n(shoulder)}L${n(x1)} ${n(a)}L${n(x1)} ${n(y)}`;
}

/** Reverse tuck end carton dieline (W × D × H = 40 × 40 × 120 mm). */
export function cartonDielineSvg(c: Ctx, opts: { forFile?: boolean } = {}): string {
  const { w, d, h, glue, tuck, bleed } = CARTON;
  const pad = 16;
  const x = [0, glue, glue + d, glue + d + w, glue + 2 * d + w, glue + 2 * d + 2 * w].map((v) => v + pad);
  const T = pad + d + tuck + 6;
  const B = T + h;
  const outline =
    `M${n(x[1])} ${n(T)}L${n(x[0])} ${n(T + 6)}L${n(x[0])} ${n(B - 6)}L${n(x[1])} ${n(B)}` +
    dust(x[1], x[2], B, 1) +
    lid(x[2], x[3], B, 1, d, tuck) +
    dust(x[3], x[4], B, 1, "start") +
    `L${n(x[4])} ${n(B)}L${n(x[5])} ${n(B)}L${n(x[5])} ${n(T)}` +
    lid(x[5], x[4], T, -1, d, tuck) +
    dust(x[4], x[3], T, -1, "start") +
    `L${n(x[2])} ${n(T)}` +
    dust(x[2], x[1], T, -1) +
    "Z";
  const folds = [
    `M${n(x[1])} ${n(T)}V${n(B)}`,
    `M${n(x[2])} ${n(T)}V${n(B)}`,
    `M${n(x[3])} ${n(T)}V${n(B)}`,
    `M${n(x[4])} ${n(T)}V${n(B)}`,
    `M${n(x[1])} ${n(T)}H${n(x[2])}M${n(x[3])} ${n(T)}H${n(x[4])}M${n(x[4])} ${n(T)}H${n(x[5])}M${n(x[4])} ${n(T - d)}H${n(x[5])}`,
    `M${n(x[1])} ${n(B)}H${n(x[2])}M${n(x[2])} ${n(B)}H${n(x[3])}M${n(x[3])} ${n(B)}H${n(x[4])}M${n(x[2])} ${n(B + d)}H${n(x[3])}`,
  ].join("");
  const W = x[5] + pad + 34;
  const H = B + d + tuck + 6 + pad + 8;
  const panel = (px: number, art: string) => `<g transform="translate(${n(px)} ${n(T)})">${art}</g>`;
  const label = (px: number, py: number, s: string) => text(px, py, s, { size: 2.2, fill: DIE.note, fam: c.f.sans, anchor: "middle" });
  const body =
        `<g id="bleed"><path d="${outline}" fill="${c.pal.board}" stroke="${c.pal.board}" stroke-width="${bleed * 2}" stroke-linejoin="round"/></g>` +
    `<g id="artwork">` +
    panel(x[1], cartonSide2(c)) +
    panel(x[2], cartonFront(c)) +
    panel(x[3], cartonSide(c)) +
    panel(x[4], cartonBack(c)) +
    `<g transform="translate(${n(x[4])} ${n(T - d)})">${cartonTop(c)}</g>` +
    `</g>` +
    `<g id="cut"><path d="${outline}" fill="none" stroke="${DIE.cut}" stroke-width="0.3" stroke-linejoin="round"/></g>` +
    `<g id="fold"><path d="${folds}" fill="none" stroke="${DIE.fold}" stroke-width="0.3" stroke-dasharray="2 1.2"/></g>` +
    `<g id="notes">` +
    dimension(x[2], pad - 2 + 6, x[3], pad - 2 + 6, `${w} mm`, c.f) +
    dimension(x[0] - 6, T, x[0] - 6, B, `${h} mm`, c.f, true) +
    label((x[0] + x[1]) / 2, B + 22, "Glue") +
    label((x[1] + x[2]) / 2, T + h / 2 - 26, "Side") +
    label((x[3] + x[4]) / 2, T + 6, "Side") +
    label((x[4] + x[5]) / 2, T - d / 2 - 12, "Top tuck") +
    label((x[2] + x[3]) / 2, B + d / 2 + 4, "Bottom tuck") +
    text(x[5] + 6, T + 2, "Cut", { size: 2.4, fill: DIE.cut, fam: c.f.sans }) +
    text(x[5] + 6, T + 6, "Fold", { size: 2.4, fill: DIE.fold, fam: c.f.sans }) +
    text(x[5] + 6, T + 10, `Bleed ${bleed} mm`, { size: 2.4, fill: DIE.note, fam: c.f.sans }) +
    text(x[5] + 6, T + 16, "Reverse tuck end", { size: 2.4, fill: DIE.note, fam: c.f.sans }) +
    text(x[5] + 6, T + 20, `${w} × ${d} × ${h} mm`, { size: 2.4, fill: DIE.note, fam: c.f.sans }) +
    text(pad, H - 4, `${FICTIONAL_LINE} · ${c.prod.name} ${c.prod.no} · Example data`, { size: 2.4, fill: DIE.note, fam: c.f.sans }) +
    `</g>`;
  return svgDoc(W, H, body, {
    title: `Halvarre carton dieline, ${w} × ${d} × ${h} mm, reverse tuck end`,
    desc: `${FICTIONAL_LINE}. Layers: bleed, artwork, cut, fold, notes. Type is live: Newsreader and Archivo (SIL OFL 1.1).`,
    bg: opts.forFile ? "#ffffff" : undefined,
    width: `${n(W)}mm`,
    height: `${n(H)}mm`,
  });
}

/* --------------------------------------------------------- 3D renderings */

type Pt = [number, number];
/** Affine matrix mapping a w × h panel onto the parallelogram p0 (top-left), p1 (top-right), p3 (bottom-left). */
function onto(w: number, h: number, p0: Pt, p1: Pt, p3: Pt): string {
  return `matrix(${n((p1[0] - p0[0]) / w)} ${n((p1[1] - p0[1]) / w)} ${n((p3[0] - p0[0]) / h)} ${n((p3[1] - p0[1]) / h)} ${n(p0[0])} ${n(p0[1])})`;
}

/** A modelled carton in three-quarter view, lit from the upper left. Coordinates: 0..120 × 0..200. */
export function cartonModel(c: Ctx, id: string): string {
  const { w, d, h } = CARTON;
  const s = 1.15;
  const fw = w * s;
  const sw = d * s * 0.52;
  const fh = h * s;
  const lift = 9;
  const drop = 4;
  const x0 = 22;
  const y0 = 40;
  const A: Pt = [x0, y0];
  const Bp: Pt = [x0 + fw, y0 + drop];
  const Cp: Pt = [x0 + fw + sw, y0 + drop - lift];
  const Dp: Pt = [x0 + sw, y0 - lift - drop * 0.4];
  const A2: Pt = [A[0], A[1] + fh];
  const B2: Pt = [Bp[0], Bp[1] + fh];
  const C2: Pt = [Cp[0], Cp[1] + fh];
  const P = (pts: Pt[]) => pts.map((p) => p.map(n).join(",")).join(" ");
  return (
    `<defs>` +
    `<linearGradient id="${id}-front" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stop-color="#ffffff" stop-opacity="0.16"/><stop offset="1" stop-color="#000000" stop-opacity="0.04"/></linearGradient>` +
    `<linearGradient id="${id}-side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000000" stop-opacity="0.2"/><stop offset="1" stop-color="#000000" stop-opacity="0.3"/></linearGradient>` +
    `<radialGradient id="${id}-shadow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#000000" stop-opacity="0.28"/><stop offset="1" stop-color="#000000" stop-opacity="0"/></radialGradient>` +
    `<filter id="${id}-fibre" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9 0.5" numOctaves="3" seed="21" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0.35 0 0 0 0 0.28 0 0 0 0 0.2 0 0 0.8 0 -0.3"/><feComposite in2="SourceGraphic" operator="in"/></filter>` +
    `<filter id="${id}-soft" x="-30%" y="-300%" width="160%" height="700%"><feGaussianBlur stdDeviation="2.4"/></filter>` +
    `</defs>` +
    `<ellipse cx="${n((A2[0] + C2[0]) / 2 + 14)}" cy="${n(B2[1] + 1)}" rx="${n(fw * 0.95)}" ry="7" fill="url(#${id}-shadow)"/>` +
    `<polygon points="${P([A2, B2, C2])}" fill="#000000" fill-opacity="0.3" filter="url(#${id}-soft)"/>` +
    `<polygon points="${P([A, Bp, B2, A2])}" fill="${c.pal.board}"/>` +
    `<g transform="${onto(w, h, A, Bp, A2)}">${cartonFront(c)}</g>` +
    `<polygon points="${P([A, Bp, B2, A2])}" fill="url(#${id}-front)"/>` +
    `<polygon points="${P([Bp, Cp, C2, B2])}" fill="${c.pal.board}"/>` +
    `<g transform="${onto(d, h, Bp, Cp, B2)}">${cartonSide(c)}</g>` +
    `<polygon points="${P([Bp, Cp, C2, B2])}" fill="url(#${id}-side)"/>` +
    `<polygon points="${P([A, Bp, Cp, Dp])}" fill="${c.pal.board}"/>` +
    `<g transform="${onto(w, d, Dp, Cp, A)}">${cartonTop(c)}</g>` +
    `<polygon points="${P([A, Bp, Cp, Dp])}" fill="#ffffff" fill-opacity="0.22"/>` +
    `<path d="M${P([A, Bp, B2, A2]).replace(/ /g, "L")}ZM${P([Bp, Cp, C2, B2]).replace(/ /g, "L")}Z" fill="#ffffff" filter="url(#${id}-fibre)" opacity="0.55"/>` +
    `<path d="M${A.map(n).join(" ")}L${Bp.map(n).join(" ")}L${Cp.map(n).join(" ")}M${Bp.map(n).join(" ")}L${B2.map(n).join(" ")}" stroke="#ffffff" stroke-opacity="0.5" stroke-width="0.35" fill="none"/>`
  );
}

/** Soft shadow, frost grain and wood grain filters for one modelled object. */
function objectDefs(id: string): string {
  return (
    `<filter id="${id}-soft" x="-60%" y="-400%" width="220%" height="900%"><feGaussianBlur stdDeviation="1.6"/></filter>` +
    `<filter id="${id}-cast" x="-30%" y="-300%" width="160%" height="700%"><feGaussianBlur stdDeviation="3.2"/></filter>` +
    `<filter id="${id}-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.2"/></filter>` +
    `<filter id="${id}-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="11" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0.9 0 0 0 -0.38"/><feComposite in2="SourceGraphic" operator="in"/></filter>` +
    `<filter id="${id}-wood" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.035 0.9" numOctaves="3" seed="4" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.7 0 0 -0.22"/><feComposite in2="SourceGraphic" operator="in"/></filter>`
  );
}

/** The light falling on an object from the side: a long soft shadow on the
    table away from the light, a contact shadow and, for glass, the warm patch
    the liquid throws into its own shadow. */
function floorLight(c: Ctx, id: string, cx: number, half: number, bottom: number, light: number, caustic: string | null): string {
  const { pal } = c;
  const sd = -light;
  const len = 70 + Math.abs(light) * 60;
  const far = cx + sd * len;
  return (
    `<linearGradient id="${id}-castg" x1="${sd > 0 ? 0 : 1}" y1="0" x2="${sd > 0 ? 1 : 0}" y2="0"><stop offset="0" stop-color="${pal.ink}" stop-opacity="0.34"/><stop offset="1" stop-color="${pal.ink}" stop-opacity="0"/></linearGradient>` +
    `<polygon points="${n(cx - half + 3)},${bottom} ${n(cx + half - 3)},${bottom} ${n(far + half * 0.9)},${n(bottom + 11)} ${n(far - half * 0.9)},${n(bottom + 11)}" fill="url(#${id}-castg)" filter="url(#${id}-cast)"/>` +
    (caustic ? `<ellipse cx="${n(cx + sd * (half * 0.9 + 14))}" cy="${n(bottom + 5.5)}" rx="${n(half * 0.55)}" ry="2.6" fill="${caustic}" fill-opacity="0.55" filter="url(#${id}-soft)"/>` : "") +
    `<ellipse cx="${cx}" cy="${n(bottom + 0.6)}" rx="${n(half + 2)}" ry="2.4" fill="${pal.ink}" fill-opacity="0.32" filter="url(#${id}-soft)"/>` +
    `<ellipse cx="${cx}" cy="${n(bottom + 0.2)}" rx="${n(half - 2)}" ry="0.9" fill="${pal.ink}" fill-opacity="0.35"/>`
  );
}

/** A birch-wood cylinder (cap or lid) from y0 to y1, x0 to x1, seen a little from above. */
function birchCylinder(c: Ctx, id: string, fid: string, x0: number, x1: number, y0: number, y1: number, hl: number, top = 2.4): string {
  const { pal } = c;
  const wood = mix(pal.board, "#a4865c", 0.32);
  const dark = mix(wood, pal.ink, 0.26);
  const cx = (x0 + x1) / 2;
  const rx = (x1 - x0) / 2;
  return (
    `<linearGradient id="${id}-woodg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dark}"/><stop offset="${n(Math.max(0.08, hl - 0.3))}" stop-color="${wood}"/><stop offset="${n(hl)}" stop-color="${mix(wood, "#ffffff", 0.38)}"/><stop offset="${n(Math.min(0.92, hl + 0.28))}" stop-color="${wood}"/><stop offset="1" stop-color="${dark}"/></linearGradient>` +
    `<path d="M${n(x0)} ${n(y0)}V${n(y1)}A${n(rx)} ${n(top * 0.8)} 0 0 0 ${n(x1)} ${n(y1)}V${n(y0)}Z" fill="url(#${id}-woodg)"/>` +
    `<path d="M${n(x0)} ${n(y0)}V${n(y1)}A${n(rx)} ${n(top * 0.8)} 0 0 0 ${n(x1)} ${n(y1)}V${n(y0)}Z" fill="#ffffff" filter="url(#${fid}-wood)" opacity="0.6"/>` +
    `<ellipse cx="${n(cx)}" cy="${n(y0)}" rx="${n(rx)}" ry="${n(top)}" fill="${mix(wood, "#ffffff", 0.3)}"/>` +
    `<ellipse cx="${n(cx)}" cy="${n(y0)}" rx="${n(rx * 0.72)}" ry="${n(top * 0.62)}" fill="none" stroke="${dark}" stroke-opacity="0.25" stroke-width="0.25"/>` +
    `<ellipse cx="${n(cx)}" cy="${n(y0)}" rx="${n(rx * 0.4)}" ry="${n(top * 0.32)}" fill="none" stroke="${dark}" stroke-opacity="0.2" stroke-width="0.22"/>` +
    `<path d="M${n(x0 + 0.6)} ${n(y1 - 0.4)}A${n(rx - 0.6)} ${n(top * 0.7)} 0 0 0 ${n(x1 - 0.6)} ${n(y1 - 0.4)}" fill="none" stroke="${pal.ink}" stroke-opacity="0.25" stroke-width="0.5"/>`
  );
}

/** A frosted glass bottle with a birch cap and the front label. Coordinates: 0..120 × 0..200.
    `light` moves the highlight and the shadow: -1 (from the left) to 1 (from the right). */
export function bottleModel(c: Ctx, id: string, light = -0.55, opts: { label?: boolean } = {}): string {
  const { pal } = c;
  const cx = 60;
  const bw = 76;
  const bx = cx - bw / 2;
  const top = 64;
  const bottom = 190;
  const rad = 20;
  const hl = 0.5 + light * 0.3;
  const edge = mix(pal.frost, pal.ink, 0.16);
  const glass = mix(pal.frost, "#ffffff", 0.25);
  const lw = 48;
  const lh = (lw * LABEL.h) / LABEL.w;
  const ly = 100;
  const lx = cx - lw / 2;
  const scale = lw / LABEL.w;
  const body = `M${bx} ${top + rad}Q${bx} ${top} ${bx + rad} ${top}H${bx + bw - rad}Q${bx + bw} ${top} ${bx + bw} ${top + rad}V${bottom - 3}Q${bx + bw} ${bottom} ${bx + bw - 3} ${bottom}H${bx + 3}Q${bx} ${bottom} ${bx} ${bottom - 3}Z`;
  return (
    `<defs>` +
    objectDefs(id) +
    `<linearGradient id="${id}-glass" x1="0" y1="0" x2="1" y2="0">` +
    `<stop offset="0" stop-color="${edge}"/>` +
    `<stop offset="${n(Math.max(0.06, hl - 0.24))}" stop-color="${glass}"/>` +
    `<stop offset="${n(hl)}" stop-color="#ffffff"/>` +
    `<stop offset="${n(Math.min(0.94, hl + 0.3))}" stop-color="${glass}"/>` +
    `<stop offset="1" stop-color="${edge}"/></linearGradient>` +
    `<linearGradient id="${id}-depth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0.35"/><stop offset="0.35" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="${pal.ink}" stop-opacity="0.08"/></linearGradient>` +
    `<linearGradient id="${id}-oil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6b26c" stop-opacity="0.10"/><stop offset="1" stop-color="#b8873e" stop-opacity="0.24"/></linearGradient>` +
    `<linearGradient id="${id}-curve" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${pal.ink}" stop-opacity="0.18"/><stop offset="0.22" stop-color="${pal.ink}" stop-opacity="0"/><stop offset="${n(hl)}" stop-color="#ffffff" stop-opacity="0.16"/><stop offset="0.78" stop-color="${pal.ink}" stop-opacity="0"/><stop offset="1" stop-color="${pal.ink}" stop-opacity="0.22"/></linearGradient>` +
    `<clipPath id="${id}-clip"><path d="${body}"/></clipPath>` +
    `</defs>` +
    floorLight(c, id, cx, bw / 2, bottom, light, "#f4d48e") +
    // neck and birch cap
    `<rect x="${cx - 10}" y="${top - 12}" width="20" height="14" fill="${edge}"/>` +
    `<rect x="${cx - 10}" y="${top - 12}" width="20" height="2" fill="#ffffff" fill-opacity="0.5"/>` +
    `<rect x="${cx - 10}" y="${top - 1}" width="20" height="1.2" fill="${pal.ink}" fill-opacity="0.22"/>` +
    birchCylinder(c, id + "-cap", id, cx - 16, cx + 16, 15, 53, hl, 1.6) +
    // body: frosted glass, the oil behind it, a thick glass base
    `<path d="${body}" fill="url(#${id}-glass)"/>` +
    `<g clip-path="url(#${id}-clip)">` +
    `<rect x="${bx + 3}" y="${top + 22}" width="${bw - 6}" height="${bottom - top - 34}" fill="url(#${id}-oil)"/>` +
    `<rect x="${bx + 3}" y="${top + 22}" width="${bw - 6}" height="0.7" fill="#ffffff" fill-opacity="0.6"/>` +
    `<rect x="${bx}" y="${bottom - 12}" width="${bw}" height="12" fill="#ffffff" fill-opacity="0.32"/>` +
    `<rect x="${bx}" y="${bottom - 12}" width="${bw}" height="0.6" fill="#ffffff" fill-opacity="0.8"/>` +
    `<rect x="${bx}" y="${top}" width="${bw}" height="${bottom - top}" fill="#ffffff" filter="url(#${id}-grain)" opacity="0.32"/>` +
    `<rect x="${n(bx + bw * hl - 2.5)}" y="${top + 6}" width="4" height="${bottom - top - 22}" fill="#ffffff" fill-opacity="0.55" filter="url(#${id}-glow)"/>` +
    `<rect x="${n(bx + bw * (1 - hl) * 0.9 + 4)}" y="${top + 14}" width="1.6" height="${bottom - top - 40}" fill="#ffffff" fill-opacity="0.35" filter="url(#${id}-glow)"/>` +
    `<path d="${body}" fill="url(#${id}-depth)"/>` +
    `</g>` +
    (opts.label === false ? "" : `<g transform="translate(${n(lx)} ${ly}) scale(${n(scale)})">${labelArtwork(c)}</g>` + `<rect x="${n(lx)}" y="${ly}" width="${lw}" height="${n(lh)}" fill="url(#${id}-curve)"/>`) +
    `<path d="${body}" fill="none" stroke="#ffffff" stroke-opacity="0.7" stroke-width="0.5"/>`
  );
}

/* The jar label: the same five zones as the bottle label, turned landscape
   to wrap a squat jar. A wordmark and product line (A, B) across the top,
   the count (C) on the left, the ingredients (D) in two columns beside it,
   the batch line (E) along the foot. 62 × 26 mm. */
export const JAR_LABEL = { w: 62, h: 26 };

export function jarLabelArtwork(c: Ctx): string {
  const { w, h } = JAR_LABEL;
  const { pal, prod } = c;
  const m = 2.6;
  const out: string[] = [];
  out.push(`<rect x="-1" y="-1" width="${w + 2}" height="${h + 2}" fill="${pal.paper}"/>`);
  out.push(wordmarkGroup(m, 2.6, 2.6, pal.ink));
  out.push(lab(c, w - m, 4.9, `${prod.no} · ${prod.volume}`, 1.15, pal.ink2, "end"));
  out.push(hair(m, 6.6, w - m, 6.6, pal.ink, 0.12));
  out.push(disp(c, m - 0.4, 21.4, String(prod.ingredients.length), 15.5, pal.accent));
  out.push(disp(c, 14, 10.9, prod.name, c.cfg.disp === "wide" ? 2.6 : 3.1, pal.ink, "start", c.cfg.disp === "wide" ? Math.max(c.cfg.dw, 300) : 400));
  out.push(lab(c, 14, 13.4, "Ingredients, each one named", 0.95, pal.ink2));
  const rows = Math.ceil(prod.ingredients.length / 2);
  prod.ingredients.forEach((ing, i) => {
    const col = i < rows ? 0 : 1;
    const r = col ? i - rows : i;
    const x = col ? 38.5 : 14;
    const y = 16.2 + r * 1.9;
    out.push(lab(c, x, y, String(i + 1).padStart(2, "0"), 0.85, pal.ink2));
    out.push(serif(c, x + 2.6, y, ing.plain.charAt(0).toUpperCase() + ing.plain.slice(1), 1.32, pal.ink));
  });
  out.push(hair(m, h - 3.4, w - m, h - 3.4, pal.ink, 0.12));
  out.push(lab(c, m, h - 1.2, `${prod.batch} · Example data`, 0.85, pal.ink2));
  out.push(lab(c, w - m, h - 1.2, FICTIONAL_LINE, 0.72, pal.ink2, "end"));
  return out.join("");
}

/** The jar label laid flat, with cut, 2 mm bleed and the safe area, for the page. */
export function jarLabelDielineSvg(c: Ctx): string {
  const { w, h } = JAR_LABEL;
  const bleed = 2;
  const safe = 2.6;
  const ox = 18;
  const oy = 14;
  const W = w + ox + 30;
  const H = h + oy + 12;
  const body =
    `<g transform="translate(${ox} ${oy})"><rect x="${-bleed}" y="${-bleed}" width="${w + bleed * 2}" height="${h + bleed * 2}" fill="${c.pal.paper}"/>${jarLabelArtwork(c)}` +
    `<rect x="${-bleed}" y="${-bleed}" width="${w + bleed * 2}" height="${h + bleed * 2}" fill="none" stroke="${DIE.note}" stroke-width="0.15" stroke-dasharray="1 0.8"/>` +
    `<rect width="${w}" height="${h}" fill="none" stroke="${DIE.cut}" stroke-width="0.25"/>` +
    `<rect x="${safe}" y="${safe}" width="${w - safe * 2}" height="${h - safe * 2}" fill="none" stroke="${DIE.fold}" stroke-width="0.15" stroke-dasharray="0.4 0.6"/></g>` +
    dimension(ox, oy - 5, ox + w, oy - 5, `${w} mm`, c.f) +
    dimension(ox - 5, oy, ox - 5, oy + h, `${h} mm`, c.f, true) +
    text(ox + w + 4, oy + 2, "Cut", { size: 2, fill: DIE.cut, fam: c.f.sans }) +
    text(ox + w + 4, oy + 5.2, `Bleed ${bleed} mm`, { size: 2, fill: DIE.note, fam: c.f.sans }) +
    text(ox + w + 4, oy + 8.4, `Safe ${safe} mm`, { size: 2, fill: DIE.fold, fam: c.f.sans }) +
    text(ox, H - 3, `${FICTIONAL_LINE} · Example data`, { size: 2, fill: DIE.note, fam: c.f.sans });
  return svgDoc(W, H, body, { title: `Halvarre jar label, ${w} × ${h} mm, laid flat`, desc: `${FICTIONAL_LINE}. The same five zones as the bottle label, turned landscape.` });
}

/** A squat frosted jar with a birch lid, for the balm. Coordinates: 0..120 × 0..200. */
export function jarModel(c: Ctx, id: string, light = -0.55, opts: { label?: boolean } = {}): string {
  const { pal } = c;
  const cx = 60;
  const x0 = 13;
  const x1 = 107;
  const top = 128;
  const bottom = 190;
  const hl = 0.5 + light * 0.3;
  const edge = mix(pal.frost, pal.ink, 0.18);
  const glass = mix(pal.frost, "#ffffff", 0.22);
  const balm = mix(pal.board, "#f4ead2", 0.55);
  const body = `M${x0} ${top + 4}Q${x0} ${top} ${x0 + 4} ${top}H${x1 - 4}Q${x1} ${top} ${x1} ${top + 4}V${bottom - 9}Q${x1} ${bottom} ${x1 - 9} ${bottom}H${x0 + 9}Q${x0} ${bottom} ${x0} ${bottom - 9}Z`;
  const lw = 72;
  const k = lw / JAR_LABEL.w;
  const lh = JAR_LABEL.h * k;
  const lx = cx - lw / 2;
  const ly = 140;
  return (
    `<defs>` +
    objectDefs(id) +
    `<linearGradient id="${id}-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${edge}"/><stop offset="${n(Math.max(0.05, hl - 0.28))}" stop-color="${glass}"/><stop offset="${n(hl)}" stop-color="#ffffff"/><stop offset="${n(Math.min(0.95, hl + 0.3))}" stop-color="${glass}"/><stop offset="1" stop-color="${edge}"/></linearGradient>` +
    `<linearGradient id="${id}-balm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${mix(balm, pal.ink, 0.18)}"/><stop offset="${n(hl)}" stop-color="${mix(balm, "#ffffff", 0.4)}"/><stop offset="1" stop-color="${mix(balm, pal.ink, 0.22)}"/></linearGradient>` +
    `<linearGradient id="${id}-curve" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${pal.ink}" stop-opacity="0.26"/><stop offset="0.2" stop-color="${pal.ink}" stop-opacity="0"/><stop offset="${n(hl)}" stop-color="#ffffff" stop-opacity="0.18"/><stop offset="0.8" stop-color="${pal.ink}" stop-opacity="0"/><stop offset="1" stop-color="${pal.ink}" stop-opacity="0.3"/></linearGradient>` +
    `<clipPath id="${id}-clip"><path d="${body}"/></clipPath>` +
    `</defs>` +
    floorLight(c, id, cx, (x1 - x0) / 2, bottom, light, "#f6e6bd") +
    // glass body: thick walls, the balm inside, a heavy base
    `<path d="${body}" fill="url(#${id}-glass)"/>` +
    `<g clip-path="url(#${id}-clip)">` +
    `<rect x="${x0 + 5}" y="${top + 3}" width="${x1 - x0 - 10}" height="${bottom - top - 17}" rx="3" fill="url(#${id}-balm)" opacity="0.5"/>` +
    `<rect x="${x0}" y="${bottom - 13}" width="${x1 - x0}" height="13" fill="#ffffff" fill-opacity="0.34"/>` +
    `<rect x="${x0}" y="${bottom - 13}" width="${x1 - x0}" height="0.6" fill="#ffffff" fill-opacity="0.85"/>` +
    `<rect x="${x0}" y="${top}" width="${x1 - x0}" height="${bottom - top}" fill="#ffffff" filter="url(#${id}-grain)" opacity="0.32"/>` +
    `<rect x="${n(x0 + (x1 - x0) * hl - 3)}" y="${top + 4}" width="5" height="${bottom - top - 12}" fill="#ffffff" fill-opacity="0.55" filter="url(#${id}-glow)"/>` +
    `<rect x="${x0}" y="${top}" width="3" height="${bottom - top}" fill="${pal.ink}" fill-opacity="0.12"/>` +
    `<rect x="${x1 - 3}" y="${top}" width="3" height="${bottom - top}" fill="${pal.ink}" fill-opacity="0.14"/>` +
    `</g>` +
    (opts.label === false ? "" : `<g transform="translate(${n(lx)} ${ly}) scale(${n(k)})">${jarLabelArtwork(c)}</g><rect x="${n(lx)}" y="${ly}" width="${lw}" height="${n(lh)}" fill="url(#${id}-curve)"/>`) +
    `<path d="${body}" fill="none" stroke="#ffffff" stroke-opacity="0.7" stroke-width="0.5"/>` +
    // the lid sits on the shoulder; a thin shadow line where it meets the glass
    `<rect x="${x0 + 1}" y="${top - 1.2}" width="${x1 - x0 - 2}" height="2" fill="${pal.ink}" fill-opacity="0.28"/>` +
    birchCylinder(c, id + "-lid", id, x0 - 0.5, x1 + 0.5, 104, top - 1, hl, 4.2)
  );
}

/** A soft laminate tube standing on its birch cap, for the cream. Printed
    directly: wordmark, name, the count and every ingredient. 0..120 × 0..200. */
export function tubeModel(c: Ctx, id: string, light = -0.55): string {
  const { pal, prod } = c;
  const cx = 60;
  const hl = 0.5 + light * 0.3;
  const skin = mix(pal.paper, pal.board, 0.12);
  const shade = mix(skin, pal.ink, 0.3);
  const body = `M35 160C33.6 128 30 74 29.4 36H90.6C90 74 86.4 128 85 160Z`;
  const words = NUMBER_WORDS[prod.ingredients.length];
  const out: string[] = [];
  out.push(
    `<defs>` +
      objectDefs(id) +
      `<linearGradient id="${id}-skin" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${shade}"/><stop offset="${n(Math.max(0.06, hl - 0.3))}" stop-color="${skin}"/><stop offset="${n(hl)}" stop-color="${mix(skin, "#ffffff", 0.6)}"/><stop offset="${n(Math.min(0.94, hl + 0.3))}" stop-color="${skin}"/><stop offset="1" stop-color="${shade}"/></linearGradient>` +
      `<linearGradient id="${id}-flat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skin}" stop-opacity="0.75"/><stop offset="0.3" stop-color="${skin}" stop-opacity="0"/></linearGradient>` +
      `<linearGradient id="${id}-curve" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${pal.ink}" stop-opacity="0.22"/><stop offset="0.25" stop-color="${pal.ink}" stop-opacity="0"/><stop offset="0.75" stop-color="${pal.ink}" stop-opacity="0"/><stop offset="1" stop-color="${pal.ink}" stop-opacity="0.26"/></linearGradient>` +
      `<clipPath id="${id}-clip"><path d="${body}"/></clipPath>` +
      `</defs>`,
  );
  out.push(floorLight(c, id, cx, 17, 190, light, null));
  out.push(birchCylinder(c, id + "-cap", id, 43, 77, 168, 189, hl, 1.8));
  out.push(`<path d="M38 160H82L78.6 168.6H41.4Z" fill="${mix(skin, pal.ink, 0.12)}"/>`);
  out.push(`<path d="M38 160H82L78.6 168.6H41.4Z" fill="url(#${id}-curve)"/>`);
  out.push(`<path d="${body}" fill="url(#${id}-skin)"/>`);
  out.push(`<path d="${body}" fill="url(#${id}-flat)"/>`);
  // print, set on the tube's own centre line
  out.push(`<g clip-path="url(#${id}-clip)">`);
  out.push(wordmarkGroup(cx - 21, 48, (42 * 100) / WORDMARK_W, pal.ink));
  out.push(hair(36, 57, 84, 57, pal.ink, 0.25));
  out.push(disp(c, cx, 67, prod.name, c.cfg.disp === "wide" ? 4.2 : 5.2, pal.ink, "middle", c.cfg.disp === "wide" ? Math.max(c.cfg.dw, 300) : 400));
  out.push(lab(c, cx, 71.6, `${prod.no} · ${prod.volume}`, 1.5, pal.ink2, "middle"));
  out.push(disp(c, cx, 101, String(prod.ingredients.length), 28, pal.accent, "middle"));
  out.push(lab(c, cx, 106.6, `${words} ingredients`, 1.6, pal.ink, "middle"));
  out.push(lab(c, cx, 109.4, "each one named", 1.6, pal.ink, "middle"));
  prod.ingredients.forEach((ing, i) => {
    out.push(serif(c, cx, 116 + i * 3.4, ing.plain.charAt(0).toUpperCase() + ing.plain.slice(1), 2.2, pal.ink, "middle"));
  });
  out.push(lab(c, cx, 145.6, `${prod.batch} · Example data`, 1.25, pal.ink2, "middle"));
  out.push(lab(c, cx, 149, FICTIONAL_LINE, 0.95, pal.ink2, "middle"));
  out.push(`</g>`);
  out.push(`<path d="${body}" fill="url(#${id}-curve)"/>`);
  out.push(`<rect x="${n(29 + 62 * hl - 2)}" y="44" width="3" height="110" fill="#ffffff" fill-opacity="0.35" filter="url(#${id}-glow)"/>`);
  // the crimp: a flat sealed end with pressed ridges
  out.push(`<path d="M29 25H91V37H29Z" fill="${mix(skin, pal.ink, 0.06)}"/>`);
  const ridges: string[] = [];
  for (let x = 31.5; x < 89; x += 1.6) ridges.push(`M${n(x)} 26.4V35.6`);
  out.push(`<path d="${ridges.join("")}" stroke="${pal.ink}" stroke-opacity="0.18" stroke-width="0.45"/>`);
  out.push(`<path d="M29 25H91" stroke="#ffffff" stroke-opacity="0.7" stroke-width="0.5"/>`);
  out.push(`<path d="M29 37H91" stroke="${pal.ink}" stroke-opacity="0.22" stroke-width="0.6"/>`);
  out.push(lab(c, 88.6, 33.4, prod.batch.replace("Batch ", ""), 1.3, pal.ink2, "end"));
  return out.join("");
}

/** The pack each product actually comes in: the oil in a bottle, the balm in
    a jar, the cream in a tube. Same box and floor line, so they swap in place. */
export function productModel(c: Ctx, id: string, light = -0.55, opts: { label?: boolean } = {}): string {
  if (c.prod.id === 2) return jarModel(c, id, light, opts);
  if (c.prod.id === 3) return tubeModel(c, id, light);
  return bottleModel(c, id, light, opts);
}

/** What the product's pack is, in words, for captions and labels. */
export function packName(c: Ctx): { noun: string; spec: string } {
  if (c.prod.id === 2) return { noun: "jar", spec: `Frosted glass jar, ${c.prod.volume}, birch lid. Jar label ${JAR_LABEL.w} × ${JAR_LABEL.h} mm, the same five zones turned landscape.` };
  if (c.prod.id === 3) return { noun: "tube", spec: `Soft laminate tube, ${c.prod.volume}, standing on a birch cap. Printed direct in one ink and the accent.` };
  return { noun: "bottle", spec: `Frosted glass bottle, ${c.prod.volume}, birch cap. Label ${LABEL.w} × ${LABEL.h} mm.` };
}

/* ----------------------------------------------------- printed matter */

/** Shelf card, 148 × 105 mm (A6 landscape), the panel that faces the shopper. */
export function shelfCard(c: Ctx, drawing: string): string {
  const { pal, prod } = c;
  const W = 148;
  const H = 105;
  const out: string[] = [];
  out.push(`<rect width="${W}" height="${H}" fill="${pal.paper}"/>`);
  out.push(wordmarkGroup(10, 10, 4.2, pal.ink));
  out.push(lab(c, W - 10, 13.6, `${prod.no} · ${prod.volume}`, 2.2, pal.ink2, "end"));
  out.push(hair(10, 20, W - 10, 20, pal.ink, 0.2));
  out.push(disp(c, 10, 34, prod.name, 9, pal.ink, "start", c.cfg.disp === "wide" ? Math.max(c.cfg.dw, 300) : 360));
  out.push(disp(c, 8.6, 82, String(prod.ingredients.length), 52, pal.accent));
  out.push(lab(c, 42, 66, "Ingredients,", 2.2, pal.ink));
  out.push(lab(c, 42, 70, "each one named", 2.2, pal.ink));
  prod.ingredients.forEach((ing, i) => {
    const y = 34 + i * 5.6;
    out.push(lab(c, 86, y, String(i + 1).padStart(2, "0"), 1.8, pal.ink2));
    out.push(serif(c, 93, y, ing.plain.charAt(0).toUpperCase() + ing.plain.slice(1), 3, pal.ink));
  });
  out.push(`<g transform="translate(116 52) scale(0.15)" opacity="0.95">${drawing}</g>`);
  out.push(hair(10, H - 14, W - 10, H - 14, pal.ink, 0.2));
  out.push(lab(c, 10, H - 8, FICTIONAL_LINE, 1.8, pal.ink2));
  out.push(lab(c, W - 10, H - 8, "Example data", 1.8, pal.ink2, "end"));
  return out.join("");
}

/** Business card front, 85 × 55 mm. */
export function cardFront(c: Ctx): string {
  const { pal } = c;
  return `<rect width="85" height="55" fill="${pal.night}"/>` + markGroup(36.5, 13.5, 12, pal.onNight) + wordmarkGroup(42.5 - (WORDMARK_W * 0.041) / 2, 32, 4.1, pal.onNight) + lab(c, 42.5, 49, FICTIONAL_LINE, 1.25, pal.onNight, "middle");
}

/** Business card back, 85 × 55 mm, on the label grid. */
export function cardBack(c: Ctx): string {
  const { pal } = c;
  const out: string[] = [];
  out.push(`<rect width="85" height="55" fill="${pal.paper}"/>`);
  out.push(lab(c, 6, 9, "Batch office", 1.6, pal.ink2));
  out.push(disp(c, 6, 17, "The studio", 5, pal.ink, "start", c.cfg.disp === "wide" ? Math.max(c.cfg.dw, 300) : 380));
  out.push(hair(6, 22, 79, 22, pal.ink, 0.15));
  const rows = [
    ["01", "Write", "studio@halvarre.example"],
    ["02", "Visit", "Workshop visits by appointment"],
    ["03", "Read", "halvarre.example/ingredients"],
  ];
  rows.forEach(([i, k, v], r) => {
    const y = 28 + r * 5.4;
    out.push(lab(c, 6, y, i, 1.4, pal.ink2));
    out.push(lab(c, 13, y, k, 1.4, pal.ink));
    out.push(serif(c, 30, y, v, 2.3, pal.ink));
    out.push(hair(6, y + 2, 79, y + 2, pal.line, 0.12));
  });
  out.push(markGroup(71, 41, 8, pal.accent));
  out.push(lab(c, 6, 49, FICTIONAL_LINE, 1.25, pal.ink2));
  return out.join("");
}

/** Square social post, 1080 × 1080 units. */
export function socialSquare(c: Ctx, drawing: string): string {
  const { pal, prod } = c;
  const words = NUMBER_WORDS[prod.ingredients.length];
  return (
    `<rect width="1080" height="1080" fill="${pal.paper}"/>` +
    `<g transform="translate(600 30) scale(2.2)">${drawing}</g>` +
    disp(c, 80, 640, `${words.charAt(0).toUpperCase() + words.slice(1)} ingredients.`, 100, pal.ink) +
    disp(c, 80, 752, "Each one named.", 100, pal.ink) +
    hair(80, 900, 1000, 900, pal.ink, 1.5) +
    wordmarkGroup(80, 940, 34, pal.ink) +
    lab(c, 1000, 966, `${prod.name} ${prod.no}`, 18, pal.ink2, "end") +
    lab(c, 80, 1030, FICTIONAL_LINE, 15, pal.ink2)
  );
}

/** Portrait social post, 1080 × 1350 units: the batch announcement. */
export function socialPortrait(c: Ctx, id: string): string {
  const { pal, prod } = c;
  return (
    `<rect width="1080" height="1350" fill="${pal.night}"/>` +
    `<rect x="0" y="880" width="1080" height="470" fill="${pal.ink}" fill-opacity="0.18"/>` +
    `<g transform="translate(330 300) scale(3.4)">${productModel(c, id, -0.7)}</g>` +
    lab(c, 80, 120, `${prod.batch} · Example data`, 20, pal.accentOnNight) +
    disp(c, 80, 210, "The winter batch.", 72, pal.onNight) +
    serif(c, 80, 1240, "Bottled in the cold months, in small numbers.", 34, pal.onNight) +
    wordmarkGroup(80, 1272, 26, pal.onNight) +
    lab(c, 1000, 1296, FICTIONAL_LINE, 15, pal.onNight, "end")
  );
}

/** Link card, 1200 × 630 units. */
export function socialLink(c: Ctx, id: string): string {
  const { pal, prod } = c;
  return (
    `<rect width="1200" height="630" fill="${pal.board}"/>` +
    `<g transform="translate(760 36) scale(2.6)">${cartonModel(c, id)}</g>` +
    lab(c, 70, 100, "Ingredients", 18, pal.boardInk) +
    disp(c, 70, 200, `${prod.name} ${prod.no}`, 64, pal.boardInk) +
    serif(c, 70, 262, prod.line, 30, pal.boardInk) +
    wordmarkGroup(70, 500, 30, pal.boardInk) +
    lab(c, 70, 580, FICTIONAL_LINE, 15, pal.boardInk)
  );
}

/** Light study scene: a bottle on a surface under a window, for imagery direction. 0..240 × 0..200. */
export function lightStudy(c: Ctx, id: string, light: number, tone: "morning" | "noon" | "blue"): string {
  const { pal } = c;
  const wall = tone === "blue" ? pal.night : pal.paper;
  const floor = tone === "blue" ? pal.ink : pal.board;
  const windowX = light < 0 ? 18 : 150;
  const glow = tone === "blue" ? 0.16 : tone === "noon" ? 0.5 : 0.75;
  return (
    `<defs><linearGradient id="${id}-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${floor}" stop-opacity="0.75"/><stop offset="1" stop-color="${floor}"/></linearGradient>` +
    `<linearGradient id="${id}-beam" x1="${light < 0 ? 0 : 1}" y1="0" x2="${light < 0 ? 1 : 0}" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="${glow}"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient></defs>` +
    `<rect width="240" height="200" fill="${wall}"/>` +
    `<rect y="150" width="240" height="50" fill="url(#${id}-floor)"/>` +
    `<polygon points="${windowX},0 ${windowX + 72},0 ${windowX + 72 - light * 70},150 ${windowX - light * 70},150" fill="url(#${id}-beam)"/>` +
    `<g transform="translate(78 17) scale(0.7)">${productModel(c, id, light, { label: true })}</g>`
  );
}

export function frame(viewW: number, viewH: number, body: string, title: string): string {
  return svgDoc(viewW, viewH, body, { title, desc: FICTIONAL_LINE });
}
