/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Views of a building model, as lists of marks (paths, circles, text) with a
 * pen name. Plans and sections are cuts; elevations and axonometrics are
 * orthographic projections with a painter's sort. No rendering here, so the
 * same marks can become React elements or an SVG file.
 *
 * Drawing conventions used (all standard and public): poché for cut
 * material, thin lines for what is seen beyond, dashed lines for what is
 * overhead, chain lines for grids, tick-terminated dimension strings in
 * millimetres, level datums, a red-line site boundary, and red for new work
 * in alterations.
 */

import { footprint, height, roomArea } from "./measure";
import { type Building, type Solid, type V3, faces, roofZ } from "./geometry";

export type Pen =
  | "poche"
  | "pocheNew"
  | "heavy"
  | "medium"
  | "thin"
  | "hair"
  | "hatch"
  | "chain"
  | "dash"
  | "red"
  | "redThin"
  | "redChain"
  | "face"
  | "faceTone"
  | "faceGlass"
  | "faceInk"
  | "faceNew"
  | "faceNewLine"
  | "earth"
  | "paperFill"
  | "inkFill"
  | "redFill"
  | "text"
  | "textMuted"
  | "textRed";

export type Mark =
  | { k: "path"; d: string; pen: Pen }
  | { k: "circle"; cx: number; cy: number; r: number; pen: Pen }
  | { k: "text"; x: number; y: number; s: string; pen: Pen; size: number; anchor?: "start" | "middle" | "end"; weight?: number; rot?: number };

export type Group = { id: string; marks: Mark[]; layer?: number; offset?: number };
export type View = { box: [number, number, number, number]; groups: Group[]; title: string; scaleNote: string };

/** Drawing units per metre. */
export const S = 10;
const f = (n: number) => +n.toFixed(2);
const poly = (pts: [number, number][]) => "M" + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join("L") + "Z";
const line = (a: [number, number], b: [number, number]) => `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`;
const rect = (x0: number, y0: number, x1: number, y1: number) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
const mm = (m: number) => String(Math.round(m * 1000));
const lvl = (m: number) => (m >= 0 ? "+" : "−") + (Math.abs(m)).toFixed(3);

/* ---------- shared annotation ---------- */

/** A dimension string along x (horizontal) at screen y, from metre stations. */
function dimX(stations: number[], y: number, out: Mark[], size = 3) {
  const xs = stations.map((v) => v * S);
  out.push({ k: "path", d: line([xs[0] - 4, y], [xs[xs.length - 1] + 4, y]), pen: "hair" });
  for (const x of xs) {
    out.push({ k: "path", d: line([x - 1.6, y + 1.6], [x + 1.6, y - 1.6]), pen: "medium" });
    out.push({ k: "path", d: line([x, y - 3], [x, y + 3]), pen: "hair" });
  }
  for (let i = 0; i < xs.length - 1; i++) {
    const span = stations[i + 1] - stations[i];
    if (span * S < size * 3) continue;
    out.push({ k: "text", x: (xs[i] + xs[i + 1]) / 2, y: y - 1.6, s: mm(span), pen: "text", size, anchor: "middle" });
  }
}

/** A dimension string along screen y (vertical) at screen x; stations already in screen units. */
function dimY(ys: number[], labels: string[], x: number, out: Mark[], size = 3) {
  out.push({ k: "path", d: line([x, Math.min(...ys) - 4], [x, Math.max(...ys) + 4]), pen: "hair" });
  for (const y of ys) {
    out.push({ k: "path", d: line([x - 1.6, y + 1.6], [x + 1.6, y - 1.6]), pen: "medium" });
    out.push({ k: "path", d: line([x - 3, y], [x + 3, y]), pen: "hair" });
  }
  for (let i = 0; i < ys.length - 1; i++) {
    const mid = (ys[i] + ys[i + 1]) / 2;
    if (Math.abs(ys[i + 1] - ys[i]) < size * 3) continue;
    out.push({ k: "text", x: x - 1.6, y: mid, s: labels[i], pen: "text", size, anchor: "middle", rot: -90 });
  }
}

