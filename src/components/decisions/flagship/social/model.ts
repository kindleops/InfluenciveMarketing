import { JOBS, TAKES, type Job, type Place, type Rect, type Setup, type Shoot, type Take } from "./types";
import { FRAMES } from "./frames";

/*
 * The arithmetic of a crop, and of a month. Nothing here is drawn to taste:
 * the boxes come from the scene each frame was rendered from (./frames), the
 * covered margins from how the apps lay their own buttons over a picture.
 */

/** Every frame is shot three by two. */
export const GATE = 3 / 2;

export const PLACES: Record<string, Place> = {
  reel: { key: "reel", name: "Reel or Short", ratio: 9 / 16, clear: [0.06, 0.14, 0.89, 0.65], covered: "The app’s name, buttons and caption sit over the top and the bottom third." },
  feed: { key: "feed", name: "Feed post", ratio: 4 / 5, clear: [0.035, 0.02, 0.965, 0.98], covered: "On your profile the sides are trimmed a little." },
  square: { key: "square", name: "Square", ratio: 1, clear: [0.02, 0.02, 0.98, 0.98], covered: "Nothing sits over it." },
  map: { key: "map", name: "Map listing", ratio: 4 / 3, clear: [0.02, 0.16, 0.98, 0.9], covered: "Your name and the arrows sit along the top." },
  link: { key: "link", name: "Link preview", ratio: 1.91, clear: [0.02, 0.04, 0.98, 0.84], covered: "The address runs along the bottom edge." },
  pin: { key: "pin", name: "Pin", ratio: 2 / 3, clear: [0.04, 0.05, 0.96, 0.9], covered: "The save button and the title take the corners." },
  listing: { key: "listing", name: "Listing photo", ratio: 4 / 3, clear: [0.02, 0.02, 0.98, 0.92], covered: "The photo count sits in one corner." },
};

export type Verdict = "runs" | "covered" | "lost" | "private";
export type Cut = {
  /** The window on the frame, 0 to 1. */
  x: number;
  y: number;
  w: number;
  h: number;
  verdict: Verdict;
  /** Which keep-out box is in the picture, when one is. */
  out?: string;
};

type Box = readonly [number, number, number, number];
const area = (r: Box) => Math.max(0, r[2] - r[0]) * Math.max(0, r[3] - r[1]);
const share = (r: Box, within: Box) => {
  const a = area(r);
  return a ? area([Math.max(r[0], within[0]), Math.max(r[1], within[1]), Math.min(r[2], within[2]), Math.min(r[3], within[3])]) / a : 0;
};

const frame = (shoot: string, setup: string, take: Take) => FRAMES[shoot]?.[`${setup}-${take}`] ?? { keep: null, out: {} as Record<string, Rect> };

export function size(place: Place, zoom = 1) {
  const w = place.ratio < GATE ? place.ratio / GATE : 1;
  const h = place.ratio < GATE ? 1 : GATE / place.ratio;
  return { w: w / zoom, h: h / zoom };
}

/** Judge one window: is the subject in the clear, and is anything in it that must not be? */
export function judge(shoot: string, setup: string, take: Take, place: Place, x: number, y: number, zoom = 1): Cut & { held: number } {
  const { w, h } = size(place, zoom);
  const f = frame(shoot, setup, take);
  const win: Box = [x, y, x + w, y + h];
  const c = place.clear;
  const clear: Box = [x + c[0] * w, y + c[1] * h, x + c[2] * w, y + c[3] * h];
  const out = Object.entries(f.out).find(([, r]) => share(r, win) > 0.12)?.[0];
  if (!f.keep) return { x, y, w, h, verdict: out ? "private" : "runs", out, held: 1 };
  // A subject larger than the clear area only has to fill it.
  const k = f.keep;
  const inside = share(k, win);
  const held = Math.max(share(k, clear), share(clear, k));
  const verdict: Verdict = out ? "private" : held >= 0.72 ? "runs" : inside >= 0.72 ? "covered" : "lost";
  return { x, y, w, h, verdict, out, held };
}

