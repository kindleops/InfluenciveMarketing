import { makeGlass, type Box, type Glass, type Paper, type Picture, type Pose } from "./lens";

/*
 * The desk: three papers and the glass, and how they move. The page's CSS
 * lays everything out (so the first frame needs no script); this measures
 * that layout once and only ever moves things from there, by transform.
 *
 * Paper units are hundredths of an inch. The form is 850 by 700 of them.
 *
 * Two cameras. On a wide screen the paper keeps its left edge beside the
 * words and the camera draws back as the title scrolls away. On a narrow
 * one the paper is wider than the frame, and slides under the glass as the
 * glass goes across it.
 */

export const FORM = { w: 850, h: 700 } as const;
/** How far each paper is turned, radians: invoice, order, receiving slip. */
export const TURN = [-0.021, -0.0095, -0.0275] as const;
/** The part of its paper each picture covers. */
export const SHEET_BOX: Box = [-60, -60, 910, 760];
export const INK_BOX: readonly Box[] = [
  [0, 0, 850, 700],
  [0, 484, 850, 700],
  [0, 484, 850, 700],
];

/** Papers from the top down. */
export type On = 0 | 1 | 2;
/** A place on a paper. */
export type Mark = { on: On; x: number; y: number };
/** Where the glass goes: a place on a paper; "rest", where the page has it at first; "aside", where it is set down. */
export type Stop = { to: Mark | "aside" | "rest"; ms: number; ease?: "glide" | "read" };
/** closed: one pile. wide: the three tables one under another. near: the totals together. */
export type Fan = "closed" | "wide" | "near";
/** One picture of the film. `look` is what the narrow camera keeps in frame when it is not the glass. */
export type Shot = { fan: Fan; path: readonly Stop[]; look?: Mark };

type P = { x: number; y: number };
const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));

/* The system's camera curve, and a level one for reading along a line. */
const bezier = (x1: number, y1: number, x2: number, y2: number) => (t: number) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  let u = t;
  for (let i = 0; i < 6; i++) {
    const x = 3 * u * (1 - u) ** 2 * x1 + 3 * u * u * (1 - u) * x2 + u ** 3 - t;
    const dx = 3 * (1 - u) ** 2 * x1 + 6 * u * (1 - u) * (x2 - x1) + 3 * u * u * (1 - x2);
    if (Math.abs(x) < 1e-4 || dx < 1e-6) break;
    u = clamp(u - x / dx);
  }
  return 3 * u * (1 - u) ** 2 * y1 + 3 * u * u * (1 - u) * y2 + u ** 3;
};
const EASE = { glide: bezier(0.62, 0, 0.18, 1), read: bezier(0.42, 0, 0.58, 1) };

export type DeskParts = {
  stage: HTMLElement;
  /** What the camera moves: the desk with its papers, and the glass above the light. */
  worlds: readonly HTMLElement[];
  wood: HTMLElement;
  papers: readonly HTMLElement[];
  glass: HTMLElement;
  canvas: HTMLCanvasElement;
  /** The same papers, twice as large, for a browser without WebGL. */
  twin: HTMLElement;
  pictures: () => Promise<{ desk: HTMLImageElement; lamp: HTMLImageElement; glow: HTMLImageElement; papers: readonly Paper[] }>;
  onLive: () => void;
};

export class Desk {
  private base = { w: 0, h: 0, x: 0, y: 0, unit: 1, r: 100, close: 1, pan: false, rest: { x: 0, y: 0 }, wood: [0, 0, 1, 1] as [number, number, number, number] };
  private off = [0, 0, 0];
  private slide: { from: number[]; to: number[]; t: number; ms: number } | null = null;
  private pos: P = { x: 0, y: 0 };
  private vel: P = { x: 0, y: 0 };
  /** What the narrow camera is looking at. */
  private gaze: P = { x: 0, y: 0 };
  private look: Mark | null = null;
  /** The visitor's pointer, in the frame. */
  private hand: P | null = null;
  private path: { stops: readonly Stop[]; i: number; from: P; t: number } | null = null;
  private held: Stop["to"] = "rest";
  private fan: Fan = "closed";
  /** How far the camera has drawn back: 0 at the title, 1 at the film. */
  private back = 0;
  private pen = 0;
  private wrote = 0;
  private raf = 0;
  private last = 0;
  private gl: Glass | null = null;
  private slow = 0;
  private seen = true;
  private dead = false;

