/* Concept B geometry: one gallery-like space, in CSS pixels.
   x runs right, y down, z toward the viewer. The products are freestanding
   slabs on one floor (y = FLOOR), turned about their vertical axis. The
   camera looks at a point, orbits it and pulls back along its own axis.
   Every camera shares one transform function list, so CSS interpolates a
   move per function. */

export type ProductId = "search" | "page" | "guest" | "desk" | "agents";
export type Vec = [number, number, number];
export type Placement = { at: Vec; ry: number; w: number; h: number };

export const FLOOR = 300;
export const ORDER: ProductId[] = ["search", "page", "guest", "desk", "agents"];

/* x, z of the slab's base centre; y is derived so every slab stands on the floor. */
const stand = (x: number, z: number, ry: number, w: number, h: number): Placement => ({ at: [x, FLOOR - h / 2, z], ry, w, h });
/* The page and the pipeline hang on the back wall, at eye level. */
export const WALL_Z = -720;
const hang = (x: number, y: number, w: number, h: number): Placement => ({ at: [x, y, WALL_Z + 14], ry: 0, w, h });

export const PLACE: Record<ProductId, Placement> = {
  search: stand(-215, 90, 12, 340, 180),
  page: hang(-290, -150, 400, 290),
  guest: stand(45, 130, 0, 280, 560),
  desk: hang(390, -160, 560, 360),
  agents: stand(372, 40, -16, 430, 410),
};

export type Camera = { look: Vec; rx: number; ry: number; back: number };

/* The story: a search lands on the hotel's page, becomes an enquiry in the
   guest app, a booking on the events desk and a run the agents carry out,
   with a person approving. Each step is named for the product that holds
   the record. */
export type StepId = ProductId | "system";
export type Pillar = "build" | "automate" | "grow";
export type View = StepId | "still";
export type CamId = "grow" | "guest" | "desk" | "agents" | "build" | "system" | "still";

export const STEPS: readonly { id: StepId; pillar: Pillar | null; dur: number; cam: CamId }[] = [
  { id: "search", pillar: "grow", dur: 3.6, cam: "grow" },
  { id: "page", pillar: "grow", dur: 4.2, cam: "grow" },
  { id: "guest", pillar: "build", dur: 5.2, cam: "guest" },
  { id: "desk", pillar: "build", dur: 5, cam: "desk" },
  { id: "agents", pillar: "automate", dur: 7.4, cam: "agents" },
  { id: "system", pillar: null, dur: 6, cam: "system" },
];

export const CAMERAS: Record<CamId, Camera> = {
  grow: { look: [-270, 70, -200], rx: -14, ry: -8, back: 300 },
  guest: { look: [5, 40, 130], rx: -5, ry: -6, back: -40 },
  desk: { look: [320, -30, -706], rx: -11, ry: 4, back: 60 },
  agents: { look: [300, 110, 40], rx: -7, ry: 10, back: -180 },
  build: { look: [210, -40, -260], rx: -12, ry: 0, back: 330 },
  system: { look: [40, 0, -250], rx: -18, ry: 0, back: 600 },
  still: { look: [40, 0, -250], rx: -18, ry: 0, back: 600 },
};

export function cameraTransform(c: Camera): string {
  const [x, y, z] = c.look;
  return `translate3d(0px, 0px, ${-c.back}px) rotateX(${c.rx}deg) rotateY(${c.ry}deg) translate3d(${-x}px, ${-y}px, ${-z}px)`;
}

export function placeTransform(p: Placement): string {
  const [x, y, z] = p.at;
  return `translate3d(${x}px, ${y}px, ${z}px) rotateY(${p.ry}deg)`;
}

const rad = (d: number) => (d * Math.PI) / 180;

/** A point on a product's face (offsets from its centre) in world space. */
export function onFace(id: ProductId, dx: number, dy: number, dz = 0): Vec {
  const p = PLACE[id];
  const r = rad(p.ry);
  // CSS rotateY(r) maps (x, y, z) to (x cos r + z sin r, y, -x sin r + z cos r).
  return [p.at[0] + dx * Math.cos(r) + dz * Math.sin(r), p.at[1] + dy, p.at[2] - dx * Math.sin(r) + dz * Math.cos(r)];
}

