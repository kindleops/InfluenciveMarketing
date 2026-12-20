import { VIEW } from "./geo";
import type { Pt } from "./model";

/*
 * Flat projection. The map stays one tilted 3D layer; everything standing on
 * it (the grid, the pins, the catchment, the route) is drawn in one flat
 * overlay at the screen position the tilted plane gives each ground point.
 * The plane's matrix is built here and written to the plane, so the two can
 * never disagree. Positions are worked out once per camera change, not by
 * the compositor on every frame, which keeps the instrument to two layers.
 */

/** What the projection needs from the page's CSS, read on mount and resize. */
export type Geo = {
  /** The plane's box origin inside the world (its left/top). */
  L: number;
  T: number;
  /** The world's perspective distance and origin. */
  d: number;
  ox: number;
  oy: number;
  tilt: number;
  yaw: number;
  z0: number;
};
export type Cam = { x: number; y: number; z: number };
export type Shot = { x: number; y: number; k: number };

const num = (v: string, fallback: number) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : fallback;
};

export function readGeo(stage: HTMLElement, world: HTMLElement, plane: HTMLElement): Geo {
  const cs = getComputedStyle(stage);
  const ws = getComputedStyle(world);
  const [ox, oy] = ws.perspectiveOrigin.split(" ");
  const pct = (v: string, of: number) => (v.endsWith("%") ? (parseFloat(v) / 100) * of : num(v, of / 2));
  return {
    L: plane.offsetLeft,
    T: plane.offsetTop,
    d: num(ws.perspective, 1500),
    ox: pct(ox ?? "50%", world.clientWidth),
    oy: pct(oy ?? "18%", world.clientHeight),
    tilt: num(cs.getPropertyValue("--tilt"), 57),
    yaw: num(cs.getPropertyValue("--yaw"), -9),
    z0: num(cs.getPropertyValue("--z0"), 0.64),
  };
}

/** rotateX(tilt) rotateZ(yaw) scale(z0·zoom) translate(view − focus), as CSS composes it. */
export function matrix(g: Geo, c: Cam): DOMMatrix {
  const s = g.z0 * c.z;
  return new DOMMatrix()
    .rotateAxisAngleSelf(1, 0, 0, g.tilt)
    .rotateAxisAngleSelf(0, 0, 1, g.yaw)
    .scaleSelf(s, s, 1)
    .translateSelf(VIEW.x - c.x, VIEW.y - c.y, 0);
}

/** A ground point (map units) to the world box's pixels, with its perspective factor. */
export function project(g: Geo, m: DOMMatrix, p: Pt): Shot {
  const v = m.transformPoint(new DOMPoint(p.x - VIEW.x, p.y - VIEW.y, 0, 1));
  const X = g.L + v.x;
  const Y = g.T + v.y;
  const f = g.d / Math.max(1, g.d - v.z);
  return { x: g.ox + (X - g.ox) * f, y: g.oy + (Y - g.oy) * f, k: f };
}

const path = (pts: Shot[], close = false) =>
  pts.map((q, i) => `${i ? "L" : "M"}${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join("") + (close ? "Z" : "");

/** A circle on the ground, as the camera sees it. */
export function ringPath(g: Geo, m: DOMMatrix, c: Pt, r: number, steps = 72): string {
  if (r <= 0) return "";
  const pts: Shot[] = [];
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    pts.push(project(g, m, { x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r }));
  }
  return path(pts, true);
}

/** The control point of the gentle arc between two ground points. */
export function bend(a: Pt, b: Pt, k = 0.22): Pt {
  return { x: (a.x + b.x) / 2 - (b.y - a.y) * k, y: (a.y + b.y) / 2 + (b.x - a.x) * k };
}

/** The drive from a to b over the ground, as the camera sees it. */
export function arcPath(g: Geo, m: DOMMatrix, a: Pt, b: Pt, steps = 32): string {
  const c = bend(a, b);
  const pts: Shot[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    pts.push(project(g, m, { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y }));
  }
  return path(pts);
}

/** cubic-bezier(0.65, 0, 0.25, 1): the stage's --ease, for camera and grid moves. */
export function ease(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const x1 = 0.65,
    y1 = 0,
    x2 = 0.25,
    y2 = 1;
  const bx = (s: number) => 3 * x1 * s * (1 - s) ** 2 + 3 * x2 * s * s * (1 - s) + s ** 3;
  const by = (s: number) => 3 * y1 * s * (1 - s) ** 2 + 3 * y2 * s * s * (1 - s) + s ** 3;
  let lo = 0,
    hi = 1,
    s = t;
  for (let i = 0; i < 22; i++) {
    s = (lo + hi) / 2;
    if (bx(s) < t) lo = s;
    else hi = s;
  }
  return by(s);
}