  constructor(
    private parts: DeskParts,
    private still: boolean,
  ) {
    this.measure();
  }

  /** Reads the CSS layout: where the pile lies, how large a unit is, where the glass rests. */
  measure() {
    const { stage, papers, glass, wood } = this.parts;
    const css = getComputedStyle(stage);
    const r = glass.offsetWidth / 2;
    this.base = {
      w: stage.clientWidth,
      h: stage.clientHeight,
      x: papers[0].offsetLeft,
      y: papers[0].offsetTop,
      unit: papers[0].offsetWidth / FORM.w,
      r,
      close: parseFloat(css.getPropertyValue("--close")) || 1,
      pan: css.getPropertyValue("--pan").trim() === "1",
      rest: { x: glass.offsetLeft + r, y: glass.offsetTop + r },
      wood: [wood.offsetLeft, wood.offsetTop, wood.offsetWidth, wood.offsetHeight],
    };
    this.off = this.offsets(this.fan);
    this.slide = this.path = null;
    if (!this.hand) this.pos = this.where(this.held);
    this.gaze = this.aim();
    this.size();
    this.wake();
  }

  /** The pile, fanned: how far each paper has moved down, css px. */
  private offsets(fan: Fan): number[] {
    const { h, y, unit, pan } = this.base;
    if (fan === "closed") return [0, 0, 0];
    const foot = y + FORM.h * unit;
    if (fan === "wide") {
      const last = pan ? 110 * unit : Math.min(h - 13 * unit, foot + 110 * unit) - foot;
      return [last - 412 * unit, last - 206 * unit, last];
    }
    const edge = h * (pan ? 0.5 : 0.53) - foot;
    return [edge, edge + 104 * unit, edge + 208 * unit];
  }

  private pose(i: number): Pose {
    return { x: this.base.x, y: this.base.y + this.off[i], turn: TURN[i] };
  }

  /** A mark, on the desk, wherever its paper is now. */
  private where(to: Stop["to"]): P {
    const { w, h, r, unit, x, pan, rest } = this.base;
    if (to === "rest") return rest;
    if (to === "aside" && !pan) return { x: Math.min(x + 292 * unit, w - r * 1.1), y: Math.min(h - r * 0.62, this.base.y + 716 * unit) };
    const m: Mark = to === "aside" ? { on: 0, x: 372, y: 640 } : to;
    const p = this.pose(m.on);
    const c = Math.cos(p.turn);
    const s = Math.sin(p.turn);
    return { x: p.x + (m.x * c - m.y * s) * unit, y: p.y + (m.x * s + m.y * c) * unit };
  }

  private aim(): P {
    return this.look && !this.hand ? this.where(this.look) : { ...this.pos };
  }

  /** How far the desk is shifted in the frame, and how close the camera is. */
  private frame(): [number, number, number] {
    const { w, h, x, y, unit, close, pan } = this.base;
    if (!pan) {
      const z = 1 + (close - 1) * (1 - this.back);
      return [x * (1 - z), y * (1 - z), z];
    }
    // What it looks at stays near the middle, as far as the paper and a hand of wood below it reach. (opening.module.css has the same sum for the first frame.)
    const { gaze, base } = this;
    const across = w * (0.36 + 0.21 * clamp((gaze.x - x) / (728 * unit))) - gaze.x;
    const down = Math.max(h * 0.47, base.rest.y) - gaze.y;
    const foot = y + FORM.h * unit + Math.max(...this.off);
    return [clamp(across, Math.min(0, w - x - FORM.w * unit), 0), clamp(down, Math.min(0, h - foot - 104 * unit), 40 + Math.max(0, -this.off[0])), 1];
  }

