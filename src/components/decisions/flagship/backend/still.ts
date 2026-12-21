import { heat, FAIL, outages, queueScale } from "./paint";
import { CRM_ROWS, DB_ROWS, MAX_W, type Sim } from "./sim";

/*
 * The tape as SVG, for the server and for a page without script: the same
 * marks paint.ts draws, one small set of paths for each lane. x runs 0 to
 * 1000 across the window; y is in the lane's own units (its height is 100).
 */

export type Mark = { d: string; fill?: string; stroke?: string; w?: number; o?: number; dash?: string };
const f = (n: number) => (Math.round(n * 10) / 10).toString();
const rect = (x: number, y: number, w: number, h: number) => `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}z`;
const BANDS = 9;

export function stillTape(sim: Sim, T: number, windowMs: number) {
  const T0 = T - windowMs;
  const X = (t: number) => ((Math.min(T, t) - T0) / windowMs) * 1000;
  const heatPaths = () => Array.from({ length: BANDS }, () => "");
  const band = (t: number) => Math.max(0, Math.min(BANDS - 1, Math.floor(((T - t) / windowMs) * BANDS)));
  const color = (b: number) => heat(((b + 0.4) / BANDS) * windowMs);

  const edge = heatPaths();
  const work = heatPaths();
  const db = heatPaths();
  const crm = heatPaths();
  let edgeBad = "";
  let cut = "";
  let crmBad = "";
  let crmGap = "";
  let arcs = "";
  const wr = 100 / MAX_W;
  const dr = 84 / DB_ROWS;
  const cr = 92 / CRM_ROWS;
  for (const o of sim.orders) {
    let prev: number | null = null;
    for (const x of o.tries) {
      if (x.at > T) continue;
      const b = band(x.at);
      if (prev !== null && x.at > T0) arcs += `M${f(X(prev))} 36C${f(X(prev) + (X(x.at) - X(prev)) * 0.2)} 8 ${f(X(x.at) - (X(x.at) - X(prev)) * 0.2)} 8 ${f(X(x.at))} 36`;
      prev = x.at;
      if (x.at < T0) continue;
      if (x.result === "busy") {
        edgeBad += rect(X(x.at), 30, 1, 24);
        continue;
      }
      edge[b] += rect(X(x.at), 34, 1.3, 34);
      for (const s of x.steps) {
        if (s.a > T || s.k === "edge") continue;
        const y = wr * (x.worker + 0.5);
        const thin = s.k === "wait" || s.k === "pay";
        const h = wr * (thin ? 0.2 : 0.66);
        const r = rect(X(s.a), y - h / 2, Math.max(0.8, X(s.b) - X(s.a)), h);
        if (s.cut) cut += rect(X(s.a), y - wr * 0.33, Math.max(1.6, X(s.b) - X(s.a)), wr * 0.66);
        else work[b] += r;
        if (["claim", "hold", "write", "place"].includes(s.k)) db[b] += rect(X(s.a), dr * (o.dbRow + 0.5) - dr * 0.32, Math.max(1.3, X(s.b) - X(s.a)), dr * 0.64);
      }
    }
    let last: number | null = null;
    for (const t of o.job.tries) {
      if (t.a > T || t.b < T0 - 5000) continue;
      const y = 5 + cr * (o.job.row + 0.5);
      if (last !== null && t.a > T0) crmGap += `M${f(Math.max(0, X(last)))} ${f(y)}H${f(X(t.a))}`;
      last = t.b;
      if (t.a < T0) continue;
      if (t.ok) crm[band(t.a)] += rect(X(t.a), y - cr * 0.33, X(t.b) - X(t.a), cr * 0.66);
      else crmBad += rect(X(t.a), y - cr * 0.33, 3.6, cr * 0.66);
    }
  }
  const lives: Mark[] = [];
  let alive = "";
  let boot = "";
  sim.workers.forEach((w, i) => {
    for (const r of w.runs) {
      const end = r.to ?? Infinity;
      if (end < T0 || r.boot > T) continue;
      const a = Math.max(T0, r.from);
      const b = Math.min(T, end);
      if (b > a) alive += rect(X(a), wr * i + wr * 0.08, X(b) - X(a), wr * 0.84);
      if (r.from > T0 && r.boot < T) boot += `M${f(X(Math.max(T0, r.boot)))} ${f(wr * (i + 0.5))}H${f(X(r.from))}`;
      if (r.lost && end <= T && end > T0) cut += rect(X(end), wr * i, 1.6, wr);
    }
  });
  lives.push({ d: alive, fill: "rgb(176 178 250 / 0.1)" }, { d: boot, stroke: "rgb(255 214 186 / 0.6)", w: 1, dash: "2 4" });

  const scale = queueScale(sim, T0, T);
  const pts = sim.samples.filter((s) => s.t >= T0 - 100 && s.t <= T);
  const Y = (v: number) => 99 - (v / scale) * 88;
  const top = pts.map((s, i) => `${i ? "L" : "M"}${f(Math.max(0, X(s.t)))} ${f(Y(s.depth + s.dead))}`).join("");
  const down: string[] = [];
  outages(sim, T0, T, (a, b) => down.push(rect(X(a), 0, X(b) - X(a), 100)));

  const heats = (list: string[]): Mark[] => list.map((d, i) => ({ d, fill: color(i) })).filter((m) => m.d);
  return {
    edge: [...heats(edge), { d: edgeBad, fill: FAIL }, { d: arcs, stroke: "rgb(230 222 255 / 0.7)", w: 1 }].filter((m) => m.d) as Mark[],
    workers: [...lives, ...heats(work), { d: cut, fill: "none", stroke: FAIL, w: 1.25 }].filter((m) => m.d) as Mark[],
    db: heats(db),
    queue: [{ d: `${top}V99H${f(Math.max(0, X(pts[0]?.t ?? T0)))}z`, fill: "rgb(178 160 246 / 0.34)" }, { d: top, stroke: "rgb(206 192 255)", w: 1.5 }] as Mark[],
    crm: [{ d: down.join(""), fill: "rgb(255 141 120 / 0.08)" }, ...heats(crm), { d: crmGap, stroke: "rgb(255 160 140 / 0.5)", w: 1, dash: "1.5 3.5" }, { d: crmBad, fill: "none", stroke: FAIL, w: 1.25 }].filter((m) => m.d) as Mark[],
  };
}
