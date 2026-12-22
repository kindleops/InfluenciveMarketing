/*
 * The three marks, as geometry. Each is a function from a handful of numbers
 * to paths on a 100-unit square, so a change of position moves the drawing
 * itself, and every size gets its own cut:
 *
 *   hawser   Harbeck Towage: an H of two bollards with a towline made fast
 *            across them. The line's sag and weight are the position.
 *   tiles    Saggar Tile Works: an S from two tiles, one convex and one
 *            concave, each used twice. The joint and the curve move.
 *   string   Sordino Hall: a string in its second harmonic, seen at several
 *            moments of one swing. Its spread and weight move.
 *
 * `fix` runs from 0 (as measured) to 1 (corrected by eye). Pure functions,
 * no React: the page, the 16 pixel raster and the tests read one drawing.
 */

export type Cut = "micro" | "small" | "master" | "large";
export type Kind = "hawser" | "tiles" | "string";

export type HawserShape = { post: number; round: number; sag: number; line: number; lean: number; gap: number };
export type TilesShape = { joint: number; curve: number; bite: number; soft: number; loose: number; turn?: number };
export type StringShape = { lines: number; reach: number; inner: number; weight: number; amp?: number };
export type Shape = HawserShape | TilesShape | StringShape;

/** One piece of a mark: a path, and where it sits. */
export type Piece = { d: string; at?: string };

const n = (v: number) => {
  const r = Math.round(v * 100) / 100;
  return Object.is(r, -0) ? "0" : String(r);
};

/** The 16 pixel cuts are drawn on the pixels: every straight edge falls on a whole one. */
const PX = 100 / 16;
const snap = (v: number, least = 0) => Math.max(least, Math.round(v / PX)) * PX;

/* ---- Hawser -------------------------------------------------------------- */

/** The gap either side of the line where it crosses a post, in units of 100. */
export const hawserGap = (s: HawserShape, cut: Cut) => (cut === "micro" ? 0 : cut === "small" ? s.gap + 1.5 : cut === "large" ? s.gap * 0.66 : s.gap);

export function hawser(s: HawserShape, cut: Cut = "master", fix = 1): Piece[] {
  const micro = cut === "micro";
  const gap = hawserGap(s, cut);
  const post = micro ? snap(s.post, 4) : s.post;
  const line = micro ? snap(s.line, 2) : s.line + 1.8 * (1 - fix);
  const r = micro ? Math.min(s.round, 3) : s.round;
  const lean = Math.tan((s.lean * Math.PI) / 180);
  // A leaning H is drawn a little narrower, so it takes the same room.
  const L = (micro ? PX : 6) + lean * 28;
  const R = 100 - L;
  const T = micro ? PX : 5;
  const B = 100 - T;
  const sag = micro ? snap(s.sag * 0.7) : s.sag;
  // By measure the line crosses at the middle. By eye that reads low, so it is lifted.
  const lifted = 50 - line / 2 - sag * 0.5 - 3 * fix;
  const y = micro ? snap(lifted) : lifted;
  const k = (x: number, v: number) => `${n(x + (50 - v) * lean)} ${n(v)}`;
  const block = (a: number, t: number, b: number, u: number) => {
    const c = Math.min(r, (u - t) / 2, (b - a) / 2);
    return `M${k(a + c, t)}L${k(b - c, t)}Q${k(b, t)} ${k(b, t + c)}L${k(b, u - c)}Q${k(b, u)} ${k(b - c, u)}L${k(a + c, u)}Q${k(a, u)} ${k(a, u - c)}L${k(a, t + c)}Q${k(a, t)} ${k(a + c, t)}Z`;
  };
  const x1 = L + post;
  const x2 = R - post;
  // Drawn at one height all along, the hanging line looks thin at its foot; it gains a little there.
  const foot = sag > 0 ? 1.4 * fix : 0;
  if (micro)
    return [
      { d: block(L, T, x1, B) + block(x2, T, R, B) + `M${k(x1 - 2, y)}L${k(x1, y)}Q${k(50, y + 2 * sag)} ${k(x2, y)}L${k(x2 + 2, y)}L${k(x2 + 2, y + line)}L${k(x2, y + line)}Q${k(50, y + line + 2 * sag)} ${k(x1, y + line)}L${k(x1 - 2, y + line)}Z` },
    ];
  const c = Math.min(r, line / 2);
  return [
    { d: block(L, T, x1, y - gap) + block(x2, T, R, y - gap) + block(L, y + line + gap, x1, B) + block(x2, y + line + gap, R, B) },
    {
      d: `M${k(L + c, y)}L${k(x1, y)}Q${k(50, y + 2 * sag)} ${k(x2, y)}L${k(R - c, y)}Q${k(R, y)} ${k(R, y + c)}L${k(R, y + line - c)}Q${k(R, y + line)} ${k(R - c, y + line)}L${k(x2, y + line)}Q${k(50, y + line + 2 * (sag + foot))} ${k(x1, y + line)}L${k(L + c, y + line)}Q${k(L, y + line)} ${k(L, y + line - c)}L${k(L, y + c)}Q${k(L, y)} ${k(L + c, y)}Z`,
    },
  ];
}