function bubble(cx: number, cy: number, label: string, out: Mark[], r = 4.2) {
  out.push({ k: "circle", cx, cy, r, pen: "paperFill" });
  out.push({ k: "text", x: cx, y: cy + r * 0.42, s: label, pen: "text", size: r * 1.15, anchor: "middle", weight: 560 });
}

/** The section marker (the Fenwright mark, as a drawing symbol): looking towards +y. */
function sectionMark(cx: number, cy: number, letter: string, out: Mark[], flip = false) {
  const r = 4.4;
  const dir = flip ? -1 : 1;
  out.push({ k: "circle", cx, cy, r, pen: "paperFill" });
  out.push({ k: "path", d: line([cx - r, cy], [cx + r, cy]), pen: "thin" });
  out.push({ k: "path", d: poly([[cx + dir * r * 1.05, cy], [cx + dir * r * 1.05, cy - r * 0.95], [cx + dir * r * 1.9, cy]]), pen: "redFill" });
  out.push({ k: "text", x: cx, y: cy - 1.1, s: letter, pen: "text", size: 3.4, anchor: "middle", weight: 600 });
  out.push({ k: "text", x: cx, y: cy + 3.3, s: "02", pen: "textMuted", size: 2.4, anchor: "middle" });
}

function northPoint(cx: number, cy: number, out: Mark[]) {
  const r = 6;
  out.push({ k: "circle", cx, cy, r, pen: "thin" });
  out.push({ k: "path", d: poly([[cx, cy - r - 2.5], [cx + 2.2, cy + r * 0.55], [cx, cy + r * 0.15]]), pen: "inkFill" });
  out.push({ k: "path", d: poly([[cx, cy - r - 2.5], [cx - 2.2, cy + r * 0.55], [cx, cy + r * 0.15]]), pen: "paperFill" });
  out.push({ k: "text", x: cx, y: cy - r - 4.5, s: "N", pen: "text", size: 3.6, anchor: "middle", weight: 600 });
}

function scaleBar(x: number, y: number, out: Mark[]) {
  for (let i = 0; i < 5; i++) out.push({ k: "path", d: rect(x + i * S, y, x + (i + 1) * S, y + 1.6), pen: i % 2 ? "paperFill" : "inkFill" });
  out.push({ k: "path", d: rect(x + 5 * S, y, x + 10 * S, y + 1.6), pen: "paperFill" });
  for (const [v, s] of [[0, "0"], [5, "5"], [10, "10 m"]] as const) out.push({ k: "text", x: x + v * S, y: y + 5.4, s, pen: "text", size: 2.8, anchor: v === 10 ? "end" : "middle" });
}

function datum(x: number, z: number, name: string, out: Mark[], len = 30) {
  const y = -z * S;
  out.push({ k: "path", d: line([x - 4, y], [x + len, y]), pen: "hair" });
  out.push({ k: "path", d: poly([[x, y], [x + 2.6, y - 2.6], [x - 2.6, y - 2.6]]), pen: "inkFill" });
  out.push({ k: "text", x: x + 4, y: y - 1.4, s: `${lvl(z)}  ${name}`, pen: "text", size: 2.8 });
}

/* ---------- plan ---------- */

