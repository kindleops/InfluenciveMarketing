"use client";

import { useRef } from "react";
import { CHAIN, FILES, activeSpan, fmtSim, fmtWait, keyframes, BACKOFF_S, type Keyframe, type NodeId, type Run } from "./model";
import { LEFT_FACE, add, along, box, iso, pts, type Pt } from "./iso";
import { MARK_OF } from "./parts";
import { setText, useFrame, useShown, useStepT, useTrace } from "./TraceProvider";
import type { Engine } from "./engine";
import s from "./drawing.module.css";

/*
 * The service drawn as an axonometric model, complete from the first paint,
 * that carries the current request. Two compositions: a wide chevron for large
 * screens (the request climbs to the database at the apex; everything after
 * the response runs down the other side) and a single column for phones.
 */

type Shape = "panel" | "slab" | "gate" | "module" | "stack" | "box" | "channel" | "worker" | "external";
type Part = { name: string; spec: string; shape: Shape; a: number; b: number; h: number };

const PARTS: Record<NodeId, Part> = {
  client: { name: "Caller", spec: "dispatch app", shape: "panel", a: 60, b: 10, h: 62 },
  edge: { name: "Edge", spec: "TLS, rate limit", shape: "slab", a: 76, b: 76, h: 14 },
  auth: { name: "Auth", spec: "token and scope", shape: "gate", a: 66, b: 66, h: 54 },
  handler: { name: "Handler", spec: "route.ts", shape: "module", a: 68, b: 68, h: 84 },
  db: { name: "Postgres", spec: "one transaction", shape: "stack", a: 92, b: 92, h: 24 },
  relay: { name: "Outbox relay", spec: "worker.ts", shape: "box", a: 48, b: 48, h: 32 },
  queue: { name: "Queue", spec: "at least once", shape: "channel", a: 112, b: 40, h: 18 },
  worker: { name: "Delivery", spec: "signed, retried", shape: "worker", a: 60, b: 60, h: 52 },
  receiver: { name: "Partner endpoint", spec: "hooks.example.com", shape: "external", a: 64, b: 64, h: 64 },
};

type Layout = { id: "wide" | "column"; vb: [number, number, number, number]; scale: number; at: Record<NodeId, Pt>; label: "below" | "right" };

const D = 205;
const O: Pt = [800, 258];
const WIDE: Layout = {
  id: "wide",
  vb: [14, 6, 1572, 764],
  scale: 1,
  label: "below",
  at: {
    client: add(O, iso(0, 4 * D)),
    edge: add(O, iso(0, 3 * D)),
    auth: add(O, iso(0, 2 * D)),
    handler: add(O, iso(0, D)),
    db: O,
    relay: add(O, iso(D, 0)),
    queue: add(O, iso(2 * D, 0)),
    worker: add(O, iso(3 * D, 0)),
    receiver: add(O, iso(4 * D, 0)),
  },
};
const COL: Layout = {
  id: "column",
  vb: [0, 0, 400, 650],
  scale: 0.5,
  label: "right",
  at: Object.fromEntries(CHAIN.map((n, i) => [n, [92, 58 + i * 66] as Pt])) as Record<NodeId, Pt>,
};

const top = (L: Layout, n: NodeId): Pt => {
  const p = PARTS[n];
  const h = p.shape === "stack" ? p.h * 3 + 12 : p.h;
  return [L.at[n][0], L.at[n][1] - (h + 10) * L.scale];
};

/* ---- node state at time t ------------------------------------------------ */

type NodeState = "idle" | "active" | "done" | "fail" | "skip";

function stopTime(run: Run, frames: Keyframe[]): number | null {
  if (run.insert) return null;
  const f = frames.find((k) => k.fail) ?? frames.filter((k) => k.kind === "request").pop();
  return f ? f.at : null;
}

