import { CRM_ROWS, DB_ROWS, MAX_W, type Order, type Sample, type Sim, type Try } from "./sim";

/*
 * Draws the tape: the last few seconds of the service, one lane for each
 * part of it, time running left. A mark is hot when it is made (soft peach)
 * and cools as it ages (lavender, then indigo), so the light on the tape is
 * the age of the work. Only failures leave that scale: they are coral, and
 * hollow or torn, so they read without the colour too.
 */

export type LaneKey = "edge" | "workers" | "db" | "queue" | "crm";
export type Lane = { y: number; h: number };
export type Geometry = { w: number; h: number; lanes: Record<LaneKey, Lane>; pxPerMs: number; /** Each lane's words sit above its strip (small screens). */ stacked: boolean; /** Below the tape: how far the beam falls, and the axis it lands on. */ beam: { h: number; left: number; right: number } };

const STOPS: [number, number[]][] = [
  [0, [255, 236, 218]],
  [0.35, [255, 212, 178]],
  [1.3, [240, 190, 196]],
  [2.6, [196, 180, 246]],
  [5, [140, 146, 236]],
  [9, [92, 102, 200]],
];
const N = 90;
/** Colours by age, a tenth of a second apart. */
export const HEAT: string[] = Array.from({ length: N + 1 }, (_, i) => {
  const s = i / 10;
  let k = 0;
  while (k < STOPS.length - 2 && STOPS[k + 1][0] < s) k++;
  const [a, ca] = STOPS[k];
  const [b, cb] = STOPS[k + 1];
  const f = Math.min(1, Math.max(0, (s - a) / (b - a)));
  return `rgb(${ca.map((v, c) => Math.round(v + (cb[c] - v) * f)).join(",")})`;
});
export const heat = (ageMs: number) => HEAT[Math.max(0, Math.min(N, Math.round(ageMs / 100)))];
export const FAIL = "#ff8d78";
const WHITE = "#fffaf4";

export type Paint = {
  sim: Sim;
  /** The time at the tape's right edge, and the system's own time. */
  T: number;
  now: number;
  g: Geometry;
  open: Order | null;
  hover: Order | null;
  /** The queue lane's full scale, jobs. */
  scale: number;
};

/** The first index whose time is at or after t (times rise). */
function from<T>(list: T[], at: (x: T) => number, t: number) {
  let lo = 0;
  let hi = list.length;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (at(list[m]) < t) lo = m + 1;
    else hi = m;
  }
  return lo;
}