function doorMarks(e: Solid, P: (x: number, y: number) => [number, number]): Mark[] {
  const out: Mark[] = [];
  if (!e.door) return out;
  const [x0, x1] = e.x;
  const [y0, y1] = e.y;
  const alongX = x1 - x0 > y1 - y0;
  const w = alongX ? x1 - x0 : y1 - y0;
  const leaf: Pen = e.isNew ? "red" : "medium";
  const arc: Pen = e.isNew ? "redThin" : "hair";
  if (alongX) {
    const yc = (y0 + y1) / 2;
    const hx = e.door.hinge === "start" ? x0 : x1;
    const ox = e.door.hinge === "start" ? x1 : x0;
    const tip = P(hx, yc + e.door.side * w);
    out.push({ k: "path", d: line(P(hx, yc), tip), pen: leaf });
    const sweep = (e.door.hinge === "start") === (e.door.side === 1) ? 1 : 0;
    const [ex, ey] = P(ox, yc);
    out.push({ k: "path", d: `M${f(tip[0])} ${f(tip[1])}A${f(w * S)} ${f(w * S)} 0 0 ${sweep} ${f(ex)} ${f(ey)}`, pen: arc });
  } else {
    const xc = (x0 + x1) / 2;
    const hy = e.door.hinge === "start" ? y0 : y1;
    const oy = e.door.hinge === "start" ? y1 : y0;
    const tip = P(xc + e.door.side * w, hy);
    out.push({ k: "path", d: line(P(xc, hy), tip), pen: leaf });
    const sweep = (e.door.hinge === "start") === (e.door.side === 1) ? 0 : 1;
    const [ex, ey] = P(xc, oy);
    out.push({ k: "path", d: `M${f(tip[0])} ${f(tip[1])}A${f(w * S)} ${f(w * S)} 0 0 ${sweep} ${f(ex)} ${f(ey)}`, pen: arc });
  }
  return out;
}

