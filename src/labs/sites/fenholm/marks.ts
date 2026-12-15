/* Copyright (c) 2026 Ascervon. Fictional demonstration brand assets. Not licensed under MIT; terms of use are proposed and pending legal review. Code in other files is MIT.
 *
 * The Fenholm wordmark and mark, as geometry. Fictional brand · example by
 * Ascervon Labs: these marks may not be used as the identity of a real
 * business.
 *
 * The wordmark is lettered, not typeset: each capital is a single pen line
 * on a 10-unit construction grid, the way lettering was once drawn on a
 * sheet with a stencil and a technical pen. Because it is geometry, it can
 * be narrowed with the identity's width setting and drawn with any pen
 * weight, and it needs no font when exported.
 */

/** Single-stroke capitals on a 10-unit cap height. Absolute commands only (M L H V C A). */
const LETTERS: Record<string, { w: number; d: string }> = {
  A: { w: 6.6, d: "M0 10L3.3 0L6.6 10M1.2 6.4H5.4" },
  C: { w: 6.2, d: "M6.2 2.6A3.1 2.6 0 0 0 0 2.6V7.4A3.1 2.6 0 0 0 6.2 7.4" },
  E: { w: 5.8, d: "M5.8 0H0V10H5.8M0 4.8H4.6" },
  F: { w: 5.8, d: "M0 10V0H5.8M0 4.8H4.6" },
  G: { w: 6.2, d: "M6.2 2.6A3.1 2.6 0 0 0 0 2.6V7.4A3.1 2.6 0 0 0 6.2 7.4V5.2H3.6" },
  H: { w: 6.2, d: "M0 0V10M6.2 0V10M0 4.8H6.2" },
  I: { w: 0, d: "M0 0V10" },
  L: { w: 5.4, d: "M0 0V10H5.4" },
  M: { w: 7.8, d: "M0 10V0L3.9 7.4L7.8 0V10" },
  N: { w: 6.4, d: "M0 10V0L6.4 10V0" },
  // O: the G's two half-ellipses joined by straight sides; the pen starts and ends mid-side so the caps overlap on a straight.
  O: { w: 6.2, d: "M6.2 5V2.6A3.1 2.6 0 0 0 0 2.6V7.4A3.1 2.6 0 0 0 6.2 7.4V5" },
  R: { w: 6.2, d: "M0 10V0H3.5A2.55 2.55 0 0 1 3.5 5.1L6.2 10M3.5 5.1H0" },
  S: { w: 6, d: "M6 2.5A3 2.5 0 0 0 0 2.5C0 5.1 6 4.9 6 7.5A3 2.5 0 0 1 0 7.5" },
  T: { w: 6.4, d: "M0 0H6.4M3.2 0V10" },
  W: { w: 9.2, d: "M0 0L2.2 10L4.6 2.2L7 10L9.2 0" },
  " ": { w: 2.4, d: "" },
};

/** Scales x coordinates (and arc x radii) of an absolute path, then shifts it. */
function transform(d: string, sx: number, dx: number): string {
  const tokens = d.match(/[MLHVCA]|-?\d*\.?\d+/g) ?? [];
  const out: string[] = [];
  let cmd = "";
  let args: number[] = [];
  const flush = () => {
    if (!cmd) return;
    const n = args;
    const fx = (v: number) => +(v * sx + dx).toFixed(3);
    const r = (v: number) => +v.toFixed(3);
    if (cmd === "M" || cmd === "L") out.push(cmd + fx(n[0]) + " " + r(n[1]));
    else if (cmd === "H") out.push("H" + fx(n[0]));
    else if (cmd === "V") out.push("V" + r(n[0]));
    else if (cmd === "C") out.push(`C${fx(n[0])} ${r(n[1])} ${fx(n[2])} ${r(n[3])} ${fx(n[4])} ${r(n[5])}`);
    else if (cmd === "A") out.push(`A${r(n[0] * sx)} ${r(n[1])} ${n[2]} ${n[3]} ${n[4]} ${fx(n[5])} ${r(n[6])}`);
  };
  for (const t of tokens) {
    if (/[A-Z]/.test(t)) {
      flush();
      cmd = t;
      args = [];
    } else args.push(Number(t));
  }
  flush();
  return out.join("");
}

export type Lettering = { d: string; width: number; height: number; pen: number };

/**
 * Letters a line of capitals.
 * @param width horizontal proportion, 0.8 (narrow) to 1.2 (wide); 1 is the drawn master
 * @param pen stroke width in grid units (cap height is 10)
 */