  /** The film's next picture: the papers slide, the glass goes along its stops. */
  show(shot: Shot, now = false) {
    this.hand = null;
    this.look = shot.look ?? null;
    this.fan = shot.fan;
    const to = this.offsets(shot.fan);
    const end = shot.path[shot.path.length - 1];
    this.held = end.to;
    if (now || this.still) {
      this.off = to;
      this.slide = this.path = null;
      this.pos = this.where(end.to);
      this.vel = { x: 0, y: 0 };
      this.gaze = this.aim();
    } else {
      if (to.some((v, i) => Math.abs(v - this.off[i]) > 0.5)) this.slide = { from: [...this.off], to, t: 0, ms: 1250 };
      this.path = { stops: shot.path, i: 0, from: { ...this.pos }, t: 0 };
    }
    this.wake();
  }

  /** The visitor has the glass, at this point of the frame. */
  lead(x: number, y: number) {
    this.path = null;
    this.hand = { x, y };
    this.wake();
  }

  /** Where the hand wants the glass, on the desk. It stays off the words and in the frame. */
  private reach(hand: P): P {
    const { w, h, r, x, pan } = this.base;
    const [tx, ty, z] = this.frame();
    const R = r * z;
    const left = pan ? R * 0.3 : x + R * 0.77;
    return { x: (clamp(hand.x, left, w - R * 0.2) - tx) / z, y: (clamp(hand.y, pan ? R * 0.35 : R * 0.5, h - R * 0.35) - ty) / z };
  }

  /** Where the glass is in the frame, css px, and how large. */
  get at() {
    const [tx, ty, z] = this.frame();
    return { x: this.pos.x * z + tx, y: this.pos.y * z + ty, r: this.base.r * z };
  }

  /** The title is leaving: 0 while it is there, 1 when it has gone. */
  retreat(back: number) {
    const b = clamp(back);
    if (this.base.pan || Math.abs(b - this.back) < 0.0005) return;
    this.back = b;
    this.wake();
  }

  /** What a person has written on the invoice, or nothing. */
  write(mark: Picture | null) {
    this.pen = mark ? 1 : 0;
    if (mark) this.gl?.write(mark);
    this.wake();
  }