export function paint(ctx: CanvasRenderingContext2D, p: Paint) {
  const { sim, T, now, g, open, hover } = p;
  const { w, lanes, pxPerMs: k } = g;
  const T0 = T - w / k;
  const X = (t: number) => w - (T - t) * k;
  ctx.clearRect(0, 0, w, g.h + g.beam.h + 1);
  ctx.lineCap = "butt";

  /* The seconds, ruled down the tape. */
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgb(214 210 255 / 0.05)";
  ctx.beginPath();
  for (let t = Math.ceil(T0 / 1000) * 1000; t <= T; t += 1000) {
    const x = Math.round(X(t)) + 0.5;
    for (const L of g.stacked ? Object.values(lanes) : [{ y: 0, h: g.h }]) {
      ctx.moveTo(x, L.y);
      ctx.lineTo(x, L.y + L.h);
    }
  }
  ctx.stroke();

  /* What was done to the service, and when: a line through every lane. */
  for (const f of sim.flags) {
    if (f.t < T0 || f.t > T) continue;
    ctx.fillStyle = f.tone === "bad" ? "rgb(255 141 120 / 0.34)" : "rgb(214 210 255 / 0.2)";
    for (const L of g.stacked ? Object.values(lanes) : [{ y: lanes.edge.y, h: g.h - lanes.edge.y }]) ctx.fillRect(Math.round(X(f.t)) - 1, L.y, 1, L.h);
  }

  const W = lanes.workers;
  const rowH = W.h / MAX_W;
  const barH = Math.max(3, Math.min(10, rowH - 4));
  const wy = (i: number) => W.y + rowH * (i + 0.5);

  /* The CRM's outages, and the workers' lives. */
  outages(sim, T0, T, (a, b) => {
    const L = lanes.crm;
    ctx.fillStyle = "rgb(255 141 120 / 0.07)";
    ctx.fillRect(X(a), L.y, X(b) - X(a), L.h);
    ctx.fillStyle = "rgb(255 141 120 / 0.7)";
    ctx.fillRect(X(a), L.y, X(b) - X(a), 1.5);
  });
  ctx.fillStyle = "rgb(190 186 250 / 0.13)";
  for (let i = 0; i < MAX_W; i++) for (let t = Math.ceil(T0 / 250) * 250; t <= T; t += 250) ctx.fillRect(X(t), Math.round(wy(i)), 1, 1);
  sim.workers.forEach((wk, i) => {
    const y = Math.round(wy(i)) + 0.5;
    for (const r of wk.runs) {
      const end = r.to ?? Infinity;
      if (end < T0 || r.boot > T) continue;
      const upFrom = Math.min(T, Math.max(T0, r.from));
      const upTo = Math.min(T, end);
      if (r.boot < T && r.from > T0) {
        const a = X(Math.max(T0, r.boot));
        const b = X(Math.min(upFrom, upTo));
        if (b > a) {
          ctx.strokeStyle = "rgb(255 214 186 / 0.5)";
          ctx.setLineDash([2, 4]);
          line(ctx, a, y, b, y);
          ctx.setLineDash([]);
        }
      }
      if (upTo > upFrom) {
        ctx.fillStyle = "rgb(176 178 250 / 0.085)";
        ctx.fillRect(X(upFrom), y - rowH / 2 + 1, X(upTo) - X(upFrom), rowH - 2);
      }
      if (r.lost && end <= T && end > T0) {
        // Where a worker stopped: a torn edge.
        const x = X(end);
        ctx.strokeStyle = FAIL;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, y - rowH / 2);
        for (let q = 1; q <= 4; q++) ctx.lineTo(x + (q % 2 ? 3 : -1.5), y - rowH / 2 + (rowH * q) / 4);
        ctx.stroke();
        ctx.lineWidth = 1;
      }
    }
  });

  /* The database: a migration under the traffic it runs beside. */
  const D = lanes.db;
  const dbH = D.h - 13;
  const dRow = dbH / DB_ROWS;
  const m = sim.migration;
  if (m && m.start < T) {
    const y = D.y + D.h - 9;
    for (const st of m.steps) {
      if (st.b < T0 || st.a > T) continue;
      const a = X(Math.max(T0, st.a));
      const b = Math.max(a + 2, X(Math.min(T, st.b)));
      if (st.k === "fill") {
        // The backfill is many short batches, never one long write.
        ctx.fillStyle = "rgb(202 190 255 / 0.9)";
        for (let x = a - ((a - X(st.a)) % 6); x < b; x += 6) ctx.fillRect(x, y, 4, 5);
      } else {
        ctx.fillStyle = "rgb(202 190 255 / 0.9)";
        ctx.fillRect(a, y, b - a, 5);
      }
    }
    for (const l of m.locks) {
      if (l.b < T0 || l.a > T) continue;
      ctx.fillStyle = "rgb(255 236 218 / 0.8)";
      ctx.fillRect(X(l.a), D.y, Math.max(1.5, (Math.min(T, l.b) - l.a) * k), D.h);
    }
  }

  /* The queue: what is waiting, as a level. */
  level(ctx, sim, lanes.queue, T0, T, X, p.scale, now);

  /* The orders. */
  const i0 = from(sim.orders, (o) => o.tries[0].at, T0 - 12_000);
  const near = hover && hover !== open ? hover : null;
  for (let i = i0; i < sim.orders.length; i++) {
    const o = sim.orders[i];
    if (o.tries[0].at > T) break;
    if (o === open || o === near) continue;
    one(ctx, o, 1);
  }
  if (near) one(ctx, near, 2);
  if (open) {
    one(ctx, open, 3);
    beam(ctx, g, X(open.tries[0].at), X(open.tries[open.tries.length - 1].end));
  }

  function one(c: CanvasRenderingContext2D, o: Order, em: 1 | 2 | 3) {
    const E = lanes.edge;
    const bright = em > 1;
    let prevEnd: number | null = null;
    for (const x of o.tries) {
      if (x.at > T) break;
      const x0 = X(x.at);
      const age = now - x.at;
      const col = bright ? WHITE : heat(age);
      const bad = x.result === "busy";
      const yE = E.y + E.h * 0.5;
      if (prevEnd !== null) {
        // The same key, sent again.
        const xa = X(prevEnd);
        if (x0 > -40) {
          c.strokeStyle = bright ? "rgb(255 250 244 / 0.95)" : "rgb(230 222 255 / 0.6)";
          c.lineWidth = bright ? 1.5 : 1;
          c.beginPath();
          c.moveTo(xa, yE - 7);
          const top = yE - Math.min(E.h * 0.42, 8 + (x0 - xa) * 0.16);
          c.bezierCurveTo(xa + (x0 - xa) * 0.2, top, x0 - (x0 - xa) * 0.2, top, x0, yE - 7);
          c.stroke();
          c.lineWidth = 1;
        }
      }
      prevEnd = x.at;
      if (X(x.end) < -4) continue;
      if (bad) {
        c.strokeStyle = FAIL;
        c.lineWidth = 1.25;
        line(c, x0, yE - 6, x0, yE + 1);
        line(c, x0 - 3, yE + 5, x0 + 3, yE + 5);
        c.lineWidth = 1;
        continue;
      }
      c.fillStyle = col;
      c.fillRect(x0 - (bright ? 1.25 : 0.75), yE - 7, bright ? 2.5 : 1.5, 14);
      const y = wy(x.worker);
      const wait = x.steps[1];
      const xs = X(Math.min(T, wait ? wait.a : x.at));
      // Down from the edge to the worker, and from the worker to the database.
      c.strokeStyle = bright ? "rgb(255 246 236 / 0.85)" : `rgb(190 186 250 / ${age < 900 ? 0.34 : 0.13})`;
      if (!g.stacked) line(c, xs, yE + 7, xs, y - barH / 2);
      else if (bright) line(c, xs, W.y, xs, y - barH / 2);
      bar(c, x, y, col, bright);
      for (const st of x.steps) {
        if (st.a > T || !["claim", "hold", "write", "place"].includes(st.k)) continue;
        const a = X(st.a);
        const b = Math.max(a + 1.6, X(Math.min(T, st.b)));
        const yd = D.y + dRow * (o.dbRow + 0.5);
        if ((st.k === "claim" || st.k === "place") && !g.stacked) {
          c.strokeStyle = bright ? "rgb(255 246 236 / 0.7)" : `rgb(190 186 250 / ${age < 900 ? 0.24 : 0.07})`;
          line(c, a, y + barH / 2, a, yd);
        }
        c.fillStyle = col;
        const hh = Math.max(3, dRow - 3);
        c.fillRect(a, yd - hh / 2, b - a, hh);
      }
    }
    job(c, o, em);
  }

  function bar(c: CanvasRenderingContext2D, x: Try, y: number, col: string, bright: boolean) {
    const h = bright ? barH + 3 : barH;
    for (const st of x.steps) {
      if (st.k === "edge" || st.a > T) continue;
      const a = X(st.a);
      const b = X(Math.min(T, st.b));
      if (b < 0) continue;
      const waiting = st.k === "wait" || st.k === "pay";
      if (st.cut) {
        c.strokeStyle = FAIL;
        c.lineWidth = 1.25;
        c.strokeRect(a + 0.6, y - h / 2 + 0.6, Math.max(2, b - a - 1.2), h - 1.2);
        c.lineWidth = 1;
        continue;
      }
      c.fillStyle = col;
      // Working is full height; waiting on something else is thin.
      const hh = waiting ? Math.max(1.5, h * 0.3) : h;
      mark(c, a, y - hh / 2, Math.max(1, b - a), hh);
    }
  }

  function job(c: CanvasRenderingContext2D, o: Order, em: 1 | 2 | 3) {
    const L = lanes.crm;
    const r = (L.h - 6) / CRM_ROWS;
    const y = L.y + 4 + r * (o.job.row + 0.5);
    const Q = lanes.queue;
    const bright = em > 1;
    let last: number | null = null;
    if (bright && !g.stacked && o.job.at && o.job.at < T) {
      const placed = o.answered ?? o.job.at;
      c.strokeStyle = "rgb(255 246 236 / 0.75)";
      c.setLineDash([1.5, 3]);
      c.beginPath();
      c.moveTo(X(placed), D.y + dRow * (o.dbRow + 0.5));
      c.lineTo(X(o.job.at), Q.y + Q.h);
      c.lineTo(X(Math.min(T, o.job.tries[0]?.a ?? T)), y);
      c.stroke();
      c.setLineDash([]);
    }
    for (const t of o.job.tries) {
      if (t.a > T) break;
      const a = X(t.a);
      if (last !== null && a > 0) {
        // The wait between tries, drawn at its real length: it doubles.
        c.strokeStyle = bright ? "rgb(255 250 244 / 0.9)" : "rgb(255 160 140 / 0.42)";
        c.setLineDash([1.5, 3.5]);
        line(c, X(last), y, a, y);
        c.setLineDash([]);
      }
      last = t.b;
      if (X(t.b) < 0) continue;
      const hh = Math.max(3, Math.min(9, r - 5));
      if (t.ok) {
        c.fillStyle = bright ? WHITE : heat(now - t.a);
        mark(c, a, y - hh / 2, Math.max(2, X(Math.min(T, t.b)) - a), hh);
      } else {
        c.strokeStyle = bright ? WHITE : FAIL;
        c.lineWidth = 1.25;
        c.strokeRect(a + 0.6, y - hh / 2 + 0.6, 4, hh - 1.2);
        c.lineWidth = 1;
      }
    }
    if (last !== null && o.job.state === "queued" && o.job.tries.length && !o.job.tries[o.job.tries.length - 1].ok) {
      c.strokeStyle = bright ? "rgb(255 250 244 / 0.9)" : "rgb(255 160 140 / 0.42)";
      c.setLineDash([1.5, 3.5]);
      line(c, X(last), y, X(Math.min(T, o.job.due)), y);
      c.setLineDash([]);
    }
  }
}