/** Where a careful editor would put the crop first: the whole height, tighter only if that saves it. */
export function place(shoot: string, setup: string, take: Take, p: Place): Cut & { zoom: number } {
  let best: (Cut & { zoom: number; score: number }) | null = null;
  const k = frame(shoot, setup, take).keep;
  const cx = k ? (k[0] + k[2]) / 2 : 0.5;
  for (const zoom of [1, 1.15, 1.3, 1.5]) {
    const { w, h } = size(p, zoom);
    for (let i = 0; i <= 40; i++) {
      const x = ((1 - w) * i) / 40;
      const steps = h < 0.999 ? 12 : 0;
      for (let j = 0; j <= steps; j++) {
        const y = steps ? ((1 - h) * j) / steps : 0;
        const c = judge(shoot, setup, take, p, x, y, zoom);
        const middle = Math.abs(x + w / 2 - cx);
        const score = Math.min(c.held, 0.92) * 4 - (c.verdict === "private" ? 9 : 0) - middle * 0.8 - (zoom - 1) * 2.2 - Math.abs(y + h / 2 - 0.5) * 0.1;
        if (!best || score > best.score + 1e-6) best = { x: c.x, y: c.y, w: c.w, h: c.h, verdict: c.verdict, out: c.out, zoom, score };
      }
    }
  }
  const { score: _, ...cut } = best!;
  void _;
  return cut;
}

/** The exposures of a setup that can be shown in a place at all. */
export const usable = (shoot: string, setup: string, p: Place) => TAKES.filter((t) => place(shoot, setup, t, p).verdict !== "private");

/* ---- The month ----------------------------------------------------------- */

/** Four weeks from a Monday. Tuesday, Thursday, Saturday; each asks for a job. */
export const SLOTS: readonly { day: number; job: Job }[] = [
  { day: 1, job: "found" },
  { day: 3, job: "answer" },
  { day: 5, job: "trusted" },
  { day: 8, job: "found" },
  { day: 10, job: "back" },
  { day: 12, job: "answer" },
  { day: 15, job: "found" },
  { day: 17, job: "trusted" },
  { day: 19, job: "answer" },
  { day: 22, job: "found" },
  { day: 24, job: "back" },
  { day: 26, job: "trusted" },
];
/** Days before the same setup may come round again. */
export const REST = 10;
/** Left for the visitor to fill. */
const OPEN = [4, 7, 8];

export type Plan = Record<number, string>;

/** Can this setup take this slot, given what else is planned? */
export function allowed(shoot: Shoot, plan: Plan, slot: number, key: string): "yes" | "job" | "rest" | "used" {
  const s = shoot.setups.find((x) => x.key === key);
  const { day, job } = SLOTS[slot]!;
  if (!s?.posts[job]) return "job";
  for (const [i, k] of Object.entries(plan)) {
    if (Number(i) === slot || k !== key) continue;
    const other = SLOTS[Number(i)]!;
    if (other.job === job) return "used";
    if (Math.abs(other.day - day) < REST) return "rest";
  }
  return "yes";
}

/** A full month, found by trying: the setup used least goes first. */
export function fullPlan(shoot: Shoot): Plan {
  const plan: Plan = {};
  const go = (i: number): boolean => {
    if (i === SLOTS.length) return true;
    const uses = (k: string) => Object.values(plan).filter((x) => x === k).length;
    const open = shoot.setups.filter((s) => allowed(shoot, plan, i, s.key) === "yes").sort((a, b) => uses(a.key) - uses(b.key));
    for (const s of open) {
      plan[i] = s.key;
      if (go(i + 1)) return true;
      delete plan[i];
    }
    return false;
  };
  go(0);
  return plan;
}

export function startPlan(shoot: Shoot): Plan {
  const plan = fullPlan(shoot);
  for (const i of OPEN) delete plan[i];
  return plan;
}

/** Every other day filled with whatever is to hand: the same pictures again, with nothing to do. */
export function filler(shoot: Shoot): Record<number, { setup: string; take: Take }> {
  const taken = new Set(SLOTS.map((s) => s.day));
  const out: Record<number, { setup: string; take: Take }> = {};
  let n = 0;
  for (let d = 0; d < 28; d++) {
    if (taken.has(d)) continue;
    const s = shoot.setups[(n * 3 + 7) % 8]!;
    out[d] = { setup: s.key, take: TAKES[(n + 1) % 3]! };
    n++;
  }
  return out;
}

export const jobsOf = (s: Setup) => JOBS.filter((j) => s.posts[j]);