  /** On screen or not: off screen nothing is drawn. */
  watch(seen: boolean) {
    this.seen = seen;
    if (seen) return this.wake();
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  /** The live glass, once its pictures are in. Without it the twin stays. */
  async light() {
    const pics = await this.parts.pictures().catch(() => null);
    if (!pics || this.dead || this.gl) return;
    this.gl = makeGlass(this.parts.canvas, pics);
    if (!this.gl) return;
    this.size();
    this.parts.onLive();
  }

  /** A canvas is empty after it is resized, so it is drawn again before the browser can show it. */
  private size() {
    if (!this.gl) return;
    const dpr = Math.min(this.slow > 1 ? 1 : 2, window.devicePixelRatio || 1) * (this.slow > 2 ? 0.7 : 1);
    this.gl.size(this.base.r * 2 * this.base.close, dpr);
    this.draw();
  }

  private wake() {
    if (this.raf || !this.seen || this.dead) return;
    this.last = 0;
    this.raf = requestAnimationFrame(this.step);
  }

  private step = (now: number) => {
    this.raf = 0;
    const gap = this.last ? now - this.last : 16;
    const dt = Math.min(gap, 260);
    this.last = now;
    let moving = false;

    if (this.slide) {
      const s = this.slide;
      s.t = Math.min(1, s.t + dt / s.ms);
      const k = EASE.glide(s.t);
      this.off = s.from.map((a, i) => a + (s.to[i] - a) * k);
      if (s.t >= 1) this.slide = null;
      moving = true;
    }
    if (this.path) {
      const p = this.path;
      const stop = p.stops[p.i];
      p.t = Math.min(1, p.t + dt / stop.ms);
      const k = EASE[stop.ease ?? "glide"](p.t);
      const to = this.where(stop.to);
      this.pos = { x: p.from.x + (to.x - p.from.x) * k, y: p.from.y + (to.y - p.from.y) * k };
      if (p.t >= 1) this.path = p.i + 1 < p.stops.length ? { stops: p.stops, i: p.i + 1, from: { ...this.pos }, t: 0 } : null;
      moving = true;
    } else if (this.hand) {
      const to = this.reach(this.hand);
      if (this.still) this.pos = to;
      else {
        // Weight: a spring, a little slower than the hand.
        const steps = Math.max(1, Math.round(dt / 8));
        const h = dt / 1000 / steps;
        for (let i = 0; i < steps; i++) {
          this.vel.x += ((to.x - this.pos.x) * 190 - this.vel.x * 24) * h;
          this.vel.y += ((to.y - this.pos.y) * 190 - this.vel.y * 24) * h;
          this.pos = { x: this.pos.x + this.vel.x * h, y: this.pos.y + this.vel.y * h };
        }
        if (Math.hypot(to.x - this.pos.x, to.y - this.pos.y) > 0.15 || Math.hypot(this.vel.x, this.vel.y) > 3) moving = true;
        else this.pos = to;
      }
    } else if (moving) this.pos = this.where(this.held);

    const aim = this.aim();
    if (!this.still && this.base.pan && Math.hypot(aim.x - this.gaze.x, aim.y - this.gaze.y) > 0.3) {
      const k = 1 - Math.exp(-dt / (this.hand ? 90 : 210));
      this.gaze = { x: this.gaze.x + (aim.x - this.gaze.x) * k, y: this.gaze.y + (aim.y - this.gaze.y) * k };
      moving = true;
    } else this.gaze = aim;
    if (Math.abs(this.pen - this.wrote) > 0.01) {
      this.wrote += (this.pen - this.wrote) * (this.still ? 1 : 1 - Math.exp(-dt / 160));
      moving = true;
    } else this.wrote = this.pen;

    this.draw();
    if (!moving) return;
    // A machine that cannot keep up draws fewer pixels, never a slower film.
    if (this.gl && gap > 42 && this.slow < 3) {
      const was = Math.floor(this.slow);
      this.slow += 0.12;
      if (Math.floor(this.slow) !== was) this.size();
    }
    this.raf = requestAnimationFrame(this.step);
  };

  private draw() {
    const { worlds, papers, glass, twin } = this.parts;
    const { rest, r, w, h, unit, x, y, wood } = this.base;
    const frame = this.frame();
    const [tx, ty, z] = frame;
    for (const el of worlds) el.style.transform = `matrix(${z.toFixed(5)},0,0,${z.toFixed(5)},${tx.toFixed(2)},${ty.toFixed(2)})`;
    papers.forEach((el, i) => {
      el.style.transform = `translate3d(0,${this.off[i].toFixed(2)}px,0) rotate(${TURN[i]}rad)`;
    });
    glass.style.transform = `translate3d(${(this.pos.x - rest.x).toFixed(2)}px,${(this.pos.y - rest.y).toFixed(2)}px,0)`;
    if (this.gl) {
      this.gl.draw({ x: this.pos.x, y: this.pos.y, r, unit, w, h, frame, wood, poses: [0, 1, 2].map((i) => this.pose(i)), pen: this.wrote });
      return;
    }
    twin.style.transform = `translate(${(r - 2 * (this.pos.x - x)).toFixed(2)}px,${(r - 2 * (this.pos.y - y)).toFixed(2)}px) scale(2)`;
    [...twin.children].forEach((el, i) => {
      const n = 2 - i;
      (el as HTMLElement).style.transform = `translateY(${this.off[n].toFixed(2)}px) rotate(${TURN[n]}rad)`;
    });
  }

  dispose() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.gl?.dispose();
    this.gl = null;
  }
}