export function plan(b: Building, li = 0, opts: { sectionY?: number; annotate?: boolean } = {}): View {
  const annotate = opts.annotate ?? true;
  const z = b.levels[li].z;
  const next = b.levels[li + 1]?.z ?? Infinity;
  const cut = z + b.planCut;
  const P = (x: number, y: number): [number, number] => [x * S, -y * S];
  const under: Mark[] = [];
  const cutMarks: Mark[] = [];
  const over: Mark[] = [];
  const notes: Mark[] = [];
  const topLevel = li === b.levels.length - 1;

  for (const e of b.solids) {
    const [x0, x1] = e.x;
    const [y0, y1] = e.y;
    const [a, c] = [P(x0, y0), P(x1, y1)];
    const r = rect(a[0], a[1], c[0], c[1]);
    const onLevel = e.z[0] >= z - 0.35 && e.z[0] < next - 0.05;
    if (e.kind === "ground") continue;
    if (e.kind === "slab") {
      if (Math.abs(e.z[1] - z) < 0.06) under.push({ k: "path", d: r, pen: e.isNew ? "redThin" : "hair" });
      continue;
    }
    if (e.kind === "roof") {
      if (topLevel || (e.z[0] > cut && e.z[0] < next + 0.5)) {
        over.push({ k: "path", d: r, pen: "dash" });
        if (e.roof) {
          const { axis, apex } = e.roof;
          const d = axis === "y" ? line(P(x0 + (x1 - x0) * apex, y0), P(x0 + (x1 - x0) * apex, y1)) : line(P(x0, y0 + (y1 - y0) * apex), P(x1, y0 + (y1 - y0) * apex));
          over.push({ k: "path", d, pen: "dash" });
        }
      }
      continue;
    }
    if (e.kind === "wall" || e.kind === "column") {
      if (e.z[0] <= cut && e.z[1] > cut) cutMarks.push({ k: "path", d: r, pen: e.isNew ? "pocheNew" : "poche" });
      else if (onLevel && e.z[1] <= cut) under.push({ k: "path", d: r, pen: e.isNew ? "redThin" : "paperFill" });
      continue;
    }
    if (e.kind === "glass") {
      if (e.z[0] <= cut && e.z[1] > cut) {
        cutMarks.push({ k: "path", d: r, pen: "paperFill" });
        const alongX = x1 - x0 > y1 - y0;
        const mid = alongX ? line(P(x0, (y0 + y1) / 2), P(x1, (y0 + y1) / 2)) : line(P((x0 + x1) / 2, y0), P((x0 + x1) / 2, y1));
        cutMarks.push({ k: "path", d: mid, pen: e.isNew ? "red" : "thin" });
      }
      continue;
    }
    if (e.kind === "door") {
      if (!onLevel || !e.door) continue;
      const alongX = x1 - x0 > y1 - y0;
      const full = alongX ? x1 - x0 : y1 - y0;
      if (full > 1.8 && e.door) {
        // a pair of leaves, hung from both jambs
        const half = full / 2;
        const parts: Solid[] = alongX
          ? [{ ...e, x: [x0, x0 + half], door: { hinge: "start", side: e.door.side } }, { ...e, x: [x0 + half, x1], door: { hinge: "end", side: e.door.side } }]
          : [{ ...e, y: [y0, y0 + half], door: { hinge: "start", side: e.door.side } }, { ...e, y: [y0 + half, y1], door: { hinge: "end", side: e.door.side } }];
        for (const part of parts) notes.push(...doorMarks(part, P));
        continue;
      }
      notes.push(...doorMarks(e, P));
      continue;
    }
    if (e.kind === "fit") {
      if (onLevel && e.z[0] < cut) under.push({ k: "path", d: r, pen: e.isNew ? "redThin" : "paperFill" });
      continue;
    }
    if (e.kind === "stair") {
      if (e.z[0] <= cut + 0.01 && e.z[1] > z + 0.1 && e.z[0] >= z - 0.05) {
        under.push({ k: "path", d: r, pen: e.isNew ? "redThin" : "paperFill" });
        const alongY = y1 - y0 > x1 - x0;
        const n = Math.max(2, Math.round((e.z[1] - e.z[0]) / 0.18));
        const len = alongY ? y1 - y0 : x1 - x0;
        for (let i = 1; i < n; i++) {
          const s = (len / n) * i;
          under.push({ k: "path", d: alongY ? line(P(x0, y0 + s), P(x1, y0 + s)) : line(P(x0 + s, y0), P(x0 + s, y1)), pen: e.isNew ? "redThin" : "hair" });
        }
        const m = alongY ? (x0 + x1) / 2 : (y0 + y1) / 2;
        const from = alongY ? P(m, y0 + 0.2) : P(x0 + 0.2, m);
        const to = alongY ? P(m, y1 - 0.3) : P(x1 - 0.3, m);
        under.push({ k: "path", d: line(from, to), pen: "thin" });
        under.push({ k: "circle", cx: from[0], cy: from[1], r: 0.8, pen: "inkFill" });
        const head = alongY ? poly([[to[0] - 1.4, to[1] + 2.4], [to[0] + 1.4, to[1] + 2.4], to]) : poly([[to[0] - 2.4, to[1] - 1.4], [to[0] - 2.4, to[1] + 1.4], to]);
        under.push({ k: "path", d: head, pen: "inkFill" });
      }
      continue;
    }
  }

  const fp = footprint(b);
  const [fx0, fx1] = fp.x;
  const [fy0, fy1] = fp.y;
  const ext = li === 0 ? footprint(b, true) : fp;
  if (li === 0 && annotate) {
    for (const t of b.trees) {
      const [cx, cy] = P(t.x, t.y);
      under.unshift({ k: "circle", cx, cy, r: t.r * S, pen: "hatch" });
      under.unshift({ k: "path", d: line([cx - 1.5, cy], [cx + 1.5, cy]) + line([cx, cy - 1.5], [cx, cy + 1.5]), pen: "hatch" });
    }
  }

  for (const room of b.rooms.filter((r) => r.level === li)) {
    const [cx, cy] = P((room.x[0] + room.x[1]) / 2, (room.y[0] + room.y[1]) / 2);
    notes.push({ k: "text", x: cx, y: cy, s: room.name, pen: "text", size: 3.2, anchor: "middle", weight: 520 });
    if (!room.note) notes.push({ k: "text", x: cx, y: cy + 4, s: `${roomArea(room).toFixed(1)} m²`, pen: "textMuted", size: 2.6, anchor: "middle" });
  }

  const ann: Mark[] = [];
  const gx = b.grid.x;
  const gy = b.grid.y;
  const below = -ext.y[0] * S;
  const left = ext.x[0] * S;
  if (annotate) {
    for (const [i, x] of gx.entries()) {
      ann.push({ k: "path", d: line(P(x, fy1 + 0.6), [x * S, below + 32]), pen: "chain" });
      bubble(x * S, below + 36, String(i + 1), ann);
    }
    for (const [i, y] of gy.entries()) {
      ann.push({ k: "path", d: line([left - 32, -y * S], P(fx1 + 0.6, y)), pen: "chain" });
      bubble(left - 36, -y * S, String.fromCharCode(65 + i), ann);
    }
    dimX(gx, below + 14, ann);
    dimX([fx0, fx1], below + 23, ann);
    const ys = gy.map((y) => -y * S).sort((m, n) => n - m);
    const ysOuter = [-fy0 * S, -fy1 * S];
    const spans = gy.slice(0, -1).map((y, i) => mm(gy[i + 1] - y));
    dimY(ys, spans, left - 14, ann);
    dimY(ysOuter, [mm(fy1 - fy0)], left - 23, ann);
    const sy = opts.sectionY ?? b.cut;
    const [, syS] = P(0, sy);
    const right = ext.x[1] * S;
    ann.push({ k: "path", d: line([fx0 * S - 8, syS], [fx0 * S + 4, syS]), pen: "red" });
    ann.push({ k: "path", d: line([fx1 * S - 4, syS], [right + 10, syS]), pen: "red" });
    ann.push({ k: "path", d: line([fx0 * S + 4, syS], [fx1 * S - 4, syS]), pen: "redChain" });
    sectionMark(right + 16, syS, "A", ann);
    northPoint(right + 18, -ext.y[1] * S + 4, ann);
    scaleBar(left, below + 48, ann);
  }

  const top = -ext.y[1] * S;
  const box: [number, number, number, number] = annotate
    ? [left - 46, top - 16, (ext.x[1] - ext.x[0]) * S + 46 + 34, (ext.y[1] - ext.y[0]) * S + 16 + 58]
    : [left - 6, top - 6, (ext.x[1] - ext.x[0]) * S + 12, (ext.y[1] - ext.y[0]) * S + 12];
  return {
    box,
    groups: [
      { id: "under", marks: under },
      { id: "over", marks: over },
      { id: "cut", marks: cutMarks },
      { id: "notes", marks: notes },
      { id: "ann", marks: ann },
    ],
    title: `${b.levels[li].name} plan`,
    scaleNote: "1:100",
  };
}