export function letter(text: string, { width = 1, pen = 1.3, tracking = 2.9 }: { width?: number; pen?: number; tracking?: number } = {}): Lettering {
  let x = 0;
  const parts: string[] = [];
  const chars = [...text.toUpperCase()].filter((c) => LETTERS[c]);
  chars.forEach((c, i) => {
    const g = LETTERS[c];
    if (g.d) parts.push(transform(g.d, width, x));
    x += g.w * width + (i < chars.length - 1 ? tracking : 0);
  });
  return { d: parts.join(""), width: x, height: 10, pen };
}

/** Width setting (Archivo wdth 62 to 100) mapped to the lettering's proportion. */
export function widthFromAxis(wdth: number): number {
  return 0.82 + ((Math.min(100, Math.max(62, wdth)) - 62) / 38) * 0.3;
}

/* The mark, "the cut": a section marker. A circle split by the cutting line,
   the line running on past the circle, and a solid survey red triangle that
   says which way to look. Drawn on a 48-unit square. */
export const MARK = {
  size: 48,
  circle: { cx: 20, cy: 24, r: 13 },
  line: "M2 24H46",
  pointer: "M35.4 24H46L35.4 13.4Z",
};

export type MarkColours = { ink: string; accent: string; paper?: string };

/** The mark as a standalone SVG document. */
export function markSvg({ ink, accent, paper }: MarkColours, pen = 2.6, title = "Fenholm mark"): string {
  const { size, circle, line, pointer } = MARK;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size * 4}" height="${size * 4}" role="img" aria-label="${title}">
  <title>${title} (fictional brand · example by Ascervon Labs)</title>
  ${paper ? `<rect width="${size}" height="${size}" fill="${paper}"/>` : ""}
  <circle cx="${circle.cx}" cy="${circle.cy}" r="${circle.r}" fill="none" stroke="${ink}" stroke-width="${pen}"/>
  <path d="${line}" fill="none" stroke="${ink}" stroke-width="${pen}" stroke-linecap="square"/>
  <path d="${pointer}" fill="${accent}"/>
</svg>
`;
}

/** The wordmark as a standalone SVG document. */
export function wordmarkSvg({ ink, paper }: MarkColours, opts: { width?: number; pen?: number } = {}, title = "Fenholm"): string {
  const l = letter("FENHOLM", opts);
  const pad = l.pen;
  const w = +(l.width + pad * 2).toFixed(2);
  const h = +(l.height + pad * 2).toFixed(2);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${w} ${h}" width="${Math.round(w * 8)}" height="${Math.round(h * 8)}" role="img" aria-label="${title}">
  <title>${title} wordmark (fictional brand · example by Ascervon Labs)</title>
  ${paper ? `<rect x="${-pad}" y="${-pad}" width="${w}" height="${h}" fill="${paper}"/>` : ""}
  <path d="${l.d}" fill="none" stroke="${ink}" stroke-width="${l.pen}" stroke-linecap="square" stroke-linejoin="miter" stroke-miterlimit="2.5"/>
</svg>
`;
}

/** Mark and wordmark side by side; the wordmark's cap height equals the mark's circle radius times two minus one pen. */
export function lockupSvg({ ink, accent, paper }: MarkColours, opts: { width?: number; pen?: number } = {}, title = "Fenholm"): string {
  const l = letter("FENHOLM", opts);
  const scale = 2.0; // 10-unit cap height becomes 20 units, against a 48-unit mark
  const gap = 10;
  const markPen = 2.6;
  const x0 = MARK.size + gap;
  const w = x0 + l.width * scale + l.pen * scale;
  const h = MARK.size;
  const ty = (h - 10 * scale) / 2;
  const { circle, line, pointer } = MARK;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w.toFixed(2)} ${h}" width="${Math.round(w * 4)}" height="${h * 4}" role="img" aria-label="${title}">
  <title>${title} lockup (fictional brand · example by Ascervon Labs)</title>
  ${paper ? `<rect width="${w.toFixed(2)}" height="${h}" fill="${paper}"/>` : ""}
  <circle cx="${circle.cx}" cy="${circle.cy}" r="${circle.r}" fill="none" stroke="${ink}" stroke-width="${markPen}"/>
  <path d="${line}" fill="none" stroke="${ink}" stroke-width="${markPen}" stroke-linecap="square"/>
  <path d="${pointer}" fill="${accent}"/>
  <g transform="translate(${x0} ${ty}) scale(${scale})"><path d="${l.d}" fill="none" stroke="${ink}" stroke-width="${l.pen}" stroke-linecap="square" stroke-linejoin="miter" stroke-miterlimit="2.5"/></g>
</svg>
`;
}