/** The open order's light: from its few pixels on the tape to the whole axis below. */
function beam(c: CanvasRenderingContext2D, g: Geometry, from: number, to: number) {
  const { h, left, right } = g.beam;
  const off = Math.max(from + 2, to) < 0 || from > g.w;
  const a = Math.max(0, Math.min(g.w, from));
  const b = Math.max(a + 2, Math.min(g.w, to));
  const grad = c.createLinearGradient(0, g.h, 0, g.h + h);
  grad.addColorStop(0, "rgb(255 227 204 / 0.85)");
  grad.addColorStop(0.35, "rgb(242 191 192 / 0.34)");
  grad.addColorStop(1, "rgb(169 164 242 / 0.07)");
  c.save();
  if (off) c.globalAlpha = 0.35;
  c.fillStyle = grad;
  c.beginPath();
  c.moveTo(a, g.h);
  c.lineTo(b, g.h);
  c.lineTo(right, g.h + h);
  c.lineTo(left, g.h + h);
  c.fill();
  c.strokeStyle = "rgb(255 226 206 / 0.36)";
  line(c, a, g.h, left, g.h + h);
  line(c, b, g.h, right, g.h + h);
  c.restore();
}

/** A soft-cornered mark; square below 3px, where a corner would not show. */
function mark(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  if (w < 3 || h < 3 || !c.roundRect) {
    c.fillRect(x, y, w, h);
    return;
  }
  c.beginPath();
  c.roundRect(x, y, w, h, Math.min(2.5, h / 2));
  c.fill();
}

