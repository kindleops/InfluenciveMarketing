/* The hero's shared state: the scroll director writes it, the WebGL scene and
   the reduced-motion poster read it. No three.js here, so it costs nothing on
   the critical path. Every value is 0..1 except `work` (an index). */

export type StageState = {
  /** BUILD: plates assembled, bottom row first. */
  build: number;
  /** AUTOMATE: cobalt pathways activated. */
  automate: number;
  /** GROW: louvres open, the core shows the work. */
  grow: number;
  /** 0 on the title frame, 1 once the chapters take the left column. */
  shift: number;
  /** The product the lens shows. */
  work: number;
  /** The visitor paused ambient motion. */
  paused: boolean;
};

type Listener = (s: StageState) => void;

const INITIAL: StageState = { build: 0.38, automate: 0, grow: 0, shift: 0, work: 0, paused: false };
const state: StageState = { ...INITIAL };
const listeners = new Set<Listener>();

export const stage = {
  get: () => state,
  set(patch: Partial<StageState>) {
    let changed = false;
    for (const k of Object.keys(patch) as (keyof StageState)[]) {
      if (state[k] !== patch[k]) {
        (state as Record<string, unknown>)[k] = patch[k];
        changed = true;
      }
    }
    if (changed) listeners.forEach((l) => l(state));
  },
  /** Back to the opening values. The store is module-level, so it outlives a
      client navigation away from the page; the director calls this on mount. */
  reset() {
    stage.set(INITIAL);
  },
  subscribe(l: Listener) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
};

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const smooth = (v: number, a: number, b: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Which chapter is dominant, for the lit verb and the poster. */
export function chapterOf(s: Pick<StageState, "automate" | "grow">): "build" | "automate" | "grow" {
  if (s.grow > 0.35) return "grow";
  if (s.automate > 0.35) return "automate";
  return "build";
}

/** Product captures the lens projects (own products, approved for publication). */
export const LENS_WORK = [
  { title: "SignPro", src: "/work/signpro/signpro-agreement-intelligence-desktop-sm.webp" },
  { title: "AGNTEI", src: "/work/agntei/agntei-workforce-floor-desktop-sm.webp" },
  { title: "Biluxr", src: "/work/biluxr/biluxr-home-desktop-sm.webp" },
  { title: "Reivesti", src: "/work/reivesti/reivesti-rentals-listing-desktop-sm.webp" },
];
