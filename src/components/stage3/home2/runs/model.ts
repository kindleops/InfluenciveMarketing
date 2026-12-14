import type { Move, RunNode, Scenario, Stage } from "./scenarios";

/*
 * Pure helpers: where each system sits on the map (two compositions, wide and
 * phone), the curve information travels along, and everything derived from
 * the timeline position (i, p). Nothing here reads the DOM.
 */

export type Pt = { x: number; y: number };
export type Placed = RunNode & { role: "src" | "person" | "agent" | "tool"; d: Pt; m: Pt };

const spread = (n: number, a: number, b: number) => Array.from({ length: n }, (_, k) => (n === 1 ? (a + b) / 2 : a + ((b - a) * k) / (n - 1)));

/** The verifier is always the agent with this id. It sits apart from the team. */
export const VERIFIER = "verify";

/** True when a person stands at the permission boundary in this run (it has an approval stage). */
export const hasGate = (sc: Scenario) => sc.stages.some((st) => st.scene.kind === "approve");

/** Layout constants for the map, in percent of its box: lanes for the wide composition. */
export const LANE = { src: 11.5, agents: 34, gate: 59.5, tools: 85.5 };
/** The permission boundary sits on y = BOUND in the phone composition. */
export const BOUND_M = 57;

/** Node positions in percent of the map box, for the wide (d) and phone (m) compositions. */
export function place(sc: Scenario): Placed[] {
  const { src, person, agents, tools } = sc.nodes;
  const gate = hasGate(sc);
  const out: Placed[] = [];
  out.push({ ...src, role: "src", d: { x: LANE.src, y: 26 }, m: { x: 25, y: 8 } });
  out.push({ ...person, role: "person", d: gate ? { x: LANE.gate, y: 50 } : { x: LANE.src, y: 70 }, m: gate ? { x: 50, y: BOUND_M } : { x: 75, y: 8 } });
  const team = agents.filter((a) => a.id !== VERIFIER);
  const ay = spread(team.length, 19, 61);
  team.forEach((a, k) => out.push({ ...a, role: "agent", d: { x: LANE.agents, y: ay[k] }, m: { x: k % 2 ? 75 : 25, y: 24 + Math.floor(k / 2) * 17 } }));
  const v = agents.find((a) => a.id === VERIFIER);
  if (v) out.push({ ...v, role: "agent", d: { x: LANE.agents, y: 86 }, m: { x: 75, y: 41 } });
  const ty = spread(tools.length, tools.length > 4 ? 17 : 21, tools.length > 4 ? 89 : 85);
  tools.forEach((t, k) => {
    let m: Pt;
    if (tools.length <= 4) m = { x: k % 2 ? 75 : 25, y: 73 + Math.floor(k / 2) * 16 };
    else if (k < 3) m = { x: [17, 50, 83][k], y: 73 };
    else m = { x: [33, 67][k - 3], y: 89 };
    out.push({ ...t, role: "tool", d: { x: LANE.tools, y: ty[k] }, m });
  });
  return out;
}

type Bez = [Pt, Pt, Pt, Pt];

function curveD(a: Pt, b: Pt): Bez {
  if (Math.abs(b.x - a.x) > 4) {
    const mx = a.x + (b.x - a.x) * 0.5;
    return [a, { x: mx, y: a.y }, { x: mx, y: b.y }, b];
  }
  // Same column (one agent handing to another): a bracket to the left, wider for longer hops.
  const o = 13 + Math.abs(b.y - a.y) * 0.1;
  return [a, { x: a.x - o, y: a.y }, { x: b.x - o, y: b.y }, b];
}
function curveM(a: Pt, b: Pt): Bez {
  if (Math.abs(b.y - a.y) > 4) {
    const my = a.y + (b.y - a.y) * 0.5;
    return [a, { x: a.x, y: my }, { x: b.x, y: my }, b];
  }
  return [a, { x: a.x, y: a.y - 9 }, { x: b.x, y: b.y - 9 }, b];
}

export const path = (c: Bez) => `M${c[0].x} ${c[0].y}C${c[1].x} ${c[1].y} ${c[2].x} ${c[2].y} ${c[3].x} ${c[3].y}`;
export function at(c: Bez, t: number): Pt {
  const u = 1 - t;
  const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return { x: w[0] * c[0].x + w[1] * c[1].x + w[2] * c[2].x + w[3] * c[3].x, y: w[0] * c[0].y + w[1] * c[1].y + w[2] * c[2].y + w[3] * c[3].y };
}

export type Wire = { key: string; from: string; to: string; d: Bez; m: Bez };