function states(run: Run, t: number): Record<NodeId, NodeState> {
  const frames = keyframes(run);
  const reached = new Set(frames.filter((k) => k.kind === "request" || k.kind === "event").map((k) => k.node));
  const stop = stopTime(run, frames);
  const out = {} as Record<NodeId, NodeState>;
  for (const n of CHAIN) {
    let st: NodeState = "idle";
    const spans = run.spans.filter((x) => x.node === n && !x.id.startsWith("respond"));
    if (n === "client") {
      st = t < 0.6 ? "active" : t >= run.respondAt ? (run.status >= 400 ? "fail" : "done") : "done";
    } else if (n === "receiver") {
      for (const a of run.attempts) {
        if (t >= a.start + a.dur * 0.4) st = a.ok ? (t < a.start + a.dur ? "active" : "done") : "fail";
      }
    } else if (spans.length) {
      if (spans.some((x) => x.start <= t)) st = "done";
      if (spans.some((x) => x.start <= t && t < x.start + x.dur)) st = "active";
      if (n !== "worker" && spans.some((x) => x.status === "fail" && x.start + x.dur * 0.5 <= t)) st = "fail";
    } else if (n === "queue" && run.attempts.length) {
      const relay = run.spans.find((x) => x.id === "relay")!;
      const first = run.attempts[0];
      if (t >= relay.start + relay.dur) st = t < first.start ? "active" : "done";
    }
    if (n === "worker" && run.attempts.length) {
      const waiting = run.attempts.some((a, i) => i < run.attempts.length - 1 && t >= a.start + a.dur && t < run.attempts[i + 1].start);
      if (waiting) st = "active";
    }
    if (stop !== null && t >= stop && !reached.has(n) && st === "idle") st = "skip";
    out[n] = st;
  }
  return out;
}

/* ---- packet position ------------------------------------------------------- */

type PacketPos = { p: Pt; kind: Keyframe["kind"]; fail: boolean } | null;

function legLine(L: Layout, a: NodeId, b: NodeId): Pt[] {
  const ga: Pt = [L.at[a][0], L.at[a][1] - 5 * L.scale];
  const gb: Pt = [L.at[b][0], L.at[b][1] - 5 * L.scale];
  return [top(L, a), ga, gb, top(L, b)];
}

function packetAt(L: Layout, frames: Keyframe[], t: number, end: number): PacketPos {
  if (!frames.length || t > end + 0.5) return null;
  for (let i = frames.length - 1; i >= 0; i--) {
    const k = frames[i];
    if (k.at > t) continue;
    const next = frames[i + 1];
    if (!next) return t - k.at < 1.2 ? { p: top(L, k.node), kind: k.kind, fail: !!k.fail } : null;
    const ia = CHAIN.indexOf(k.node);
    const ib = CHAIN.indexOf(next.node);
    if (ia === ib) return { p: top(L, k.node), kind: next.kind, fail: !!k.fail || !!next.fail };
    if (Math.abs(ia - ib) !== 1) return t - k.at < 0.6 ? { p: top(L, k.node), kind: k.kind, fail: !!k.fail } : null;
    const f = (t - k.at) / Math.max(1e-6, next.at - k.at);
    const eased = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
    return { p: along(legLine(L, k.node, next.node), eased), kind: next.kind, fail: !!next.fail };
  }
  return { p: top(L, frames[0].node), kind: "request", fail: false };
}

/* ---- blocks -------------------------------------------------------------- */

function Faces({ g, a, b, h, z0 = 0, cls }: { g: Pt; a: number; b: number; h: number; z0?: number; cls?: string }) {
  const f = box(g, a, b, h, z0);
  return (
    <g className={cls}>
      <polygon className={s.fLeft} points={pts(f.left)} pathLength={1} />
      <polygon className={s.fRight} points={pts(f.right)} pathLength={1} />
      <polygon className={s.fTop} points={pts(f.top)} pathLength={1} />
    </g>
  );
}

const ROUTE_LINES = FILES.route.code.split("\n");