/* ---------- section ---------- */

const ROOF_T = 0.32;

function visibleFrom(e: Solid, view: V3) {
  return faces(e).filter((fc) => fc.n[0] * view[0] + fc.n[1] * view[1] + fc.n[2] * view[2] > 1e-9);
}

export function section(b: Building, c = b.cut): View {
  const fp = footprint(b);
  const H = height(b);
  const X = (x: number) => x * S;
  const Z = (z: number) => -z * S;
  const beyond: Mark[] = [];
  const cutM: Mark[] = [];
  const notes: Mark[] = [];
  const ann: Mark[] = [];
  const toward: V3 = [0, -1, 0];

  const far = b.solids.filter((e) => e.kind !== "ground" && e.y[0] > c).sort((m, n) => n.y[0] - m.y[0]);
  for (const e of far) {
    for (const fc of visibleFrom(e, toward)) {
      const pen: Pen = e.kind === "glass" ? "faceGlass" : e.isNew ? "faceNewLine" : "face";
      beyond.push({ k: "path", d: poly(fc.pts.map(([x, , z]) => [X(x), Z(z)])), pen });
    }
  }

  for (const e of b.solids) {
    if (e.kind === "ground" || e.y[0] > c || e.y[1] < c) continue;
    const [x0, x1] = e.x;
    const [z0, z1] = e.z;
    if (e.kind === "roof" && e.roof) {
      const { axis, apex } = e.roof;
      if (axis === "y") {
        const xa = x0 + (x1 - x0) * apex;
        cutM.push({ k: "path", d: poly([[X(x0), Z(z0)], [X(xa), Z(z1)], [X(x1), Z(z0)], [X(x1), Z(z0 - ROOF_T)], [X(xa), Z(z1 - ROOF_T)], [X(x0), Z(z0 - ROOF_T)]]), pen: e.isNew ? "pocheNew" : "poche" });
      } else {
        const zc = roofZ(e, (x0 + x1) / 2, c) ?? z0;
        cutM.push({ k: "path", d: rect(X(x0), Z(zc), X(x1), Z(zc - ROOF_T)), pen: e.isNew ? "pocheNew" : "poche" });
      }
      continue;
    }
    const r = rect(X(x0), Z(z0), X(x1), Z(z1));
    if (e.kind === "wall" || e.kind === "column" || e.kind === "slab") cutM.push({ k: "path", d: r, pen: e.isNew ? "pocheNew" : "poche" });
    else if (e.kind === "glass") {
      cutM.push({ k: "path", d: r, pen: "paperFill" });
      cutM.push({ k: "path", d: line([(X(x0) + X(x1)) / 2, Z(z0)], [(X(x0) + X(x1)) / 2, Z(z1)]), pen: e.isNew ? "red" : "thin" });
    } else if (e.kind === "door") cutM.push({ k: "path", d: r, pen: e.isNew ? "redThin" : "thin" });
    else if (e.kind === "fit") cutM.push({ k: "path", d: r, pen: e.isNew ? "faceNewLine" : "paperFill" });
    else if (e.kind === "stair") {
      const t = (c - e.y[0]) / (e.y[1] - e.y[0]);
      const zc = z0 + (z1 - z0) * t;
      beyond.push({ k: "path", d: rect(X(x0), Z(z0), X(x1), Z(z1)), pen: e.isNew ? "faceNewLine" : "face" });
      cutM.push({ k: "path", d: rect(X(x0), Z(zc), X(x1), Z(zc - 0.22)), pen: e.isNew ? "pocheNew" : "poche" });
    }
  }

  const gx0 = fp.x[0] - 3;
  const gx1 = fp.x[1] + 3;
  ann.push({ k: "path", d: rect(X(gx0), 0, X(gx1), Z(-1.1)), pen: "earth" });
  ann.push({ k: "path", d: line([X(gx0), 0], [X(gx1), 0]), pen: "heavy" });

  for (const room of b.rooms.filter((r) => r.y[0] <= c && r.y[1] >= c)) {
    const z = b.levels[room.level].z;
    notes.push({ k: "text", x: X((room.x[0] + room.x[1]) / 2), y: Z(z + 1.2), s: room.name, pen: "text", size: 3.2, anchor: "middle", weight: 520 });
  }

  const dx = X(fp.x[1]) + 12;
  for (const l of b.levels) datum(dx, l.z, l.name, ann);
  datum(dx, H, "Ridge", ann);
  for (const [i, x] of b.grid.x.entries()) {
    ann.push({ k: "path", d: line([X(x), Z(H + 1.2)], [X(x), Z(-0.6)]), pen: "chain" });
    bubble(X(x), Z(H + 1.6) - 4.2, String(i + 1), ann);
  }
  const zs = [0, ...b.levels.slice(1).map((l) => l.z), H];
  dimY(zs.map(Z), zs.slice(0, -1).map((z, i) => mm(zs[i + 1] - z)), X(fp.x[0]) - 14, ann);

  return {
    box: [X(fp.x[0]) - 34, Z(H) - 26, (fp.x[1] - fp.x[0]) * S + 34 + 62, H * S + 26 + 16],
    groups: [
      { id: "beyond", marks: beyond },
      { id: "ann", marks: ann },
      { id: "cut", marks: cutM },
      { id: "notes", marks: notes },
    ],
    title: "Section A–A",
    scaleNote: "1:100",
  };
}

