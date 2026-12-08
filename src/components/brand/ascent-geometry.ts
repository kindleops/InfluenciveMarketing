/* The Ascent's geometry, shared by the component and the OG image. */

/* Geometry, in a 400 × 300 box. Each plane is a tilted glass card:
   right edge higher than the left, with a thin slab edge underneath. */
export const W = 136;
export const RISE = 36;
export const H = 104;
export const DX = 80;
export const DY = 64;
export const ORIGIN = { x: 40, y: 176 };

export const px = (i: number) => ORIGIN.x + i * DX;
export const py = (i: number) => ORIGIN.y - i * DY;
/** A point on plane i's face, by fraction across (fx) and down (fy). */
export const on = (i: number, fx: number, fy: number) => [px(i) + W * fx, py(i) - RISE * fx + H * fy] as const;

export function plane(i: number) {
  const x = px(i);
  const y = py(i);
  return {
    face: `M${x} ${y} L${x + W} ${y - RISE} L${x + W} ${y - RISE + H} L${x} ${y + H} Z`,
    slab: `M${x} ${y + H} L${x + W} ${y - RISE + H} L${x + W} ${y - RISE + H + 7} L${x} ${y + H + 7} Z`,
    edge: `M${x} ${y} L${x + W} ${y - RISE}`,
    side: `M${x + W} ${y - RISE} L${x + W} ${y - RISE + H}`,
  };
}

/* The light path: shallow in open air, steep inside each plane — the bend
   at every surface is the refraction. It leaves the top split in three. */
export const START = [-12, 250] as const;
export const EXIT = [330, 28] as const;
export const BEAM_POINTS = [START, ...[0, 1, 2].flatMap((i) => [on(i, 0.22, 0.55), on(i, 0.48, 0.12)]), EXIT];
export const BEAM = BEAM_POINTS.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
export const RAYS = [
  { d: `M${EXIT[0]} ${EXIT[1]} L412 -6`, tone: "cyan" },
  { d: `M${EXIT[0]} ${EXIT[1]} L412 12`, tone: "violet" },
  { d: `M${EXIT[0]} ${EXIT[1]} L412 30`, tone: "cobalt" },
] as const;