function Block({ L, n, state, lit, slab, rows, i }: { L: Layout; n: NodeId; state: NodeState; lit: number[]; slab: number; rows: number; i: number }) {
  const P = PARTS[n];
  const k = L.scale;
  const g = L.at[n];
  const a = P.a * k;
  const b = P.b * k;
  const h = P.h * k;
  let body: React.ReactNode;
  switch (P.shape) {
    case "panel": {
      const f = box(g, a, b, h);
      body = (
        <>
          <Faces g={g} a={a} b={b} h={h} />
          <polygon className={s.screen} points={pts([f.P(-a / 2 + 5 * k, b / 2, 8 * k), f.P(a / 2 - 5 * k, b / 2, 8 * k), f.P(a / 2 - 5 * k, b / 2, h - 6 * k), f.P(-a / 2 + 5 * k, b / 2, h - 6 * k)])} />
        </>
      );
      break;
    }
    case "slab": {
      const f = box(g, a, b, h);
      body = (
        <>
          <Faces g={g} a={a} b={b} h={h} />
          {[-0.25, 0, 0.25].map((y) => (
            <polyline key={y} className={s.etch} points={pts([f.P(-a / 2 + 6 * k, y * b, h), f.P(a / 2 - 6 * k, y * b, h)])} />
          ))}
        </>
      );
      break;
    }
    case "gate": {
      const w = 14 * k;
      body = (
        <>
          <Faces g={add(g, iso(-(a / 2 - w / 2), 0))} a={w} b={b} h={h} />
          <Faces g={add(g, iso(a / 2 - w / 2, 0))} a={w} b={b} h={h} />
          <Faces g={g} a={a} b={14 * k} h={10 * k} z0={h} />
        </>
      );
      break;
    }
    case "module": {
      const f = box(g, a, b, h);
      const N = ROUTE_LINES.length;
      body = (
        <>
          <Faces g={g} a={a} b={b} h={h} />
          {ROUTE_LINES.map((line, li) => {
            const text = line.trimStart();
            if (!text) return null;
            const indent = (line.length - text.length) / 2;
            const z = h - 8 * k - li * ((h - 16 * k) / (N - 1));
            const y0 = b / 2 - 6 * k - indent * 3 * k;
            const y1 = Math.max(-b / 2 + 6 * k, y0 - Math.min(text.length, 48) * 0.95 * k);
            return <polyline key={li} className={lit.includes(li + 1) ? s.codeLit : s.code} points={pts([f.P(a / 2, y0, z), f.P(a / 2, y1, z)])} />;
          })}
        </>
      );
      break;
    }
    case "stack": {
      const names = ["idempotency_keys", "outbox", "service_requests"];
      body = (
        <>
          {names.map((nm, si) => {
            const z0 = si * (h + 6 * k);
            const f = box(g, a, b, h, z0);
            const lp = f.P(-a / 2 + 6 * k, b / 2, 7 * k);
            return (
              <g key={nm} className={slab === si || slab === 9 ? s.slabLit : undefined}>
                <Faces g={g} a={a} b={b} h={h} z0={z0} />
                {k === 1 && (
                  <text className={s.faceText} transform={`translate(${lp[0].toFixed(1)},${lp[1].toFixed(1)}) ${LEFT_FACE}`} fontSize={7.4}>
                    {nm}
                  </text>
                )}
                {si === 2 &&
                  Array.from({ length: Math.min(rows, 14) }, (_, ri) => {
                    const y = b / 2 - 8 * k - ri * 5 * k;
                    return <polyline key={ri} className={ri === 0 && slab === 2 ? s.tickLit : s.tick} points={pts([f.P(a / 2, y, 5 * k), f.P(a / 2, y, h - 5 * k)])} />;
                  })}
              </g>
            );
          })}
        </>
      );
      break;
    }
    case "channel": {
      const f = box(g, a, b, h);
      body = (
        <>
          <Faces g={g} a={a} b={b} h={h} />
          {[1, 2, 3, 4, 5].map((pi) => {
            const x = -a / 2 + (pi * a) / 6;
            return <polyline key={pi} className={pi === 3 && state === "active" ? s.codeLit : s.etch} points={pts([f.P(x, -b / 2 + 4 * k, h), f.P(x, b / 2 - 4 * k, h)])} />;
          })}
        </>
      );
      break;
    }
    case "worker": {
      const f = box(g, a, b, h);
      const c = f.P(0, 0, h);
      const rx = a * 0.3;
      body = (
        <>
          <Faces g={g} a={a} b={b} h={h} />
          <ellipse className={s.ringBase} cx={c[0]} cy={c[1]} rx={rx * 0.866 * 1.41} ry={rx * 0.5 * 1.41} />
          <ellipse data-ring={L.id} className={s.ring} cx={c[0]} cy={c[1]} rx={rx * 0.866 * 1.41} ry={rx * 0.5 * 1.41} pathLength={1} />
        </>
      );
      break;
    }
    case "external": {
      body = <Faces g={g} a={a} b={b} h={h} cls={s.ext} />;
      break;
    }
    default: {
      body = <Faces g={g} a={a} b={b} h={h} />;
    }
  }
  return (
    <g className={`${s.block} ${s[state]}`} style={{ ["--i" as string]: i }} data-node={n}>
      <ellipse className={s.pool} cx={g[0]} cy={g[1]} rx={a * 1.25} ry={a * 0.62} />
      {body}
    </g>
  );
}