/* ---------- elevation (south) ---------- */

export function elevation(b: Building, opts: { annotate?: boolean } = {}): View {
  const annotate = opts.annotate ?? true;
  const fp = footprint(b);
  const H = height(b);
  const X = (x: number) => x * S;
  const Z = (z: number) => -z * S;
  const toward: V3 = [0, -1, 0];
  const marks: Mark[] = [];
  const solids = b.solids.filter((e) => e.layer > 0 && e.z[1] > 0.01 && e.kind !== "fit" && e.kind !== "stair").sort((m, n) => n.y[0] - m.y[0] || m.z[0] - n.z[0]);
  for (const e of solids) {
    for (const fc of visibleFrom(e, toward)) {
      const pts = fc.pts.map(([x, , z]) => [X(x), Z(z)] as [number, number]);
      const pen: Pen = e.kind === "glass" ? "faceGlass" : e.isNew ? "faceNewLine" : "face";
      marks.push({ k: "path", d: poly(pts), pen });
      const xs = pts.map((p) => p[0]);
      const ys = pts.map((p) => p[1]);
      const [ax, bx, ay, by] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      if (e.kind === "glass") {
        const w = (e.x[1] - e.x[0]) || 0;
        const n = Math.max(1, Math.ceil(w / 1.3));
        for (let i = 1; i < n; i++) marks.push({ k: "path", d: line([ax + ((bx - ax) * i) / n, ay], [ax + ((bx - ax) * i) / n, by]), pen: "thin" });
        marks.push({ k: "path", d: rect(ax + 0.6, ay + 0.6, bx - 0.6, by - 0.6), pen: "hair" });
      } else if (e.kind === "door") {
        marks.push({ k: "path", d: rect(ax + 1.2, ay + 1.2, bx - 1.2, by), pen: "hair" });
      } else if (e.kind === "roof" && fc.role === "slope") {
        for (let x = ax + 5; x < bx - 1; x += 5) marks.push({ k: "path", d: line([x, ay], [x, by]), pen: "hatch" });
      } else if ((e.kind === "wall" || (e.kind === "roof" && fc.role === "gable")) && (e.mat === "brick" || e.mat === "board" || e.kind === "roof")) {
        const mat = e.kind === "roof" ? (e.mat ?? "brick") : e.mat;
        if (mat === "brick") {
          // Stretcher bond: a bed joint every 0.2 m and perpends every
          // 0.45 m, staggered by half a brick on alternate courses, clipped
          // to the face (rectangles, or the triangle of a gable).
          const span = (y: number): [number, number] | null => {
            if (fc.pts.length !== 3) return [ax, bx];
            const [p0, p1, p2] = pts;
            const t = (p0[1] - y) / (p0[1] - p2[1]);
            if (t < 0 || t > 1) return null;
            return [p0[0] + (p2[0] - p0[0]) * t, p1[0] + (p2[0] - p1[0]) * t];
          };
          let course = 0;
          for (let y = by; y > ay + 0.5; y -= 2, course++) {
            const top = y - 2;
            const lo = span(y);
            const hi = span(Math.max(top, ay));
            if (!lo || !hi) continue;
            if (y < by) marks.push({ k: "path", d: line([lo[0], y], [lo[1], y]), pen: "hatch" });
            const [l, r] = [Math.max(lo[0], hi[0]), Math.min(lo[1], hi[1])];
            const parts: string[] = [];
            for (let x = ax + (course % 2 ? 2.25 : 4.5); x < r - 0.3; x += 4.5) if (x > l + 0.3) parts.push(`M${f(x)} ${f(y)}V${f(Math.max(top, ay))}`);
            if (parts.length) marks.push({ k: "path", d: parts.join(""), pen: "hatch" });
          }
        } else if (mat === "board") {
          for (let x = ax + 2.5; x < bx - 0.5; x += 2.5) marks.push({ k: "path", d: line([x, ay], [x, by]), pen: "hatch" });
        }
      }
    }
  }
  const ann: Mark[] = [];
  for (const t of annotate ? b.trees.filter((t) => t.y < fp.y[0] + 2) : []) {
    const cx = X(t.x);
    const top = Z(2.2 + t.r * 2);
    ann.push({ k: "path", d: line([cx, 0], [cx, Z(2.4)]), pen: "hatch" });
    ann.push({ k: "circle", cx, cy: top + t.r * S, r: t.r * S, pen: "hatch" });
  }
  const gx0 = fp.x[0] - 3;
  const gx1 = fp.x[1] + 3;
  ann.push({ k: "path", d: line([X(gx0), 0], [X(gx1), 0]), pen: "heavy" });
  const dx = X(fp.x[1]) + 12;
  if (annotate) {
    for (const l of b.levels) datum(dx, l.z, l.name, ann);
    datum(dx, H, "Ridge", ann);
  }
  return {
    box: annotate ? [X(fp.x[0]) - 34, Z(H) - 14, (fp.x[1] - fp.x[0]) * S + 34 + 62, H * S + 14 + 10] : [X(gx0), Z(H) - 4, X(gx1) - X(gx0), H * S + 6],
    groups: [
      { id: "faces", marks },
      { id: "ann", marks: ann },
    ],
    title: "South elevation",
    scaleNote: "1:100",
  };
}

