/*
 * The rank model behind the local intelligence instrument: simulated, and
 * deterministic, so the server and the browser draw the same grid.
 *
 * Every listing on the invented map has a prominence for each search, and
 * each search has a reach in miles: how far searchers will look past nearer
 * listings for it. At each grid point a listing scores its prominence less
 * its distance over the search's reach, plus a little seeded noise; the
 * position at that point is the order of the scores. Nothing here is a
 * forecast or real data.
 */

/** A point on the map, in map units: the core is 1600 x 1000 and a mile is 200. */
export type Pt = { x: number; y: number };

export const MILE = 200;
/** Grid spacing at 7 x 7, map units (0.7 mi). */
export const STEP = 140;

export type Listing = { id: string; at: Pt; /** Prominence per keyword index. */ p: number[] };

/** Positions above 20 read as "20+". */
export const OUT = 21;

/** A small, fast, seeded generator (mulberry32). */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Grid points (n x n) centred on a location; the grid spans the same ground at any n. */
export function grid(center: Pt, n: number): Pt[] {
  const span = STEP * 6;
  const step = span / (n - 1);
  const out: Pt[] = [];
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) out.push({ x: center.x + (c - (n - 1) / 2) * step, y: center.y + (r - (n - 1) / 2) * step });
  return out;
}

export const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y) / MILE;

/**
 * The background field: other listings for the same searches, scattered over
 * the town, seeded per page. They are never named; they only push positions.
 */
export function field(seed: number, keywords: number, keep: (p: Pt) => boolean, count = 44): Listing[] {
  const r = rng(seed);
  const out: Listing[] = [];
  while (out.length < count) {
    const at = { x: -100 + r() * 1700, y: -60 + r() * 1120 };
    const p = Array.from({ length: keywords }, () => 0.3 + r() * 1.5);
    if (keep(at)) out.push({ id: `other-${out.length}`, at, p });
  }
  return out;
}

/** Score of a listing at a point for a keyword. */
function score(l: Listing, k: number, reach: number, at: Pt, seed: number) {
  const n = rng(hash(`${l.id}:${k}:${Math.round(at.x)}:${Math.round(at.y)}`) ^ seed)() - 0.5;
  return l.p[k] - dist(at, l.at) / reach + n * 0.5;
}

/** Every listing at a point, best first. */
export function order(at: Pt, all: Listing[], k: number, reach: number, seed: number) {
  return all.map((l) => ({ l, v: score(l, k, reach, at, seed) })).sort((a, b) => b.v - a.v).map((x) => x.l);
}

/** Positions of every listing in `who` at each point: id -> ranks[]. */
export function rankGrid(points: Pt[], who: Listing[], others: Listing[], k: number, reach: number, seed: number): Record<string, number[]> {
  const all = [...who, ...others];
  const out: Record<string, number[]> = {};
  for (const w of who) out[w.id] = [];
  for (const at of points) {
    const s = order(at, all, k, reach, seed);
    for (const w of who) out[w.id].push(Math.min(OUT, s.findIndex((x) => x.id === w.id) + 1));
  }
  return out;
}

export type Band = "top" | "mid" | "low" | "out";
export const band = (r: number): Band => (r <= 3 ? "top" : r <= 10 ? "mid" : r <= 20 ? "low" : "out");
export const label = (r: number) => (r >= OUT ? "20+" : String(r));