/* ---- labels --------------------------------------------------------------- */

function metric(run: Run, n: NodeId, t: number, st: NodeState): string {
  if (st === "skip") return "not reached";
  const sum = (ids: string[]) => run.spans.filter((x) => ids.includes(x.id) && x.start <= t).reduce((m, x) => m + Math.min(x.dur, t - x.start), 0);
  const ms = (v: number) => `${v.toFixed(1)} ms`;
  switch (n) {
    case "client":
      return t >= run.respondAt ? `${run.status} in ${run.respondAt.toFixed(1)} ms` : "POST, awaiting reply";
    case "edge":
      return t >= 0 ? ms(sum(["edge"])) : "";
    case "auth":
      return st === "fail" ? "401 · no token" : st === "idle" ? PARTS.auth.spec : ms(sum(["auth"]));
    case "handler":
      return st === "fail" ? `${run.status} · invalid body` : st === "idle" ? PARTS.handler.spec : run.statusText.includes("replayed") && t >= run.respondAt ? "replayed, skipped" : ms(sum(["idem", "validate"]));
    case "db":
      return st === "idle" ? PARTS.db.spec : ms(sum(["tx"]));
    case "relay":
      return st === "idle" ? PARTS.relay.spec : ms(sum(["relay"]));
    case "queue":
      return st === "idle" ? PARTS.queue.spec : "partition 3";
    case "worker": {
      const n2 = run.attempts.filter((a) => a.start <= t).length;
      return n2 ? `attempt ${n2}` : PARTS.worker.spec;
    }
    case "receiver": {
      const seen = run.attempts.filter((a) => t >= a.start + a.dur * 0.4);
      return seen.length ? seen.map((a) => a.status).join(" · ") : PARTS.receiver.spec;
    }
  }
}

