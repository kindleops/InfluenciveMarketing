import { CHANNELS, type Channel } from "./model";

/*
 * Where the light goes. Two axes, along the bench and across it, each 0 to
 * 1000; the page lays the bench on its side or stands it up. Across is the
 * count, so two beams at one height are two systems saying one number.
 */

/** Where each pane stands, and how thick it is. */
export const PANES = [196, 292, 388, 484, 580];
export const THICK = 58;
export const START = 128;
/** Stood up, the drawing starts here: nothing happens before it. */
export const TOP = 80;
/** The prism's face, its far corner, and where the colours land. */
export const FACE = 744;
export const OUT = 800;
export const LAND = 874;

export type Way = { wide: boolean };
/** A count's place across the bench. Stood up, the left third is kept for the panes' names. */
export const across = (n: number, max: number, wide: boolean) => (wide ? 930 - (n / max) * 850 : 340 + (n / max) * 590);
const at = (along: number, over: number, wide: boolean) => (wide ? `${along.toFixed(1)} ${over.toFixed(1)}` : `${over.toFixed(1)} ${along.toFixed(1)}`);

/** One system's light: level between the panes, bent inside each by the orders it settles. */
export function beam(steps: number[], max: number, wide: boolean) {
  const from = wide ? START : TOP;
  let d = `M${at(from, across(steps[0], max, wide), wide)}`;
  PANES.forEach((p, i) => {
    d += `L${at(p, across(steps[i], max, wide), wide)}L${at(p + THICK, across(steps[i + 1], max, wide), wide)}`;
  });
  return `${d}L${at(FACE, across(steps[5], max, wide), wide)}`;
}

/** The orders nobody can place: a haze on the far side of the agreed light. */
export function haze(n: number, unknown: number, max: number, wide: boolean) {
  const a = across(n, max, wide);
  const b = across(n + unknown, max, wide);
  const s = PANES[4] + THICK;
  return `M${at(s, a, wide)}L${at(s + 60, b, wide)}L${at(FACE, b, wide)}L${at(FACE, a, wide)}Z`;
}

/** Inside the prism, from its face to its far corner. */
export const inside = (n: number, max: number, wide: boolean) => `M${at(FACE, across(n, max, wide), wide)}L${at(OUT, 500, wide)}`;

/** The colours, each as broad as the orders it is credited with. */
export function colours(by: Record<Channel, number>, wide: boolean) {
  const total = CHANNELS.reduce((a, c) => a + by[c.key], 0) || 1;
  const gap = 26;
  const room = 860 - gap * (CHANNELS.length - 1);
  let edge = 70;
  return CHANNELS.map((c, i) => {
    const size = (by[c.key] / total) * room;
    const a = edge;
    const b = edge + size;
    edge = b + gap;
    // Thin where it leaves the glass, in the order it will land.
    const s = 476 + i * 10;
    const mid = (OUT + LAND) / 2;
    const curve = (y0: number, y1: number) => `C${at(mid, y0, wide)} ${at(mid - 20, y1, wide)} ${at(LAND, y1, wide)}`;
    const back = (y0: number, y1: number) => `C${at(mid - 20, y1, wide)} ${at(mid, y0, wide)} ${at(OUT, y0, wide)}`;
    const m = (a + b) / 2;
    // A channel with nothing still has its place: the line its colour would have taken.
    const line = `M${at(OUT, s + 4, wide)}${curve(s + 4, m)}L${at(1000, m, wide)}`;
    return { key: c.key, mid: m, line, d: `M${at(OUT, s, wide)}${curve(s, a)}L${at(1000, a, wide)}L${at(1000, b, wide)}L${at(LAND, b, wide)}${back(s + 9, b)}Z` };
  });
}

/** Push labels apart so none covers another; order is kept. */
export function spread(xs: number[], min: number, lo: number, hi: number) {
  const order = xs.map((x, i) => ({ x, i })).sort((a, b) => a.x - b.x);
  for (let k = 0; k < 40; k++)
    for (let j = 1; j < order.length; j++) {
      const short = min - (order[j].x - order[j - 1].x);
      if (short > 0.01) {
        order[j].x += short / 2;
        order[j - 1].x -= short / 2;
      }
    }
  const under = Math.max(0, lo - order[0].x);
  const over = Math.max(0, order.at(-1)!.x - hi);
  const out: number[] = [];
  for (const o of order) out[o.i] = Math.min(hi, o.x + under - over);
  return out;
}

/**
 * Names under bands, in order, each as near its own band as the ones after it
 * allow. `half` is half of each name's breadth and `gap` the air between two.
 */
export function settle(xs: number[], half: number[], gap: number) {
  const out = [...xs];
  for (let i = xs.length - 1; i >= 0; i--) out[i] = Math.min(out[i], i === xs.length - 1 ? 1000 - half[i] : out[i + 1] - half[i + 1] - half[i] - gap);
  for (let i = 0; i < xs.length; i++) out[i] = Math.max(out[i], i === 0 ? half[i] : out[i - 1] + half[i - 1] + half[i] + gap);
  return out;
}
