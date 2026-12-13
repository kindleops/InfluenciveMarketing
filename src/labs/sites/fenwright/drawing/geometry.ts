/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * The building model behind every Fenwright drawing. A building is a list of
 * solids (boxes and roof prisms) in metres, x east, y north, z up. Plans and
 * sections are cut through it; elevations and axonometrics are projected from
 * it. One model, so every drawing of a project agrees with every other.
 * Example data: the buildings are fictional and unbuilt.
 */

export type Kind = "ground" | "slab" | "wall" | "glass" | "door" | "roof" | "fit" | "stair" | "column";
export type Material = "brick" | "board" | "render" | "metal" | "concrete" | "timber";
export type Range = [number, number];

export type Solid = {
  kind: Kind;
  x: Range;
  y: Range;
  z: Range;
  /** Assembly layer for the exploded axonometric (0 = ground). */
  layer: number;
  /** New work, drawn in survey red (alterations convention). */
  isNew?: boolean;
  mat?: Material;
  /** Roofs: the ridge runs along `axis`; `apex` places it across the span (0 to 1). */
  roof?: { axis: "x" | "y"; apex: number };
  /** Doors: which jamb the leaf hangs from and which side it opens to. */
  door?: { hinge: "start" | "end"; side: 1 | -1 };
};

export type Room = { name: string; x: Range; y: Range; level: number; /** A label only (a void, a yard): no area, not counted. */ note?: boolean };
export type Tree = { x: number; y: number; r: number };
export type Level = { name: string; z: number };

export type Building = {
  id: string;
  name: string;
  levels: Level[];
  solids: Solid[];
  rooms: Room[];
  trees: Tree[];
  /** Red-line site boundary. */
  site: { x: Range; y: Range };
  grid: { x: number[]; y: number[] };
  /** Default section cut (y in metres) for section A-A. */
  cut: number;
  /** Height for the plan cut above each floor. */
  planCut: number;
};

export type Opening = {
  /** Distance from the run's start to the opening's centre. */
  at: number;
  w: number;
  type: "window" | "door" | "void";
  sill?: number;
  head?: number;
  hinge?: "start" | "end";
  side?: 1 | -1;
  /** New glazing or door in an existing wall. */
  isNew?: boolean;
};

type RunOpts = { t: number; z: Range; layer: number; isNew?: boolean; mat?: Material; openings?: Opening[] };

/**
 * A straight wall along x or y from `a` to `b` (centre line), with openings.
 * Returns wall solids around the openings, glass in windows and leaves in doors.
 */
export function run(a: [number, number], b: [number, number], o: RunOpts): Solid[] {
  const alongX = Math.abs(b[1] - a[1]) < 1e-6;
  const s0 = alongX ? Math.min(a[0], b[0]) : Math.min(a[1], b[1]);
  const s1 = alongX ? Math.max(a[0], b[0]) : Math.max(a[1], b[1]);
  const c = alongX ? a[1] : a[0];
  const out: Solid[] = [];
  const box = (p: number, q: number, z: Range, kind: Kind, thick = o.t, extra: Partial<Solid> = {}): Solid => {
    const h = thick / 2;
    const base: Solid = alongX
      ? { kind, x: [p, q], y: [c - h, c + h], z, layer: o.layer }
      : { kind, x: [c - h, c + h], y: [p, q], z, layer: o.layer };
    if (o.isNew) base.isNew = true;
    if (o.mat && kind === "wall") base.mat = o.mat;
    return { ...base, ...extra };
  };
  const ops = [...(o.openings ?? [])].sort((m, n) => m.at - n.at);
  let cursor = s0;
  const [z0, z1] = o.z;
  for (const op of ops) {
    const p = s0 + op.at - op.w / 2;
    const q = s0 + op.at + op.w / 2;
    if (p > cursor + 1e-6) out.push(box(cursor, p, o.z, "wall"));
    const head = Math.min(z1, z0 + (op.head ?? 2.2));
    if (head < z1 - 1e-6) out.push(box(p, q, [head, z1], "wall"));
    if (op.type === "window") {
      const sill = z0 + (op.sill ?? 0.9);
      if (sill > z0 + 1e-6) out.push(box(p, q, [z0, sill], "wall"));
      out.push(box(p, q, [sill, head], "glass", 0.08, op.isNew ? { isNew: true } : {}));
    } else if (op.type === "door") {
      out.push(box(p, q, [z0, head], "door", 0.06, { door: { hinge: op.hinge ?? "start", side: op.side ?? 1 }, ...(op.isNew ? { isNew: true } : {}) }));
    }
    cursor = q;
  }
  if (s1 > cursor + 1e-6) out.push(box(cursor, s1, o.z, "wall"));
  return out;
}