function line(c: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
}

/** Every stretch the CRM was down inside [T0, T]. */
export function outages(sim: Sim, T0: number, T: number, each: (a: number, b: number) => void) {
  let start: number | null = null;
  const S = sim.samples;
  for (let i = from(S, (s) => s.t, T0 - 100); i < S.length && S[i].t <= T + 100; i++) {
    if (!S[i].crm && start === null) start = S[i].t - 100;
    if (S[i].crm && start !== null) {
      each(Math.max(T0, start), Math.min(T, S[i].t - 100));
      start = null;
    }
  }
  if (start !== null) each(Math.max(T0, start), T);
}

function level(c: CanvasRenderingContext2D, sim: Sim, L: Lane, T0: number, T: number, X: (t: number) => number, scale: number, now: number) {
  const S = sim.samples;
  const i0 = Math.max(0, from(S, (s) => s.t, T0) - 1);
  const pts: Sample[] = [];
  for (let i = i0; i < S.length && S[i].t <= T + 100; i++) pts.push(S[i]);
  if (pts.length < 2) return;
  // The level holds until the next sample.
  if (pts[pts.length - 1].t < T) pts.push({ ...pts[pts.length - 1], t: T });
  const base = L.y + L.h - 1;
  const Y = (v: number) => base - (Math.min(v, scale) / scale) * (L.h - 10);
  const wEnd = X(T);
  const area = (get: (s: Sample) => number) => {
    c.beginPath();
    c.moveTo(X(pts[0].t), base);
    pts.forEach((s) => c.lineTo(Math.min(wEnd, X(s.t)), Y(get(s))));
    c.lineTo(Math.min(wEnd, X(pts[pts.length - 1].t)), base);
    c.closePath();
  };
  const grad = c.createLinearGradient(0, 0, wEnd, 0);
  const span = T - T0;
  for (const f of [0, 0.25, 0.5, 0.75, 0.9, 1]) grad.addColorStop(f, heat(now - (T0 + span * f)));
  area((s) => s.depth + s.dead);
  c.save();
  c.globalAlpha = 0.34;
  c.fillStyle = grad;
  c.fill();
  c.restore();
  c.strokeStyle = grad;
  c.lineWidth = 1.5;
  c.beginPath();
  pts.forEach((s, i) => (i ? c.lineTo(Math.min(wEnd, X(s.t)), Y(s.depth + s.dead)) : c.moveTo(X(s.t), Y(s.depth + s.dead))));
  c.stroke();
  c.lineWidth = 1;
  if (pts.some((s) => s.dead > 0)) {
    area((s) => s.dead);
    c.fillStyle = "rgb(255 141 120 / 0.55)";
    c.fill();
  }
}

