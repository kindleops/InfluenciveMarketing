import type { MapVisual } from "@/content/commercial/chapters/types";

/*
 * A printed town plan, set out from a page's own numbers (its center, its
 * reach and its places), so each page has its own town and always the same
 * one. The plan is 1000 by 660 units, the area the places are given in, and
 * runs on to both sides of it for a drawing as wide as the screen.
 */

const X0 = -520;
const X1 = 1520;
const Y0 = -10;
const Y1 = 670;

type P = [number, number];

/** A small generator with a memory of one number: the same seed, the same town. */
function dice(seed: number) {
  let a = seed >>> 0;
  return (from = 0, to = 1) => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return from + (to - from) * (((t ^ (t >>> 14)) >>> 0) / 4294967296);
  };
}

const r = Math.round;
const shape = (ps: P[]) => ps.map(([x, y], i) => `${i ? "L" : "M"}${r(x)} ${r(y)}`).join("") + "Z";

export function townPlan({ center, radius, pins }: Pick<MapVisual, "center" | "radius" | "pins">) {
  const seed = pins.reduce((n, p) => Math.imul(n, 31) + p.x * 101 + p.y * 7, center.x * 997 + center.y * 89 + radius * 13);
  const roll = dice(seed);
  const cx = center.x * 10;
  const cy = center.y * 6.6;

  // The river: a slow wave across the plan, on the far side of the center.
  const under = cy < 330 ? 1 : -1;
  const level = cy + under * roll(150, 215);
  const swell = roll(34, 62);
  const length = roll(620, 900);
  const phase = roll(0, 6.28);
  const fall = roll(-0.08, 0.08);
  const river = (x: number) => level + swell * Math.sin((x / length) * 6.28 + phase) + swell * 0.4 * Math.sin((x / length) * 14.1 + phase * 2) + (x - 500) * fall;
  const width = roll(38, 54);

  // Two quarters, one on each bank, each with its own direction of streets.
  const turn = roll(-0.34, 0.34);
  const quarters = [turn, turn + (roll() > 0.5 ? 1 : -1) * roll(0.24, 0.46)];

  const spots: P[] = [[cx, cy], ...pins.map((p): P => [p.x * 10, p.y * 6.6])];
  // The park lies where it covers no name.
  let park: P = [0, 0];
  let best = -1;
  for (let i = 0; i < 60; i++) {
    const p: P = [roll(90, 910), roll(80, 580)];
    const far = Math.min(...spots.map(([x, y]) => Math.hypot(x - p[0], (y - p[1]) * 1.5)), Math.abs(river(p[0]) - p[1]) * 1.4);
    if (far > best) [best, park] = [far, p];
  }
  const [pw, ph] = [roll(70, 98), roll(44, 60)];

  let blocks = "";
  let houses = "";
  let green = "";
  quarters.forEach((a, bank) => {
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const at = (u: number, v: number): P => [500 + u * c - v * s, 330 + u * s + v * c];
    let u = -1250;
    for (let col = 0; u < 1250; col++) {
      const bw = roll(62, 112);
      let v = -700 + roll(0, 30);
      for (let row = 0; v < 700; row++) {
        const bh = roll(44, 66);
        const [mx, my] = at(u + bw / 2, v + bh / 2);
        const out = mx < X0 || mx > X1 || my < Y0 - 30 || my > Y1 + 30;
        const off = river(mx) - my;
        const here = !out && off > 0 === (bank === 0) && Math.abs(off) > width / 2 + 34;
        const inPark = Math.abs(mx - park[0]) < pw && Math.abs(my - park[1]) < ph;
        if (here && inPark) green += shape([at(u - 4, v - 4), at(u + bw + 4, v - 4), at(u + bw + 4, v + bh + 4), at(u - 4, v + bh + 4)]);
        else if (here) {
          blocks += shape([at(u, v), at(u + bw, v), at(u + bw, v + bh), at(u, v + bh)]);
          // Two rows of houses, back to back, each as deep as its owner built it.
          for (const front of [0, 1]) {
            const edge = front ? v + bh - 3 : v + 3;
            const inward = front ? -1 : 1;
            const ps: P[] = [at(u + 3, edge)];
            let x = u + 3;
            const lots = bw > 88 ? 4 : 3;
            for (let k = 0; k < lots; k++) {
              const d = roll(0.2, 0.4) * bh * inward;
              const w = (bw - 6) / lots;
              ps.push(at(x, edge + d), at(x + w, edge + d));
              x += w;
            }
            ps.push(at(u + bw - 3, edge));
            houses += shape(ps);
          }
        }
        v += bh + (row % 5 === 4 ? 17 : 9);
      }
      u += bw + (col % 4 === 3 ? 19 : 10);
    }
  });

  // Smooth: each point pulls the curve, which passes halfway between them.
  const along = (d: number) => {
    const y = (x: number) => river(x) + d;
    let path = `M${X0 - 60} ${r(y(X0 - 60))}`;
    for (let x = X0; x <= X1 + 60; x += 60) path += `Q${x} ${r(y(x))} ${x + 30} ${r((y(x) + y(x + 60)) / 2)}`;
    return path;
  };
  const steep = (roll() > 0.5 ? 1 : -1) * roll(0.16, 0.42);
  const road = (dx: number, k: number) => `M${r(cx + dx - 330 * k)} ${Y0}L${r(cx + dx + 350 * k)} ${Y1}`;
  const far = (cx < 500 ? 1 : -1) * roll(330, 420);
  return {
    blocks,
    houses,
    green,
    river: along(0),
    width: r(width),
    /** The main road past the business, its sister beyond, and the road along the bank. */
    roads: [road(38, steep), road(far, -steep * 0.7), along((under * -1) * (width / 2 + 20)), `M${X0} ${r(cy + 34 + turn * -400)}L${X1} ${r(cy + 34 + turn * 620)}`],
    rail: `M${X0} ${r(330 - under * 250 + roll(-20, 20))}C${r(roll(100, 260))} ${r(330 - under * 190)} ${r(roll(600, 760))} ${r(330 - under * roll(230, 300))} ${X1} ${r(330 - under * 170)}`,
  };
}