/* ---- Projection, mirroring the CSS: used to keep text legible and the
   composition inside a safe frame. */
export type Lens = { ox: number; oy: number; k: number; P: number };
export function project(c: Camera, pt: Vec, l: Lens): [number, number, number] {
  let x = pt[0] - c.look[0];
  let y = pt[1] - c.look[1];
  let z = pt[2] - c.look[2];
  const ry = rad(c.ry);
  [x, z] = [x * Math.cos(ry) + z * Math.sin(ry), -x * Math.sin(ry) + z * Math.cos(ry)];
  const rx = rad(c.rx);
  [y, z] = [y * Math.cos(rx) - z * Math.sin(rx), y * Math.sin(rx) + z * Math.cos(rx)];
  z -= c.back;
  const s = l.P / (l.P - z);
  return [l.ox + x * l.k * s, l.oy + y * l.k * s, l.k * s];
}

/** Screen box and the smallest scale of a product under a camera. */
export function footprint(id: ProductId, c: Camera, l: Lens) {
  const p = PLACE[id];
  const pts = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([a, b]) => project(c, onFace(id, (a * p.w) / 2, (b * p.h) / 2), l));
  const xs = pts.map((q) => q[0]);
  const ys = pts.map((q) => q[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), s: Math.min(...pts.map((q) => q[2])) };
}

/* Level of detail: rendered text never falls under 12px. Product text is
   set in bands (data-t="s" 13–16px, "m" 18–20px, "l" 24px, unmarked 30px
   and up); a band that would render under 12px is drawn as a quiet bar. */
export type Lod = "near" | "mid" | "far" | "min";
export const lodFor = (s: number): Lod => (s >= 0.93 ? "near" : s >= 0.68 ? "mid" : s >= 0.5 ? "far" : "min");

/* ---- Ports and the floor path ------------------------------------------- */
/* Each product meets the floor path at a point on the floor in front of it:
   for a standing slab, in front of its base; for a hung one, at the foot of
   the wall below it. */
const port = (id: ProductId): Vec => {
  const p = PLACE[id];
  if (p.at[2] <= WALL_Z + 20) return [p.at[0] + (id === "page" ? -110 : 0), FLOOR, WALL_Z + 170];
  return onFace(id, 0, p.h / 2, 70);
};
export const PORT: Record<ProductId, Vec> = { search: port("search"), page: port("page"), guest: port("guest"), desk: port("desk"), agents: port("agents") };

/* The record stands on the floor just in front of the product that holds
   it, clear of the product's own screen; in the still it waits at the agents. */
const stop = (id: ProductId): Vec => {
  const p = PLACE[id];
  if (p.at[2] <= WALL_Z + 20) return [PORT[id][0], FLOOR, WALL_Z + 200];
  return onFace(id, 0, p.h / 2, 250);
};
export const STOPS: Record<View, Vec> = {
  search: stop("search"),
  page: stop("page"),
  guest: stop("guest"),
  desk: stop("desk"),
  agents: stop("agents"),
  system: stop("agents"),
  still: stop("agents"),
};

/* What the record is called at each stop. */
export const RECORD: Record<View, [string, string]> = {
  search: ["Search", "private dining for 40"],
  page: ["Visit", "The Long Room page"],
  guest: ["Enquiry", "Long Room · 40"],
  desk: ["Booking", "Sat 14 March"],
  agents: ["Proposal", "for approval"],
  system: ["Booked", "Long Room · 40"],
  still: ["Proposal", "for approval"],
};

/* Floor geometry. The floor plane's local (u, v) map to world (x, z) through
   FLOOR_O and a scale; everything drawn on it is placed in those units. */
export const FLOOR_O: [number, number] = [-2600, -3200];
export const FLOOR_S = 2;
export const toFloor = (x: number, z: number): [number, number] => [(x - FLOOR_O[0]) / FLOOR_S, (z - FLOOR_O[1]) / FLOOR_S];