/** Four walls on a rectangle's centre lines, mitred by butting: x runs take the corners. */
export function perimeter(
  x: Range,
  y: Range,
  o: Omit<RunOpts, "openings"> & { s?: Opening[]; n?: Opening[]; w?: Opening[]; e?: Opening[] },
): Solid[] {
  const h = o.t / 2;
  const base = { t: o.t, z: o.z, layer: o.layer, isNew: o.isNew, mat: o.mat };
  return [
    ...run([x[0] - h, y[0]], [x[1] + h, y[0]], { ...base, openings: shift(o.s, h) }),
    ...run([x[0] - h, y[1]], [x[1] + h, y[1]], { ...base, openings: shift(o.n, h) }),
    ...run([x[0], y[0] + h], [x[0], y[1] - h], { ...base, openings: shift(o.w, -h) }),
    ...run([x[1], y[0] + h], [x[1], y[1] - h], { ...base, openings: shift(o.e, -h) }),
  ];
}

const shift = (ops: Opening[] | undefined, d: number) => ops?.map((p) => ({ ...p, at: p.at + d }));

export const slab = (x: Range, y: Range, z: Range, layer: number, extra: Partial<Solid> = {}): Solid => ({ kind: "slab", x, y, z, layer, ...extra });
export const roof = (x: Range, y: Range, z: Range, axis: "x" | "y", layer: number, apex = 0.5, extra: Partial<Solid> = {}): Solid => ({ kind: "roof", x, y, z, layer, roof: { axis, apex }, ...extra });
export const fit = (x: Range, y: Range, z: Range, layer: number, extra: Partial<Solid> = {}): Solid => ({ kind: "fit", x, y, z, layer, ...extra });
export const column = (cx: number, cy: number, s: number, z: Range, layer: number, extra: Partial<Solid> = {}): Solid => ({ kind: "column", x: [cx - s / 2, cx + s / 2], y: [cy - s / 2, cy + s / 2], z, layer, ...extra });
export const stair = (x: Range, y: Range, z: Range, layer: number, extra: Partial<Solid> = {}): Solid => ({ kind: "stair", x, y, z, layer, ...extra });

/* ---------- polyhedra, for projection ---------- */

export type V3 = [number, number, number];
export type Face = { pts: V3[]; n: V3; role: "top" | "side" | "slope" | "gable" | "bottom" };

export function faces(e: Solid): Face[] {
  const [x0, x1] = e.x;
  const [y0, y1] = e.y;
  const [z0, z1] = e.z;
  if (e.kind === "roof" && e.roof) {
    const { axis, apex } = e.roof;
    const rise = z1 - z0;
    if (axis === "y") {
      const xa = x0 + (x1 - x0) * apex;
      return [
        { pts: [[x0, y0, z0], [x0, y1, z0], [xa, y1, z1], [xa, y0, z1]], n: [-rise, 0, xa - x0], role: "slope" },
        { pts: [[xa, y0, z1], [xa, y1, z1], [x1, y1, z0], [x1, y0, z0]], n: [rise, 0, x1 - xa], role: "slope" },
        { pts: [[x0, y0, z0], [x1, y0, z0], [xa, y0, z1]], n: [0, -1, 0], role: "gable" },
        { pts: [[x0, y1, z0], [x1, y1, z0], [xa, y1, z1]], n: [0, 1, 0], role: "gable" },
        { pts: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], n: [0, 0, -1], role: "bottom" },
      ];
    }
    const ya = y0 + (y1 - y0) * apex;
    return [
      { pts: [[x0, y0, z0], [x1, y0, z0], [x1, ya, z1], [x0, ya, z1]], n: [0, -rise, ya - y0], role: "slope" },
      { pts: [[x0, ya, z1], [x1, ya, z1], [x1, y1, z0], [x0, y1, z0]], n: [0, rise, y1 - ya], role: "slope" },
      { pts: [[x0, y0, z0], [x0, y1, z0], [x0, ya, z1]], n: [-1, 0, 0], role: "gable" },
      { pts: [[x1, y0, z0], [x1, y1, z0], [x1, ya, z1]], n: [1, 0, 0], role: "gable" },
      { pts: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], n: [0, 0, -1], role: "bottom" },
    ];
  }
  return [
    { pts: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], n: [0, 0, 1], role: "top" },
    { pts: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], n: [0, -1, 0], role: "side" },
    { pts: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], n: [0, 1, 0], role: "side" },
    { pts: [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], n: [-1, 0, 0], role: "side" },
    { pts: [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], n: [1, 0, 0], role: "side" },
    { pts: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], n: [0, 0, -1], role: "bottom" },
  ];
}

/** Height of a roof's upper surface at a point, or null outside it. */
export function roofZ(e: Solid, x: number, y: number): number | null {
  if (!e.roof || x < e.x[0] || x > e.x[1] || y < e.y[0] || y > e.y[1]) return null;
  const { axis, apex } = e.roof;
  const [a0, a1] = axis === "y" ? e.x : e.y;
  const p = axis === "y" ? x : y;
  const pa = a0 + (a1 - a0) * apex;
  const t = p <= pa ? (pa - a0 === 0 ? 1 : (p - a0) / (pa - a0)) : a1 - pa === 0 ? 1 : (a1 - p) / (a1 - pa);
  return e.z[0] + (e.z[1] - e.z[0]) * t;
}