/* ---------- axonometric (isometric, from the south-west) ---------- */

const C30 = Math.cos(Math.PI / 6);
export function iso([x, y, z]: V3): [number, number] {
  return [(x - y) * C30 * S, -((x + y) * 0.5 + z) * S];
}

export function axo(b: Building, opts: { gap?: number; ground?: boolean } = {}): View {
  const gap = opts.gap ?? 0;
  const camera: V3 = [-1, -1, 1];
  const layers = [...new Set(b.solids.map((e) => e.layer))].sort((m, n) => m - n);
  const groups: Group[] = [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  const grow = ([x, y]: [number, number], off: number) => {
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y + off);
    maxY = Math.max(maxY, y + off);
  };
  for (const [i, layer] of layers.entries()) {
    const offset = -i * gap;
    const marks: Mark[] = [];
    const solids = b.solids
      .filter((e) => e.layer === layer && (opts.ground !== false || e.kind !== "ground"))
      .sort((m, n) => {
        const dm = m.x[0] + m.x[1] + m.y[0] + m.y[1];
        const dn = n.x[0] + n.x[1] + n.y[0] + n.y[1];
        return dn - dm || m.z[0] - n.z[0];
      });
    for (const e of solids) {
      if (e.kind === "ground") {
        const fc = faces(e)[0];
        const pts = fc.pts.map((p) => iso([p[0], p[1], 0]));
        pts.forEach((p) => grow(p, offset));
        marks.push({ k: "path", d: poly(pts), pen: "hatch" });
        continue;
      }
      for (const fc of visibleFrom(e, camera)) {
        const pts = fc.pts.map(iso);
        pts.forEach((p) => grow(p, offset));
        let pen: Pen = "face";
        if (e.kind === "glass") pen = "faceGlass";
        else if ((e.kind === "wall" || e.kind === "column") && fc.role === "top") pen = e.isNew ? "faceNew" : "faceInk";
        else if (e.isNew) pen = "faceNewLine";
        else if (fc.n[0] < 0 && fc.role !== "top") pen = "faceTone";
        marks.push({ k: "path", d: poly(pts), pen });
        if (e.kind === "roof" && fc.role === "slope" && e.roof) {
          const along = e.roof.axis;
          const [a0, a1] = along === "y" ? e.y : e.x;
          for (let s = a0 + 0.6; s < a1 - 0.3; s += 0.6) {
            const p = fc.pts;
            const q0: V3 = along === "y" ? [p[0][0], s, p[0][2]] : [s, p[0][1], p[0][2]];
            const q1: V3 = along === "y" ? [p[3][0], s, p[3][2]] : [s, p[3][1], p[3][2]];
            const a = iso(q0);
            const c = iso(q1);
            marks.push({ k: "path", d: line(a, c), pen: "hatch" });
          }
        }
      }
    }
    groups.push({ id: `layer-${layer}`, marks, layer: i, offset });
  }
  const pad = 8;
  return {
    box: [minX - pad, minY - pad, maxX - minX + pad * 2, maxY - minY + pad * 2],
    groups,
    title: gap ? "Exploded axonometric" : "Axonometric",
    scaleNote: "NTS",
  };
}
