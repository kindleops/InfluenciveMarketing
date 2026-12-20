import type { Pt } from "./model";

/*
 * The invented town's geography, in map units (the core is 1600 x 1000, a
 * mile is 200; the drawing runs past it on every side so the camera never
 * finds an edge). Shared by the map drawing (./Terrain) and the rank grid,
 * which leaves points in the bay out of its counts.
 */

/** The drawn extent: x, y, width, height. */
export const VIEW = { x: -1000, y: -1200, w: 3600, h: 2740 };

/** The coastline, north to south; the bay lies east of it. */
export const COAST: Pt[] = [
  { x: 1880, y: -1200 },
  { x: 1820, y: -900 },
  { x: 1760, y: -560 },
  { x: 1700, y: -200 },
  { x: 1640, y: 20 },
  { x: 1560, y: 140 },
  { x: 1470, y: 220 },
  { x: 1400, y: 330 },
  { x: 1370, y: 420 },
  { x: 1300, y: 470 },
  { x: 1235, y: 545 },
  { x: 1180, y: 640 },
  { x: 1135, y: 745 },
  { x: 1105, y: 860 },
  { x: 1090, y: 980 },
  { x: 1060, y: 1160 },
  { x: 990, y: 1540 },
  { x: 950, y: 1640 },
];

/** Mill River, from the hills to its mouth on the bay. */
export const RIVER: Pt[] = [
  { x: -1100, y: 120 },
  { x: -700, y: 180 },
  { x: -420, y: 230 },
  { x: -160, y: 210 },
  { x: 40, y: 270 },
  { x: 190, y: 300 },
  { x: 320, y: 270 },
  { x: 450, y: 320 },
  { x: 560, y: 395 },
  { x: 700, y: 430 },
  { x: 840, y: 410 },
  { x: 975, y: 465 },
  { x: 1080, y: 560 },
  { x: 1180, y: 640 },
];

/** Point in polygon (even-odd). */
export function inside(p: Pt, poly: Pt[]) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i];
    const b = poly[j];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) c = !c;
  }
  return c;
}

/** The bay as a closed polygon. */
export const SEA: Pt[] = [...COAST, { x: VIEW.x + VIEW.w, y: VIEW.y + VIEW.h }, { x: VIEW.x + VIEW.w, y: VIEW.y }];

export const inSea = (p: Pt) => inside(p, SEA);

/** A smooth path through points (Catmull-Rom as cubic Béziers). */
export function smooth(pts: Pt[], closed = false) {
  const n = pts.length;
  const at = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += `C${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return closed ? `${d}Z` : d;
}
