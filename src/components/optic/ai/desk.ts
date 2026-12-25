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
 * glass goes across it; the words stand over the foot of the desk, and the
 * camera keeps what matters in the part they leave open.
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
/** closed: one pile. low: the same, seen from lower down, with wood under it. wide: the three tables one under another. near: the totals together. */
export type Fan = "closed" | "low" | "wide" | "near";
/**
 * One picture of the film. `look` is what the narrow camera keeps in frame when it is not the glass.
 * `title`: a picture for the title. The wide camera draws back until the glass is whole in the frame where the path ends; the narrow one keeps it as high as it was at first.
 */
export type Shot = { fan: Fan; path: readonly Stop[]; look?: Mark; title?: boolean };

type P = { x: number; y: number };
/** How finely the glass is drawn, device pixels to a css one: in full, and at the least while it moves. */
const FULL = 2;
const LEAST = 0.7;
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
  wood: HTMLImageElement;
  papers: readonly HTMLElement[];
  glass: HTMLElement;
  canvas: HTMLCanvasElement;
  /** The same papers, twice as large, for a browser without WebGL. */
  twin: HTMLElement;
  pictures: () => Promise<{ desk: HTMLImageElement; lamp: HTMLImageElement; glow: HTMLImageElement; papers: readonly Paper[] }>;
  /** The live glass has come, or the browser has taken it away. */
  onLive: (live: boolean) => void;
};

export class Desk {
  private base = { w: 0, h: 0, x: 0, y: 0, unit: 1, r: 100, close: 1, drop: 0, pan: false, rest: { x: 0, y: 0 }, wood: [0, 0, 1, 1] as [number, number, number, number] };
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
  /** How close it is at the title. */
  private near = 1;
  private pull: { from: number; to: number; t: number; ms: number } | null = null;
  private title = true;
  /** Narrow: how much of the frame's foot the words have, css px, and how high the glass is held. */
  private words = 0;
  private cover = 0;
  private level = 0;
  private mark: Picture | null = null;
  private pen = 0;
  private wrote = 0;
  private raf = 0;
  private last = 0;
  private gl: Glass | null = null;
  private later: readonly Paper[] = [];
  /** How finely this machine can draw the glass while it moves, the usual time between two of its frames, and whether the last one was drawn in full. */
  private fine: number = FULL;
  private pace = 16;
  private full = false;
  /** Which attempt at a live glass is the last one. */
  private attempt = 0;
  private seen = true;
  private dead = false;

  constructor(
    private parts: DeskParts,
    private still: boolean,
  ) {
    parts.canvas.addEventListener("webglcontextlost", this.lost);
    parts.canvas.addEventListener("webglcontextrestored", this.found);
    this.measure();
  }

  /** Reads the CSS layout: where the pile lies, how large a unit is, where the glass rests. */
  measure() {
    const { stage, papers, glass } = this.parts;
    const css = getComputedStyle(stage);
    const r = glass.offsetWidth / 2;
    const y = papers[0].offsetTop;
    const unit = papers[0].offsetWidth / FORM.w;
    const close = parseFloat(css.getPropertyValue("--close")) || 1;
    this.base = {
      w: stage.clientWidth,
      h: stage.clientHeight,
      x: papers[0].offsetLeft,
      y,
      unit,
      r,
      close,
      // At the title the paper stands lower, clear of the header. (opening.module.css has the same sum: --drop.)
      drop: Math.max(0, 80 + 17.85 * close * unit - y),
      pan: css.getPropertyValue("--pan").trim() === "1",
      rest: { x: glass.offsetLeft + r, y: glass.offsetTop + r },
      wood: this.grain(),
    };
    this.off = this.offsets(this.fan);
    this.slide = this.path = this.pull = null;
    if (!this.hand) this.pos = this.where(this.held);
    this.near = this.title && this.held !== "rest" ? this.whole(this.held) : close;
    this.gaze = this.aim();
    this.cover = this.words;
    this.level = this.height();
    this.size();
    this.wake();
  }

  /** The picture of the wood covers its box from the top left corner, whatever shape the box has. */
  private grain(): [number, number, number, number] {
    const { wood } = this.parts;
    const cover = wood.naturalWidth ? Math.max(wood.offsetWidth / wood.naturalWidth, wood.offsetHeight / wood.naturalHeight) : 0;
    return [wood.offsetLeft, wood.offsetTop, cover ? wood.naturalWidth * cover : wood.offsetWidth, cover ? wood.naturalHeight * cover : wood.offsetHeight];
  }