function Labels({ L, run, t, st, on }: { L: Layout; run: Run; t: number; st: Record<NodeId, NodeState>; on: boolean }) {
  // The running millisecond counters are written per frame; React only
  // re-renders the labels when a node changes state.
  const metrics = useRef<(SVGTextElement | null)[]>([]);
  useFrame((e) => {
    CHAIN.forEach((n, i) => {
      const el = metrics.current[i];
      if (!el) return;
      const text = metric(e.run, n, e.t, st[n]);
      setText(el, text);
    });
  }, on);
  return (
    <g className={s.labels}>
      {CHAIN.map((n, i) => {
        const P = PARTS[n];
        const g = L.at[n];
        const below = L.label === "below";
        const foot = box(g, P.a * L.scale, P.b * L.scale, 0).foot;
        const x = below ? g[0] : g[0] + 70;
        const y = below ? foot[1] + 30 : g[1] - 16;
        return (
          <g key={n} className={`${s.label} ${s["l_" + st[n]]}`} style={{ ["--i" as string]: i }}>
            <Mark L={L} n={n} x={x} y={y} below={below} />
            <text x={x} y={y} textAnchor={below ? "middle" : "start"} className={s.lName}>
              {P.name}
            </text>
            <text
              ref={(el) => {
                metrics.current[i] = el;
              }}
              x={x}
              y={y + (below ? 19 : 18)}
              textAnchor={below ? "middle" : "start"}
              className={s.lMetric}
            >
              {metric(run, n, t, st[n])}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/**
 * The letter of the work that builds this part (see parts.ts), set in a ring
 * just before the part's name. Label widths are estimated from the name's
 * length (the face is condensed and nearly even), which is close enough for
 * a fixed gap. Decorative: the list below the documents names the parts.
 */
function Mark({ L, n, x, y, below }: { L: Layout; n: NodeId; x: number; y: number; below: boolean }) {
  const wide = L.id === "wide";
  const half = PARTS[n].name.length * (wide ? 4.05 : 3.6);
  const r = wide ? 9 : 8;
  const cx = below ? x - half - r - 7 : x - r - 7;
  const cy = y - (wide ? 6 : 5);
  return (
    <g className={s.mark} aria-hidden="true">
      <circle cx={cx} cy={cy} r={r} />
      <text x={cx} y={cy + (wide ? 4 : 3.6)} textAnchor="middle">
        {MARK_OF[n]}
      </text>
    </g>
  );
}

/* ---- ground, boundary, conduits ------------------------------------------- */

function Ground({ L }: { L: Layout }) {
  if (L.id === "column") {
    return (
      <g className={s.ground}>
        <rect x={30} y={L.at.edge[1] - 40} width={124} height={L.at.worker[1] - L.at.edge[1] + 56} className={s.boundary} rx={2} pathLength={1} />
        <text className={s.groundText} transform={`translate(22,${L.at.worker[1] + 10}) rotate(-90)`}>
          service boundary
        </text>
        <text className={s.groundText} x={L.at.receiver[0] + 70} y={L.at.receiver[1] + 30}>
          partner network
        </text>
      </g>
    );
  }
  const m = 74;
  const poly: Pt[] = [
    [-m, -m],
    [3 * D + m, -m],
    [3 * D + m, m],
    [m, m],
    [m, 3 * D + m],
    [-m, 3 * D + m],
  ].map(([x, y]) => add(O, iso(x, y)));
  const lattice: Pt[][] = [];
  for (let v = -2; v <= 17; v++) {
    const u = (v * D) / 4;
    lattice.push([add(O, iso(u, -1.2 * D)), add(O, iso(u, 4.6 * D))]);
    lattice.push([add(O, iso(-1.2 * D, u)), add(O, iso(4.6 * D, u))]);
  }
  const lb = add(O, iso(1.62 * D, -m - 7));
  return (
    <g className={s.ground}>
      <g className={s.lattice}>
        {lattice.map((l, i) => (
          <polyline key={i} points={pts(l)} />
        ))}
      </g>
      <polygon className={s.boundary} points={pts(poly)} pathLength={1} />
      <text className={s.groundText} transform={`translate(${lb[0].toFixed(1)},${lb[1].toFixed(1)}) ${LEFT_FACE}`}>
        service boundary · region eu-2
      </text>
      <text className={s.groundText} x={L.at.client[0] - 30} y={L.at.client[1] - 92}>
        public internet
      </text>
      <text className={s.groundText} x={L.at.receiver[0] + 34} y={L.at.receiver[1] - 104} textAnchor="end">
        partner network
      </text>
    </g>
  );
}

function Conduits({ L, run, t, st }: { L: Layout; run: Run; t: number; st: Record<NodeId, NodeState> }) {
  const segs = CHAIN.slice(1).map((n, i) => [CHAIN[i], n] as [NodeId, NodeId]);
  const frames = keyframes(run);
  const stop = stopTime(run, frames);
  const stopNode = stop !== null ? frames.find((k) => k.fail)?.node ?? frames.filter((k) => k.kind === "request").pop()?.node : undefined;
  return (
    <g className={s.conduits}>
      {segs.map(([a, b], i) => {
        const ga = L.at[a];
        const gb = L.at[b];
        const lit = st[a] !== "idle" && st[a] !== "skip" && st[b] !== "idle" && st[b] !== "skip";
        const failSeg = b === "receiver" && st.receiver === "fail";
        return (
          <g key={a} style={{ ["--i" as string]: i }}>
            <line className={s.pipeShadow} x1={ga[0]} y1={ga[1]} x2={gb[0]} y2={gb[1]} />
            <line className={`${s.pipe} ${lit ? s.pipeLit : ""} ${failSeg ? s.pipeFail : ""} ${st[b] === "skip" ? s.pipeSkip : ""}`} x1={ga[0]} y1={ga[1] - 5 * L.scale} x2={gb[0]} y2={gb[1] - 5 * L.scale} pathLength={1} />
          </g>
        );
      })}
      {stopNode && stop !== null && t >= stop && (() => {
        const next = CHAIN[CHAIN.indexOf(stopNode) + 1];
        const a = L.at[stopNode];
        const b = L.at[next];
        const c: Pt = [a[0] + (b[0] - a[0]) * 0.42, a[1] + (b[1] - a[1]) * 0.42 - 5 * L.scale];
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const len = Math.hypot(dx, dy);
        const nx = (-dy / len) * 13;
        const ny = (dx / len) * 13;
        const ox = (dx / len) * 5;
        const oy = (dy / len) * 5;
        return (
          <g className={s.cut}>
            <line x1={c[0] - nx - ox} y1={c[1] - ny - oy} x2={c[0] + nx - ox} y2={c[1] + ny - oy} />
            <line x1={c[0] - nx + ox} y1={c[1] - ny + oy} x2={c[0] + nx + ox} y2={c[1] + ny + oy} />
          </g>
        );
      })()}
    </g>
  );
}

/* ---- the drawing ----------------------------------------------------------- */

/** Every moment the drawing's discrete layer (node states, cuts, lit lines) can change at. */
function drawingMarks(run: Run): number[] {
  const m: number[] = [0.6, run.respondAt, run.insert?.at ?? Infinity];
  for (const x of run.spans) {
    const end = x.start + x.dur;
    m.push(x.start, end, end + 0.3, end + 0.4, x.start + x.dur * 0.5);
  }
  for (const a of run.attempts) m.push(a.start, a.start + a.dur * 0.4, a.start + a.dur);
  const relay = run.spans.find((x) => x.id === "relay");
  if (relay) m.push(relay.start + relay.dur);
  const stop = stopTime(run, keyframes(run));
  if (stop !== null) m.push(stop);
  return m;
}
const captionMarks = (run: Run) => [...run.spans.flatMap((x) => [x.start, x.start + x.dur]), run.respondAt];

function Drawing({ L }: { L: Layout }) {
  // Only the composition on screen listens to the clock (the other one is display:none).
  const [svgRef, on] = useShown<SVGSVGElement>();
  const run = useTrace((e) => e.run, on);
  // Stepped time for the discrete layer (labels, states); packets use the frame loop.
  const tq = useStepT(drawingMarks, on);
  const st = states(run, tq);
  const span = activeSpan(run, tq);
  const executed = new Set<number>();
  for (const x of run.spans) if (x.file === "route" && x.start <= tq && x.lines) x.lines.forEach((l) => executed.add(l));
  const lit = span.file === "route" && span.lines && tq < span.start + span.dur + 0.4 ? span.lines : [];
  const rows = useTrace((e) => e.rows.length + (e.run.insert && e.t >= e.run.insert.at ? 1 : 0), on);
  const slab = (() => {
    if (!(tq >= span.start && tq < span.start + span.dur + 0.3)) return -1;
    if (span.id === "idem" || span.id === "respond") return run.insert || span.id === "idem" ? 0 : -1;
    if (span.id === "insert") return 2;
    if (span.id === "outbox" || span.id === "relay") return 1;
    if (span.id === "commit") return 9;
    return -1;
  })();

  const packet = useRef<SVGGElement>(null);
  const trail = useRef<SVGGElement>(null);
  const frames = keyframes(run);

  useFrame((e: Engine) => {
    const el = packet.current;
    const tr = trail.current;
    if (!el || !tr) return;
    const pos = packetAt(L, frames, e.t, e.run.end);
    if (!pos) {
      el.style.opacity = "0";
      tr.style.opacity = "0";
    } else {
      el.style.opacity = "1";
      tr.style.opacity = "1";
      el.setAttribute("transform", `translate(${pos.p[0].toFixed(1)},${pos.p[1].toFixed(1)})`);
      el.dataset.kind = pos.kind;
      el.dataset.fail = pos.fail ? "1" : "0";
      tr.dataset.fail = pos.fail ? "1" : "0";
      const dots = tr.children;
      const step = 22 / e.rate;
      for (let i = 0; i < dots.length; i++) {
        const q = packetAt(L, frames, Math.max(0, e.t - (i + 1) * step), e.run.end);
        const d = dots[i] as SVGCircleElement;
        if (q) {
          d.setAttribute("cx", q.p[0].toFixed(1));
          d.setAttribute("cy", q.p[1].toFixed(1));
          d.style.opacity = String((1 - i / dots.length) * 0.5);
        } else d.style.opacity = "0";
      }
    }
    // Backoff ring on the delivery worker.
    const ring = el.ownerSVGElement?.querySelector<SVGEllipseElement>(`[data-ring="${L.id}"]`);
    if (ring) {
      const at = e.run.attempts;
      let k = 0;
      for (let i = 0; i < at.length - 1; i++) {
        const from = at[i].start + at[i].dur;
        const to = at[i + 1].start;
        if (e.t >= from && e.t < to) k = (e.t - from) / (to - from);
      }
      ring.style.strokeDashoffset = String(1 - k);
      ring.style.opacity = k > 0 ? "1" : "0";
    }
  }, on);

  const waiting = run.attempts.findIndex((a, i) => i < run.attempts.length - 1 && tq >= a.start + a.dur && tq < run.attempts[i + 1].start);
  const order = [...CHAIN].sort((a, b) => L.at[a][1] - L.at[b][1]);
  const wtop = top(L, "worker");

  return (
    <svg ref={svgRef} className={`${s.svg} ${s[L.id]}`} viewBox={L.vb.join(" ")} role="img" aria-label={`Drawing of the service-request API: caller, edge, auth, handler, Postgres, outbox relay, queue, delivery worker and partner endpoint. Current request: ${run.label}, ${tq >= run.respondAt ? `${run.status} ${run.statusText}` : "in flight"}.`}>
      <defs>
        <radialGradient id={`pool-${L.id}`}>
          <stop offset="0" stopColor="var(--be-ph)" stopOpacity="0.32" />
          <stop offset="1" stopColor="var(--be-ph)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`poolf-${L.id}`}>
          <stop offset="0" stopColor="var(--be-ver)" stopOpacity="0.34" />
          <stop offset="1" stopColor="var(--be-ver)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <Ground L={L} />
      <Conduits L={L} run={run} t={tq} st={st} />
      <g style={{ ["--pool" as string]: `url(#pool-${L.id})`, ["--poolf" as string]: `url(#poolf-${L.id})` }}>
        {order.map((n) => (
          <Block key={n} L={L} n={n} state={st[n]} lit={n === "handler" ? lit : []} slab={n === "db" ? slab : -1} rows={rows} i={CHAIN.indexOf(n)} />
        ))}
      </g>
      {waiting >= 0 && (
        <text className={s.waitText} x={wtop[0] + (L.id === "wide" ? 0 : 70)} y={wtop[1] - (L.id === "wide" ? 26 : -40)} textAnchor={L.id === "wide" ? "middle" : "start"}>
          retry in {fmtWait(BACKOFF_S[waiting])}
        </text>
      )}
      <Labels L={L} run={run} t={tq} st={st} on={on} />
      <g ref={trail} className={s.trail} aria-hidden="true">
        {Array.from({ length: 7 }, (_, i) => (
          <circle key={i} r={(5.5 - i * 0.55) * (L.id === "wide" ? 1 : 0.8)} cx={-99} cy={-99} />
        ))}
      </g>
      <g ref={packet} className={s.packet} aria-hidden="true">
        <circle className={s.halo} r={L.id === "wide" ? 20 : 14} />
        <circle className={s.core} r={L.id === "wide" ? 6 : 4.5} />
        <rect className={s.evt} x={-6} y={-6} width={12} height={12} transform="scale(1,0.58) rotate(45)" />
      </g>
    </svg>
  );
}

export function SystemDrawing() {
  return (
    <div className={s.wrap}>
      <Drawing L={WIDE} />
      <Drawing L={COL} />
    </div>
  );
}

/** Large live readout set in the drawing's open interior. */
export function LiveCaption() {
  const run = useTrace((e) => e.run);
  const tq = useStepT(captionMarks);
  const span = activeSpan(run, tq);
  const ms = useRef<HTMLSpanElement>(null);
  useFrame((e) => {
    setText(ms.current, fmtSim(e.t));
  });
  const responded = tq >= run.respondAt;
  // Work continues after the response (relay, webhook): say when the run itself ends.
  const finished = tq >= run.end && run.end > run.respondAt + 0.05;
  const fail = run.status >= 400;
  return (
    <div className={s.caption} aria-live="off">
      <p className={s.capRun}>
        <span className={s.capId}>{run.requestId}</span> {run.label} <span className={s.capAt}>· elapsed</span>
      </p>
      <p className={s.capMs}>
        <span ref={ms}>{fmtSim(tq)}</span>
      </p>
      <p className={s.capSpan}>
        {responded ? (
          <span className={fail ? s.capFail : s.capOk}>
            {run.status} {run.statusText} <span className={s.capAt}>at {fmtSim(run.respondAt)}</span>
            {finished && <span className={s.capAt}> · done at {fmtSim(run.end)}</span>}
          </span>
        ) : (
          <span>{span.name}</span>
        )}
      </p>
    </div>
  );
}