/** A 2D affine transform (in floor units) laying a unit box from a to b, with a given width. */
export function floorSegment(a: Vec, b: Vec): { left: number; top: number; len: number; deg: number } {
  const [u0, v0] = toFloor(a[0], a[2]);
  const [u1, v1] = toFloor(b[0], b[2]);
  return { left: u0, top: v0, len: Math.hypot(u1 - u0, v1 - v0), deg: (Math.atan2(v1 - v0, u1 - u0) * 180) / Math.PI };
}

/* Daylight comes through tall windows in the right-hand wall, behind the
   products: it rims their right edges and throws their shadows, and the
   shapes of the panes, forward and to the left across the floor toward the
   viewer. LIGHT is the horizontal direction a shadow runs and its length
   per unit of height. */
const LIGHT = { dx: -0.74, dz: 0.67, run: 0.8 };
/* Numbers as the browser would print them, so server and client styles match. */
export const num = (n: number, d = 2) => String(+n.toFixed(d));
const f4 = (n: number) => num(n / 100, 4);

/** A parallelogram on a plane, as a matrix for a 100 x 100 box: origin o, edges e1 and e2, in plane units. */
export function quad(o: [number, number], e1: [number, number], e2: [number, number]): string {
  return `matrix(${f4(e1[0])}, ${f4(e1[1])}, ${f4(e2[0])}, ${f4(e2[1])}, ${num(o[0], 1)}, ${num(o[1], 1)})`;
}

/** The shadow a standing slab throws on the floor. */
export function shadowFor(id: ProductId): string {
  const p = PLACE[id];
  const r = rad(p.ry);
  const a = toFloor(p.at[0] - (p.w / 2) * Math.cos(r), p.at[2] + (p.w / 2) * Math.sin(r));
  const L = (p.h * LIGHT.run) / FLOOR_S;
  return quad(a, [(Math.cos(r) * p.w) / FLOOR_S, (-Math.sin(r) * p.w) / FLOOR_S], [LIGHT.dx * L, LIGHT.dz * L]);
}

/* The window light on the floor: one patch per pane. */
const PANE = (z: number) => quad(toFloor(1240, z), [0, 200 / FLOOR_S], [(LIGHT.dx * 1500) / FLOOR_S, (LIGHT.dz * 1500) / FLOOR_S]);
export const FLOOR_LIGHT = [PANE(-760), PANE(-500), PANE(-240)];

/* The back wall: a plane at WALL_Z whose (u, v) are world (x, y), offset and scaled like the floor. */
export const WALL_O: [number, number] = [-2600, -1700];
export const WALL_S = 2;
export const toWall = (x: number, y: number): [number, number] => [(x - WALL_O[0]) / WALL_S, (y - WALL_O[1]) / WALL_S];
/* The same daylight reaching the back wall, to the right of the pipeline. */
export const WALL_LIGHT = [quad(toWall(780, -620), [0, 820 / WALL_S], [-260 / WALL_S, 140 / WALL_S]), quad(toWall(1110, -640), [0, 860 / WALL_S], [-260 / WALL_S, 140 / WALL_S])];

/** The route as one smooth curve through the ports (Catmull-Rom), one SVG path per leg, in floor units. */
export function routeLegs(): string[] {
  const pts = ORDER.map((id) => toFloor(PORT[id][0], PORT[id][2]));
  const at = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  const n = (v: number) => num(v, 1);
  return pts.slice(0, -1).map((p, i) => {
    const [a, b, c] = [at(i - 1), at(i + 1), at(i + 2)];
    const c1 = [p[0] + (b[0] - a[0]) / 6, p[1] + (b[1] - a[1]) / 6];
    const c2 = [b[0] - (c[0] - p[0]) / 6, b[1] - (c[1] - p[1]) / 6];
    return `M${n(p[0])} ${n(p[1])}C${n(c1[0])} ${n(c1[1])} ${n(c2[0])} ${n(c2[1])} ${n(b[0])} ${n(b[1])}`;
  });
}
