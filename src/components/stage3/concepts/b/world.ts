/* Concept B geometry: one continuous space, in CSS pixels.
   x runs right, y down, z toward the viewer. Each product hangs at a point
   in the space, turned about its vertical axis; the camera looks at a point,
   orbits it and pulls back along its own axis. Every camera shares one
   transform function list, so CSS interpolates moves per function. */

export type ProductId = "guest" | "desk" | "agents" | "demand";
export type Vec = [number, number, number];

export type Placement = { at: Vec; ry: number; w: number; h: number };

export const PLACE: Record<ProductId, Placement> = {
  guest: { at: [-160, 129, 41], ry: 18, w: 300, h: 620 },
  desk: { at: [16, -207, -430], ry: -2, w: 780, h: 480 },
  agents: { at: [341, 196, 12], ry: -14, w: 640, h: 450 },
  demand: { at: [846, -277, -824], ry: -24, w: 660, h: 430 },
};

export type Camera = { look: Vec; rx: number; ry: number; back: number };

/* The story: one enquiry, four products, then the whole system. */
export type StepId = "guest" | "desk" | "agents" | "demand" | "system";
export type Pillar = "build" | "automate" | "grow";

export const STEPS: readonly { id: StepId; pillar: Pillar | null; dur: number; focus: ProductId[] }[] = [
  { id: "guest", pillar: "build", dur: 5.6, focus: ["guest"] },
  { id: "desk", pillar: "build", dur: 5, focus: ["desk"] },
  { id: "agents", pillar: "automate", dur: 7.4, focus: ["agents"] },
  { id: "demand", pillar: "grow", dur: 6.4, focus: ["demand"] },
  { id: "system", pillar: null, dur: 6, focus: ["guest", "desk", "agents", "demand"] },
];

export const CAMERAS: Record<StepId | "still" | "build", Camera> = {
  guest: { look: [-160, 129, 41], rx: -2, ry: -16, back: 150 },
  desk: { look: [16, -207, -430], rx: -6, ry: 2, back: 100 },
  agents: { look: [230, 90, -30], rx: -6, ry: -6, back: 120 },
  demand: { look: [846, -277, -824], rx: -4, ry: 22, back: 110 },
  build: { look: [-70, -40, -190], rx: -4, ry: -8, back: 360 },
  system: { look: [180, -20, -250], rx: -5, ry: 4, back: 720 },
  still: { look: [130, -10, -250], rx: -5, ry: 4, back: 640 },
};

export function cameraTransform(c: Camera): string {
  const [x, y, z] = c.look;
  return `translate3d(0px, 0px, ${-c.back}px) rotateX(${c.rx}deg) rotateY(${c.ry}deg) translate3d(${-x}px, ${-y}px, ${-z}px)`;
}

export function placeTransform(p: Placement): string {
  const [x, y, z] = p.at;
  return `translate3d(${x}px, ${y}px, ${z}px) rotateY(${p.ry}deg)`;
}

/** A point on a product's face (offsets from its centre) in world space. */
export function onFace(id: ProductId, dx: number, dy: number, dz = 0): Vec {
  const p = PLACE[id];
  const r = (p.ry * Math.PI) / 180;
  // CSS rotateY(r) maps (x, y, z) to (x cos r + z sin r, y, -x sin r + z cos r).
  return [p.at[0] + dx * Math.cos(r) + dz * Math.sin(r), p.at[1] + dy, p.at[2] - dx * Math.sin(r) + dz * Math.cos(r)];
}

/* Each product has one port on its edge. Threads join the ports in story
   order, and the enquiry flies port to port along them. */
export const PORT: Record<ProductId, Vec> = {
  guest: onFace("guest", 90, -310),
  desk: onFace("desk", -300, -240),
  agents: onFace("agents", 40, -225),
  demand: onFace("demand", -250, 215),
};

/* Where the enquiry is at each step; in the still it sits with the agents. */
export const STOPS: Record<StepId | "still", Vec> = {
  guest: onFace("guest", 60, 236, 30),
  desk: PORT.desk,
  agents: PORT.agents,
  demand: PORT.demand,
  system: PORT.guest,
  still: PORT.agents,
};

export const THREADS: { id: string; a: Vec; b: Vec }[] = [
  { id: "guest-desk", a: PORT.guest, b: PORT.desk },
  { id: "desk-agents", a: PORT.desk, b: PORT.agents },
  { id: "agents-demand", a: PORT.agents, b: PORT.demand },
  { id: "demand-guest", a: PORT.demand, b: PORT.guest },
];

/* Products that would sit between the camera and its subject fade away. */
export const HIDDEN: Partial<Record<StepId | "build", ProductId[]>> = {
  agents: ["guest"],
  demand: ["guest", "desk", "agents"],
};

/** A flat ribbon from a to b: its length and the transform that lays it along the segment. */
export function segment(a: Vec, b: Vec): { len: number; transform: string } {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const h = Math.hypot(dx, dz);
  const len = Math.hypot(dx, dy, dz);
  const yaw = (Math.atan2(-dz, dx) * 180) / Math.PI;
  const pitch = (Math.atan2(dy, h) * 180) / Math.PI;
  return { len, transform: `translate3d(${a[0]}px, ${a[1]}px, ${a[2]}px) rotateY(${yaw.toFixed(3)}deg) rotateZ(${pitch.toFixed(3)}deg)` };
}