/* ---- Tiles --------------------------------------------------------------- */

type TileOpts = { curve: number; bite: number; soft: number; over?: number; blunt?: number };

/** One tile on a t-unit square. `a` is convex, rounded at its top left; `b` is concave, bitten at its bottom right. */
export function tile(which: "a" | "b", t: number, o: TileOpts): string {
  const q = o.curve;
  const c = Math.max(0.01, o.soft);
  if (which === "a") {
    // The curve swells past the square it belongs to, so it looks as large as its neighbours.
    const v = o.over ?? 0;
    const i = (1 - q) * t - v;
    return `M0 ${n(t - c)}L0 ${n(t)}C${n(-v * 0.4)} ${n(i)} ${n(i)} ${n(-v * 0.4)} ${n(t - c)} 0Q${n(t)} 0 ${n(t)} ${n(c)}L${n(t)} ${n(t - c)}Q${n(t)} ${n(t)} ${n(t - c)} ${n(t)}L${n(c)} ${n(t)}Q0 ${n(t)} 0 ${n(t - c)}Z`;
  }
  const b = o.bite * t;
  const e = Math.max(0.01, o.blunt ?? 0);
  const c2 = Math.min(c, (t - b) * 0.5);
  return `M${n(c)} 0L${n(t - c2)} 0Q${n(t)} 0 ${n(t)} ${n(c2)}L${n(t)} ${n(t - b - e)}Q${n(t)} ${n(t - b)} ${n(t - e)} ${n(t - b)}C${n(t - b * q - e * 0.4)} ${n(t - b)} ${n(t - b)} ${n(t - b * q - e * 0.4)} ${n(t - b)} ${n(t - e)}Q${n(t - b)} ${n(t)} ${n(t - b - e)} ${n(t)}L${n(c2)} ${n(t)}Q0 ${n(t)} 0 ${n(t - c2)}L0 ${n(c)}Q0 0 ${n(c)} 0Z`;
}

/** The joint between tiles, in units of 100. */
export const tilesJoint = (s: TilesShape, cut: Cut) => (cut === "micro" ? 2 * PX : cut === "small" ? s.joint + 1.6 : cut === "large" ? s.joint * 0.7 : s.joint);

export const tileOpts = (s: TilesShape, cut: Cut = "master", fix = 1): TileOpts => ({
  curve: s.curve,
  bite: cut === "micro" ? Math.min(0.72, s.bite + 0.04) : s.bite,
  soft: cut === "micro" ? 0 : s.soft,
  over: cut === "micro" ? 0 : 2.2 * fix,
  blunt: cut === "micro" ? 0 : Math.max(s.soft * 0.8, 1.3 * fix),
});

export function tiles(s: TilesShape, cut: Cut = "master", fix = 1): Piece[] {
  const joint = tilesJoint(s, cut);
  const m = cut === "micro" ? 0 : 5;
  const t = (100 - 2 * m - joint) / 2;
  const o = tileOpts(s, cut, fix);
  const a = tile("a", t, o);
  const b = tile("b", t, o);
  const w = cut === "micro" ? 0 : s.loose;
  const far = m + t + joint;
  const mid = t / 2;
  const q = (s.turn ?? 0) * 90;
  const put = (x: number, y: number, r: number) => `translate(${n(x)} ${n(y)}) rotate(${n(r)} ${n(mid)} ${n(mid)})`;
  return [
    { d: a, at: put(m, m, -w + q) },
    { d: b, at: put(far, m, w * 0.7 - q) },
    { d: b, at: put(m, far, 180 + w * 0.6 - q) },
    { d: a, at: put(far, far, 180 - w * 0.8 + q) },
  ];
}

/* ---- String -------------------------------------------------------------- */

/** How many moments of the swing a cut draws. */
export function stringLines(s: StringShape, cut: Cut) {
  const N = Math.round(s.lines);
  if (cut === "micro") return 1;
  if (cut === "small") return Math.max(3, Math.ceil(N / 2));
  if (cut === "large") return N + Math.max(2, Math.floor(N / 2));
  return N;
}