  /** The pile, fanned: how far each paper has moved down, css px. */
  private offsets(fan: Fan): number[] {
    const { h, y, unit, pan } = this.base;
    if (fan === "closed" || (fan === "low" && pan)) return [0, 0, 0];
    if (fan === "low") return [-70 * unit, -70 * unit, -70 * unit];
    const foot = y + FORM.h * unit;
    if (fan === "wide") {
      const last = pan ? 110 * unit : Math.min(h - 13 * unit, foot + 110 * unit) - foot;
      return [last - 412 * unit, last - 206 * unit, last];
    }
    const edge = pan ? -250 * unit : h * 0.53 - foot;
    return [edge, edge + 104 * unit, edge + 208 * unit];
  }

  private pose(i: number): Pose {
    return { x: this.base.x, y: this.base.y + this.off[i], turn: TURN[i] };
  }

  /** A mark, on the desk, wherever its paper is now. */
  private where(to: Stop["to"]): P {
    const { h, r, unit, x, pan, rest } = this.base;
    if (to === "rest") return rest;
    if (to === "aside" && !pan) {
      // Set down whole, half off the foot of the paper, and as far along it as leaves the date beside it to be read.
      const top = this.base.y + this.off[0];
      const y = Math.min(h - r - 24, top + 730 * unit);
      return { x: x + 214 * unit + Math.sqrt(Math.max(0, r * r - Math.max(0, y - top - 662 * unit) ** 2)), y };
    }
    const m: Mark = to === "aside" ? { on: 0, x: 372, y: 664 } : to;
    const p = this.pose(m.on);
    const c = Math.cos(p.turn);
    const s = Math.sin(p.turn);
    return { x: p.x + (m.x * c - m.y * s) * unit, y: p.y + (m.x * s + m.y * c) * unit };
  }

  private aim(): P {
    return this.look && !this.hand ? this.where(this.look) : { ...this.pos };
  }

  /** Narrow: how high the glass is held. In the film, a little above the middle of what the words leave open. */
  private height(): number {
    const { h, r, rest } = this.base;
    return this.title ? rest.y : Math.max(r * 1.04, (h - this.words) * 0.47);
  }

  /** Wide: how close the camera may be at the title with the glass whole in the frame at this place. */
  private whole(to: Stop["to"]): number {
    const { w, x, r, close } = this.base;
    return clamp((w - 24 - x) / (this.where(to).x + r - x), 1, close);
  }

  /** How far the desk is shifted in the frame, and how close the camera is. */
  private frame(): [number, number, number] {
    const { w, h, x, y, unit, drop, pan } = this.base;
    if (!pan) {
      const z = 1 + (this.near - 1) * (1 - this.back);
      return [x * (1 - z), y * (1 - z) + drop * (1 - this.back), z];
    }
    // What it looks at stays near the middle, as far as the paper and a hand of wood below it reach. (opening.module.css has the same sum for the first frame.)
    const { gaze, level, cover } = this;
    const across = w * (0.36 + 0.21 * clamp((gaze.x - x) / (728 * unit))) - gaze.x;
    const foot = y + FORM.h * unit + Math.max(...this.off);
    return [clamp(across, Math.min(0, w - x - FORM.w * unit), 0), clamp(level - gaze.y, Math.min(0, h - cover - foot - 120 * unit), 40 + Math.max(0, -this.off[0])), 1];
  }

  /** The film's next picture: the papers slide, the glass goes along its stops. */
  show(shot: Shot, now = false) {
    this.hand = null;
    this.look = shot.look ?? null;
    this.fan = shot.fan;
    this.title = !!shot.title;
    const to = this.offsets(shot.fan);
    const end = shot.path[shot.path.length - 1];
    const near = shot.title ? this.whole(end.to) : this.near;
    this.held = end.to;
    if (now || this.still) {
      this.off = to;
      this.slide = this.path = this.pull = null;
      this.near = near;
      this.pos = this.where(end.to);
      this.vel = { x: 0, y: 0 };
      this.gaze = this.aim();
    } else {
      if (to.some((v, i) => Math.abs(v - this.off[i]) > 0.5)) this.slide = { from: [...this.off], to, t: 0, ms: 1250 };
      this.pull = near === this.near ? null : { from: this.near, to: near, t: 0, ms: shot.path.reduce((sum, stop) => sum + stop.ms, 0) };
      this.path = { stops: shot.path, i: 0, from: { ...this.pos }, t: 0 };
    }
    this.wake();
  }