/** The order nearest a point on the tape, within reach. */
export function hit(p: Paint, x: number, y: number, reach: number): Order | null {
  const { sim, T, g } = p;
  const t = T - (g.w - x) / g.pxPerMs;
  const W = g.lanes.workers;
  const C = g.lanes.crm;
  let best: Order | null = null;
  let d = reach;
  for (const o of sim.orders) {
    if (o.tries[0].at > T) break;
    for (const s of o.tries) {
      if (s.at > T) continue;
      let dy = 0;
      if (y >= W.y && y < W.y + W.h && s.worker >= 0) dy = Math.abs(y - (W.y + (W.h / MAX_W) * (s.worker + 0.5))) * 0.8;
      const dx = Math.max(0, s.at - t, t - s.end) * g.pxPerMs;
      const v = Math.hypot(dx, dy);
      if (v < d) {
        d = v;
        best = o;
      }
    }
    if (y >= C.y) {
      const yy = Math.abs(y - (C.y + 4 + ((C.h - 6) / CRM_ROWS) * (o.job.row + 0.5)));
      for (const s of o.job.tries) {
        const v = Math.hypot(Math.max(0, s.a - t, t - s.b) * g.pxPerMs, yy) * 0.9;
        if (v < d) {
          d = v;
          best = o;
        }
      }
    }
  }
  return best;
}

/** A round full scale for the queue lane: the peak in view, with headroom. */
export function queueScale(sim: Sim, T0: number, T: number) {
  let peak = 0;
  for (const s of sim.samples) if (s.t >= T0 && s.t <= T) peak = Math.max(peak, s.depth + s.dead);
  return Math.max(320, peak * 1.12);
}