/**
 * The 16 pixel cut: the whole swing as one solid stroke, full where the string
 * swings and thin where it is held. Both bellies are four whole pixels wide
 * with upright sides, and the ends reach the first and last row. Lines any
 * finer than this turn to grey, so all three positions share it.
 */
const SWING = (() => {
  const [out, inn, m, f, e, node] = [2, 6, 4, 1, 1.2, 1.9];
  const p = (x: number, y: number) => `${n(x * PX)} ${n(y * PX)}`;
  // One side of the stroke, and the same side turned half a turn about the crossing.
  const side = (t: (x: number, y: number) => string) =>
    `C${t(8 - e - (8 - e - out) * 0.9, (m - f) * 0.35)} ${t(out, (m - f) * 0.55)} ${t(out, m - f)}L${t(out, m + f)}` +
    `C${t(out, m + f + (3 - f + 1) * 0.45)} ${t(out + (8 - node - out) * 0.1, m + f + (4 - f) * 0.65)} ${t(8 - node, 8)}` +
    `C${t(8 - node + (8 - inn + node) * 0.9, 8 + (4 - f) * 0.35)} ${t(16 - inn, 8 + (4 - f) * 0.55)} ${t(16 - inn, 12 - f)}L${t(16 - inn, 12 + f)}` +
    `C${t(16 - inn, 12 + f + (4 - f) * 0.45)} ${t(16 - inn + (inn - 8 - e) * 0.1, 12 + f + (4 - f) * 0.65)} ${t(8 - e, 16)}`;
  return `M${p(8 - e, 0)}${side(p)}L${p(8 + e, 16)}${side((x, y) => p(16 - x, 16 - y))}Z`;
})();

/** Each line's swing and weight at a cut, outermost first. */
function moments(s: StringShape, cut: Cut, fix: number) {
  const N = stringLines(s, cut);
  const base = cut === "small" ? s.weight * 1.45 : cut === "large" ? s.weight * (s.lines / N) * 0.98 : s.weight;
  return Array.from({ length: N }, (_, i) => {
    const u = i / (N - 1);
    return { a: s.reach * (1 - (1 - s.inner) * u ** 1.04) * (s.amp ?? 1), w: base * (1 + fix * (0.4 - 0.5 * u)) };
  });
}

/** The narrowest white between two lines at the widest point, in units of 100. */
export function stringGap(s: StringShape, cut: Cut) {
  if (cut === "micro") return 0;
  const m = moments({ ...s, amp: 1 }, cut, 1);
  return Math.min(...m.slice(1).map((x, i) => m[i].a - m[i].w / 2 - (x.a + x.w / 2)));
}

export function string(s: StringShape, cut: Cut = "master", fix = 1): Piece[] {
  if (cut === "micro") return [{ d: SWING }];
  const top = 5;
  const bot = 95;
  const h = (bot - top) / 2;
  // Half a sine wave as two cubics (error under a thousandth).
  const half = (a: number, off: number, y0: number, dir: 1 | -1) => {
    const X = (v: number) => n(50 + off + v * a);
    const Y = (u: number) => n(y0 + (dir * h * u) / Math.PI);
    return `C${X(0.5123)} ${Y(0.5123)} ${X(1)} ${Y(1.0023)} ${X(1)} ${Y(Math.PI / 2)}C${X(1)} ${Y(Math.PI - 1.0023)} ${X(0.5123)} ${Y(Math.PI - 0.5123)} ${X(0)} ${Y(Math.PI)}`;
  };
  let d = "";
  for (const { a, w } of moments(s, cut, fix)) {
    // The lines meet at three points and would clot there; each one thins on its way in.
    const e = w * (1 - 0.66 * fix);
    const g = (w - e) / 2;
    d += `M${n(50 - e / 2)} ${top}${half(-a - g, -e / 2, top, 1)}${half(a - g, -e / 2, top + h, 1)}L${n(50 + e / 2)} ${bot}${half(a + g, e / 2, bot, -1)}${half(-a + g, e / 2, top + h, -1)}Z`;
  }
  return [{ d }];
}

/* ---- Any of them ---------------------------------------------------------- */

export function draw(kind: Kind, shape: Shape, cut: Cut = "master", fix = 1): Piece[] {
  if (kind === "hawser") return hawser(shape as HawserShape, cut, fix);
  if (kind === "tiles") return tiles(shape as TilesShape, cut, fix);
  return string(shape as StringShape, cut, fix);
}

/** The smallest gap the drawing depends on, in units of 100. */
export function finest(kind: Kind, shape: Shape, cut: Cut): number {
  if (kind === "hawser") return hawserGap(shape as HawserShape, cut);
  if (kind === "tiles") return tilesJoint(shape as TilesShape, cut);
  return stringGap(shape as StringShape, cut);
}