  /** Narrow: the words have taken this much of the frame's foot, css px. */
  under(words: number) {
    if (Math.abs(words - this.words) < 0.5) return;
    this.words = words;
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
    return { x: (clamp(hand.x, left, w - R * 0.2) - tx) / z, y: (clamp(hand.y, pan ? R * 0.35 : R * 0.5, h - this.words - R * 0.35) - ty) / z };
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
    if (mark) {
      this.mark = mark;
      this.gl?.write(mark);
    }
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
    const attempt = ++this.attempt;
    const pics = await this.parts.pictures().catch(() => null);
    if (!pics || this.dead || attempt !== this.attempt) return;
    const glass = await makeGlass(this.parts.canvas, pics);
    if (!glass) return;
    if (this.dead || attempt !== this.attempt) return glass.dispose();
    this.gl = glass;
    if (this.mark) glass.write(this.mark);
    // Only the wood is measured again, now that its picture is in: the film may be playing, and goes on.
    this.base.wood = this.grain();
    this.size();
    this.wake();
    this.parts.onLive(true);
    await glass.add(this.later);
    this.wake();
  }

  /** The papers under the invoice, whose pictures come after the first paint. */
  async pile(pictures: Promise<readonly Paper[]>) {
    const papers = await pictures.catch(() => null);
    if (!papers || this.dead) return;
    this.later = papers;
    await this.gl?.add(papers);
    this.wake();
  }

  /** The browser has taken the drawing away, as a phone does with a page in the background. The twin takes over until it is given back. */
  private lost = (e: Event) => {
    e.preventDefault();
    this.attempt++;
    this.gl?.dispose();
    this.gl = null;
    this.parts.onLive(false);
    this.wake();
  };
  private found = () => void this.light();

  /** A canvas is empty after it is resized, so it is drawn again before the browser can show it. */
  private size(full = this.full) {
    if (!this.gl) return;
    this.full = full;
    this.gl.size(this.base.r * 2 * this.base.close, Math.min(full ? FULL : this.fine, window.devicePixelRatio || 1));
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
    if (this.pull) {
      const p = this.pull;
      p.t = Math.min(1, p.t + dt / p.ms);
      this.near = p.from + (p.to - p.from) * EASE.read(p.t);
      if (p.t >= 1) this.pull = null;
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
    const level = this.height();
    if (!this.still && this.base.pan && Math.hypot(aim.x - this.gaze.x, aim.y - this.gaze.y) + Math.abs(level - this.level) + Math.abs(this.words - this.cover) > 0.3) {
      const k = 1 - Math.exp(-dt / (this.hand ? 90 : 210));
      this.gaze = { x: this.gaze.x + (aim.x - this.gaze.x) * k, y: this.gaze.y + (aim.y - this.gaze.y) * k };
      this.level += (level - this.level) * k;
      this.cover += (this.words - this.cover) * k;
      moving = true;
    } else {
      this.gaze = aim;
      this.level = level;
      this.cover = this.words;
    }
    if (Math.abs(this.pen - this.wrote) > 0.01) {
      this.wrote += (this.pen - this.wrote) * (this.still ? 1 : 1 - Math.exp(-dt / 160));
      moving = true;
    } else this.wrote = this.pen;

    // At rest, where it is read, the glass is drawn in full. While it moves, a machine that cannot keep up draws fewer pixels of it, never a slower film.
    if (this.gl && this.full === moving) this.size(!moving);
    else this.draw();
    if (!moving) return;
    if (this.gl) {
      // One long frame says nothing. Several in a row do, and then the glass has half as many pixels.
      this.pace += (Math.min(gap, 100) - this.pace) * 0.15;
      if (this.pace > 42 && this.fine > LEAST) {
        this.fine = Math.max(LEAST, Math.min(this.fine, window.devicePixelRatio || 1) / 1.42);
        this.pace = 16;
        this.size();
      }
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
    this.parts.canvas.removeEventListener("webglcontextlost", this.lost);
    this.parts.canvas.removeEventListener("webglcontextrestored", this.found);
    this.gl?.dispose();
    this.gl = null;
  }
}
