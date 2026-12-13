/*
 * Where everything stands on the floor, for the wide (desktop) and tall
 * (phone) compositions, and a small pure perspective projection. The same
 * numbers drive the three.js camera and the HTML labels, so labels rendered
 * on the server sit exactly where the canvas (or the poster) draws the glass.
 */
export type V3 = [number, number, number];
export type Mode = "wide" | "tall";
export type Shape = "slab" | "prism" | "lens" | "ring" | "emitter" | "plinth";

export const CAMERA: Record<Mode, { pos: V3; target: V3; fov: number; aspect: number }> = {
  wide: { pos: [1.4, 8.4, 16.0], target: [3.3, 1.0, -1.4], fov: 26, aspect: 1.6 },
  tall: { pos: [0.3, 12.5, 12.5], target: [0.3, 0.5, -1.4], fov: 37, aspect: 0.8 },
};

type NodeSpec = { p: V3; h: number; shape: Shape };

const n = (x: number, z: number, h: number, shape: Shape): NodeSpec => ({ p: [x, 0, z], h, shape });

const WIDE: Record<string, NodeSpec> = {
  obj: n(10.2, -6.6, 0.9, "emitter"),
  orch: n(6.9, -5.0, 2.3, "slab"),
  plan: n(4.0, -4.4, 2.0, "prism"),
  res: n(1.6, -3.3, 2.3, "slab"),
  ana: n(4.7, -2.4, 1.9, "slab"),
  wri: n(6.9, -3.1, 2.1, "slab"),
  ver: n(3.6, 0.1, 2.3, "lens"),
  gate: n(6.5, 0.6, 2.1, "ring"),
  out: n(8.3, 1.6, 0.5, "plinth"),
  guard: n(0.15, 2.5, 0.55, "slab"),
};

const TALL: Record<string, NodeSpec> = {
  obj: n(3.0, -7.4, 0.8, "emitter"),
  orch: n(0.8, -5.8, 2.2, "slab"),
  plan: n(-1.5, -4.6, 1.8, "prism"),
  res: n(-2.1, -1.9, 1.9, "slab"),
  ana: n(0.15, -2.5, 1.7, "slab"),
  wri: n(2.3, -1.9, 1.8, "slab"),
  ver: n(-0.9, 0.9, 1.9, "lens"),
  gate: n(1.7, 1.4, 1.7, "ring"),
  out: n(2.9, 2.7, 0.45, "plinth"),
  guard: n(-2.4, 3.1, 0.5, "slab"),
};

export const NODES: Record<Mode, Record<string, NodeSpec>> = { wide: WIDE, tall: TALL };

/** Where a tool chip's label sits: just above the chip. */
export const chipLabelPoint = (p: V3): V3 => [p[0], 0.62, p[2]];

/**
 * Whether a node's label hangs below it. In the wide composition the verifier
 * lens and the approval aperture stand in front of the back row, so a label
 * above them would read as belonging to the glass behind.
 */
export const labelBelow = (mode: Mode, s: NodeSpec) => mode === "wide" && (s.shape === "lens" || s.shape === "ring");

/** Where a node's label sits: just above the object, or on the floor in front of it. */
export const labelPoint = (s: NodeSpec, mode: Mode = "tall"): V3 =>
  labelBelow(mode, s)
    ? [s.p[0], 0, s.p[2] + (s.shape === "lens" ? 0.62 : 0.22)]
    : [s.p[0], s.h + (s.shape === "plinth" ? 0.45 : s.shape === "emitter" ? 0.35 : 0.32), s.p[2]];

/** The policy membrane: a low glass curtain every tool call passes through, from a to b on the floor. */
export const MEMBRANE: Record<Mode, { a: V3; b: V3; h: number }> = {
  wide: { a: [0.15, 0, 2.5], b: [9.4, 0, 2.5], h: 0.55 },
  tall: { a: [-3.1, 0, 3.1], b: [3.7, 0, 3.1], h: 0.42 },
};

/** The tool shelf: a rail of chips in front of the membrane, nearest the viewer. */
export function shelf(mode: Mode, tools: string[]): Record<string, V3> {
  const out: Record<string, V3> = {};
  const k = tools.length;
  const span = mode === "wide" ? Math.min(7.0, (k - 1) * 0.98) : 5.4;
  tools.forEach((t, i) => {
    const u = k === 1 ? 0.5 : i / (k - 1);
    if (mode === "wide") out[t] = [0.8 + u * span, 0, 3.55 + Math.sin(u * Math.PI) * 0.2];
    // tall: the last chip (the reserved, person-only tool) stands a little apart, so its label never meets its neighbour's
    else out[t] = [-2.75 + u * (span - 0.5) + (i === k - 1 && k > 1 ? 0.5 : 0), 0, 4.1 + Math.sin(u * Math.PI) * 0.15];
  });
  return out;
}

/* ---- A tiny perspective camera (no three.js needed on the server) ------- */

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** Project a world point to percentages of the stage box (x from the left, y from the top). */
export function project(mode: Mode, p: V3, cam = CAMERA[mode]): { x: number; y: number } {
  const f = norm(sub(cam.target, cam.pos));
  const r = norm(cross(f, [0, 1, 0]));
  const u = cross(r, f);
  const d = sub(p, cam.pos);
  const z = dot(d, f);
  const t = Math.tan((cam.fov * Math.PI) / 360);
  const nx = dot(d, r) / (z * t * cam.aspect);
  const ny = dot(d, u) / (z * t);
  return { x: (nx * 0.5 + 0.5) * 100, y: (0.5 - ny * 0.5) * 100 };
}