export function wire(nodes: Placed[], from: string, to: string): Wire | null {
  const a = nodes.find((n) => n.id === from);
  const b = nodes.find((n) => n.id === to);
  if (!a || !b) return null;
  return { key: [from, to].sort().join("~"), from, to, d: curveD(a.d, b.d), m: curveM(a.m, b.m) };
}

/** Every connection the run uses, once each, so the topology is visible before anything moves. */
export function wires(sc: Scenario, nodes: Placed[]): Wire[] {
  const seen = new Map<string, Wire>();
  for (const st of sc.stages)
    for (const mv of st.moves) {
      const w = wire(nodes, mv.from, mv.to);
      if (w && !seen.has(w.key)) seen.set(w.key, w);
    }
  return [...seen.values()];
}

/** The window inside its stage (0..1) during which a move travels. */
export function win(st: Stage, k: number): [number, number] {
  const mv = st.moves[k];
  if (mv.w) return mv.w;
  const a = 0.04 + k * 0.1;
  return [a, a + 0.34];
}

/** Moves that have arrived by (i, p). */
export function arrived(sc: Scenario, i: number, p: number): Move[] {
  const out: Move[] = [];
  sc.stages.forEach((st, j) => {
    if (j > i) return;
    st.moves.forEach((mv, k) => {
      if (j < i || p >= win(st, k)[1]) out.push(mv);
    });
  });
  return out;
}

/** Approval is granted at this point of an approve stage. */
export const APPROVED_AT = 0.74;

export function approvedBy(sc: Scenario, i: number, p: number) {
  return sc.stages.some((st, j) => st.scene.kind === "approve" && (j < i || (j === i && p >= APPROVED_AT)));
}

/** Synthetic seconds since the run started at (i, p). */
export function elapsed(sc: Scenario, i: number, p: number) {
  const a = sc.stages[i].at;
  const b = sc.stages[i + 1]?.at ?? a;
  return a + (b - a) * p;
}

export function clock(base: string, secs: number, tenths = false) {
  const [h, m, s] = base.split(":").map(Number);
  const t = h * 3600 + m * 60 + s + secs;
  const pad = (n: number) => String(Math.floor(n)).padStart(2, "0");
  const out = `${pad(t / 3600 % 24)}:${pad((t / 60) % 60)}:${pad(t % 60)}`;
  return tenths ? `${out}.${Math.floor((t * 10) % 10)}` : out;
}

export function mmss(secs: number) {
  const s = Math.floor(secs);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function human(secs: number) {
  const s = Math.round(secs);
  if (s < 60) return `${s}\u00a0s`;
  return `${Math.floor(s / 60)}\u00a0m\u00a0${String(s % 60).padStart(2, "0")}\u00a0s`;
}

/** Running totals for the tally, by (i, p). A stage counts once it is mostly through. */
export function tally(sc: Scenario, i: number, p: number) {
  let calls = 0, records = 0, approvals = 0, checks = 0, checksAll = 0;
  sc.stages.forEach((st, j) => {
    const sc2 = st.scene;
    if (sc2.kind === "verify") checksAll += sc2.checks.length;
    const past = j < i;
    const cur = j === i;
    if (past || (cur && p >= 0.6)) calls += st.calls;
    if (sc2.kind === "update") {
      const n = sc2.records.reduce((a, r) => a + r.fields.length, 0);
      if (past) records += n;
      else if (cur) records += Array.from({ length: n }, (_, k) => k).filter((k) => p >= fieldAt(k)).length;
    }
    if (sc2.kind === "approve" && (past || (cur && p >= APPROVED_AT))) approvals++;
    if (sc2.kind === "verify") {
      if (past) checks += sc2.checks.length;
      else if (cur) checks += sc2.checks.filter((_, k) => p >= checkAt(k) + 0.08).length;
    }
  });
  return { calls, records, approvals, checks, checksAll };
}

/** On-screen pace: every stage plays at this fraction of its authored duration. */
export const PACE = 0.64;

/** A result of the run has landed once its stage is mostly through. */
export function landed(sc: Scenario, at: string, i: number, p: number) {
  const j = sc.stages.findIndex((st) => st.id === at);
  return j >= 0 && (j < i || (j === i && p >= 0.72));
}

/** Systems the verifier has checked by (i, p). */
export function checked(sc: Scenario, i: number, p: number) {
  return new Set(arrived(sc, i, p).filter((m) => m.from === VERIFIER && m.kind === "call").map((m) => m.to));
}

/** When verification check k starts inside its stage. */
export const checkAt = (k: number) => 0.12 + k * 0.15;
/** When field row k of an update scene changes. */
export const fieldAt = (k: number) => 0.32 + k * 0.1;
