/*
 * True isometric projection for the system drawing. Plan axis X runs
 * down-right on screen, plan axis Y runs down-left, Z is up.
 */
export type Pt = [number, number];

const C = Math.cos(Math.PI / 6);
const S = 0.5;

/** Screen offset of a plan vector (x, y) lifted by z. */
export const iso = (x: number, y: number, z = 0): Pt => [(x - y) * C, (x + y) * S - z];

export const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
export const lerp = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
export const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const pts = (list: Pt[]) => list.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

/** The three visible faces of a box standing on `g` (screen point of its plan centre). */
export function box(g: Pt, a: number, b: number, h: number, z0 = 0) {
  const P = (x: number, y: number, z: number) => add(g, iso(x, y, z + z0));
  const ha = a / 2;
  const hb = b / 2;
  return {
    top: [P(-ha, -hb, h), P(ha, -hb, h), P(ha, hb, h), P(-ha, hb, h)] as Pt[],
    right: [P(ha, -hb, 0), P(ha, hb, 0), P(ha, hb, h), P(ha, -hb, h)] as Pt[],
    left: [P(-ha, hb, 0), P(ha, hb, 0), P(ha, hb, h), P(-ha, hb, h)] as Pt[],
    /** Lowest visible point, for placing labels under the block. */
    foot: P(ha, hb, 0),
    P,
  };
}

/** A point at distance `k` along a polyline (0..1 of its length). */
export function along(line: Pt[], k: number): Pt {
  const lens = line.slice(1).map((p, i) => dist(line[i], p));
  const total = lens.reduce((x, y) => x + y, 0);
  let d = Math.max(0, Math.min(1, k)) * total;
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i] || i === lens.length - 1) return lerp(line[i], line[i + 1], lens[i] ? Math.min(1, d / lens[i]) : 1);
    d -= lens[i];
  }
  return line[line.length - 1];
}

/** CSS matrix that maps flat text onto the left (+y) face, reading along X. */
export const LEFT_FACE = `matrix(${C.toFixed(4)},${S},0,1,0,0)`;
/** CSS matrix that maps flat text onto the right (+x) face, reading along -Y. */
export const RIGHT_FACE = `matrix(${C.toFixed(4)},${-S},0,1,0,0)`;
