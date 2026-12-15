"use client";

import { memo, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { useLive, useTimeline, useFrame, span, type Beat } from "../live/hooks";
import { Synthetic } from "../live/Controls";
import { NODES, EDGES, RUNS, WIDE, TALL, type Run, type NodeId, type NState, type EdgeId, type Layout, type GNode, type Tone, type FBeat } from "./fork";
import r from "./fork.module.css";

/*
 * The model decides the route; a person owns the fork. Drawn as a visual
 * workflow builder (light, precise, a design tool rather than a dashboard):
 * an ivory canvas of nodes and ports, a properties rail for the selected step,
 * a run timeline and a dock with the test input, the model's reasoning and
 * the run log. A request arrives, is enriched and deduped, the model
 * classifies it with its reasoning shown, and its decision travels the chosen
 * branch. Pick another request and the same graph routes it differently: to
 * an owner for review, to a drafted answer, through a retried timeout, or,
 * when retries run out, to a named person with the context attached.
 *
 * Pure render from the timeline's (i, p); the still state is the finished run.
 */

const STATE_LABEL: Record<NState, string> = {
  idle: "Idle",
  running: "Running",
  waiting: "With a person",
  failed: "Failed",
  retrying: "Retrying",
  done: "Done",
  skipped: "Skipped",
};
const BY_ID = Object.fromEntries(NODES.map((n) => [n.id, n])) as Record<NodeId, GNode>;
const EDGE_BY_ID = Object.fromEntries(EDGES.map((e) => [e.id, e])) as Record<EdgeId, (typeof EDGES)[number]>;

/** Ease in and out: the packet gathers weight, travels, and settles. */
const inOut = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
/** A damped spring, 0 → 1 with one soft overshoot. */
const spring = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-5.2 * x) * Math.cos(9.5 * x));

type EState = "idle" | "flow" | "done" | "off";
type Fold = {
  nodes: Record<NodeId, [NState, string]>;
  edges: Record<EdgeId, EState>;
  /** Fraction of each edge drawn in ink. */
  drawn: Partial<Record<EdgeId, number>>;
  packet?: { edge: EdgeId; u: number; decision: boolean };
  land?: { edge: EdgeId; u: number };
  loop?: { node: NodeId; u: number };
  route?: "high" | "routine";
  /** Spring progress of the fork's needle toward the route, and the model's hesitation before it. */
  swing: number;
  wobble: number;
  reason: number;
  looped: Set<NodeId>;
};

/** Where a beat's window of travel sits: the decision is given more room and weight. */
const travel = (b: FBeat): [number, number] => (b.route ? [0.12, 0.84] : [0, 0.42]);

function fold(run: Run, i: number, p: number): Fold {
  const nodes = Object.fromEntries(NODES.map((n) => [n.id, ["idle", n.meta]])) as Fold["nodes"];
  const edges = Object.fromEntries(EDGES.map((e) => [e.id, "idle"])) as Fold["edges"];
  const out: Fold = {
    nodes,
    edges,
    drawn: {},
    swing: 0,
    wobble: 0,
    reason: 0,
    looped: new Set(),
  };
  let offOn = false;
  run.beats.forEach((b, j) => {
    if (j > i) return;
    const cur = j === i;
    const [a, z] = travel(b);
    const arrived = !b.edge || !cur || p >= z;
    if (b.edge) {
      if (cur && p < z) {
        const u = inOut(span(p, a, z));
        edges[b.edge] = "flow";
        out.drawn[b.edge] = u;
        out.packet = { edge: b.edge, u, decision: !!b.route };
      } else {
        edges[b.edge] = "done";
        out.drawn[b.edge] = 1;
        if (cur && p < z + 0.24) out.land = { edge: b.edge, u: span(p, z, z + 0.24) };
      }
    }
    if (b.loop) {
      out.looped.add(b.loop);
      if (cur && p < 0.9) out.loop = { node: b.loop, u: (span(p, 0.05, 0.9) * 2) % 1 };
    }
    if (b.route) {
      if (!cur || p > 0.03) out.route = b.route;
      out.swing = cur ? span(p, 0.02, 0.46) : 1;
      offOn = !cur || p > 0.2;
    }
    if (b.reason) {
      out.reason = cur ? span(p, 0.3, 0.92) : 1;
      // The needle hesitates between the branches while the model reads.
      if (cur) {
        const s = span(p, 0.22, 1);
        out.wobble = 15 * Math.sin(Math.PI * s) * Math.sin(Math.PI * 2 * 2.5 * s);
      }
    }
    if (arrived && b.run) Object.assign(nodes, b.run);
    if ((!cur || p >= 0.96) && b.end) Object.assign(nodes, b.end);
  });
  if (out.route && offOn) for (const e of EDGES) if ((e.branch === "high" || e.branch === "routine") && e.branch !== out.route) edges[e.id] = "off";
  return out;
}

/** The step each beat puts in focus: the builder selects it and the rail describes it. */
function focusOf(run: Run): NodeId[] {
  let prev: NodeId = "req";
  return run.beats.map((b) => {
    const k = b.route ? "classify" : b.loop ? b.loop : ((Object.keys(b.run ?? {})[0] as NodeId | undefined) ?? (b.edge ? EDGE_BY_ID[b.edge].to : undefined));
    prev = k ?? prev;
    return prev;
  });
}

function along(pts: [number, number][], u: number): [number, number] {
  const seg = pts.slice(1).map((q, k) => Math.hypot(q[0] - pts[k][0], q[1] - pts[k][1]));
  const total = seg.reduce((a, b) => a + b, 0);
  let d = Math.max(0, Math.min(1, u)) * total;
  for (let k = 0; k < seg.length; k++) {
    if (d <= seg[k] || k === seg.length - 1) {
      const t = seg[k] ? d / seg[k] : 0;
      return [pts[k][0] + (pts[k + 1][0] - pts[k][0]) * t, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * t];
    }
    d -= seg[k];
  }
  return pts[pts.length - 1];
}
function bez(c: [number, number][], t: number): [number, number] {
  const m = 1 - t;
  const f = (k: 0 | 1) => m * m * m * c[0][k] + 3 * m * m * t * c[1][k] + 3 * m * t * t * c[2][k] + t * t * t * c[3][k];
  return [f(0), f(1)];
}
/** An orthogonal path with softened corners. */
function pathOf(pts: [number, number][], rad = 16) {
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let k = 1; k < pts.length - 1; k++) {
    const [px, py] = pts[k - 1];
    const [x, y] = pts[k];
    const [nx, ny] = pts[k + 1];
    const a = Math.min(rad, Math.hypot(x - px, y - py) / 2, Math.hypot(nx - x, ny - y) / 2);
    const ux = Math.sign(x - px),
      uy = Math.sign(y - py),
      vx = Math.sign(nx - x),
      vy = Math.sign(ny - y);
    d += ` L ${x - ux * a} ${y - uy * a} Q ${x} ${y} ${x + vx * a} ${y + vy * a}`;
  }
  const l = pts[pts.length - 1];
  return `${d} L ${l[0]} ${l[1]}`;
}
/** The input port an edge lands on: its last point, pulled back to the node's side. */
function portOf(L: Layout, e: EdgeId): [number, number] {
  const pts = L.route[e];
  const [x, y] = pts[pts.length - 1];
  const [px, py] = pts[pts.length - 2];
  return px === x ? [x, y - Math.sign(y - py) * (L.nh / 2)] : [x - Math.sign(x - px) * (L.nw / 2), y];
}

function Glyph({ g }: { g: GNode["glyph"] }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={r.glyph}>
      {g === "in" && <path d="M2 9.5h3l1 2h4l1-2h3M8 2.5v6M5.5 6 8 8.5 10.5 6" />}
      {g === "tool" && <path d="M3 3h4v4H3zM9 9h4v4H9zM7 5h3.5v4" />}
      {g === "model" && <path d="M8 1.8 9.6 6.4 14.2 8 9.6 9.6 8 14.2 6.4 9.6 1.8 8 6.4 6.4Z" />}
      {g === "person" && <path d="M8 7.5a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2ZM3 14c.6-2.8 2.6-4.3 5-4.3s4.4 1.5 5 4.3" />}
      {g === "action" && <path d="M9 1.8 3.5 9h4L7 14.2 12.5 7h-4Z" />}
    </svg>
  );
}

/* Wire paths never change: draw them once per layout. */
const PATHS = { w: Object.fromEntries(EDGES.map((e) => [e.id, pathOf(WIDE.route[e.id])])), t: Object.fromEntries(EDGES.map((e) => [e.id, pathOf(TALL.route[e.id])])) } as Record<"w" | "t", Record<EdgeId, string>>;
const MINI = Object.fromEntries(EDGES.map((e) => [e.id, pathOf(WIDE.route[e.id], 30)])) as Record<EdgeId, string>;

/* Only one composition is ever on screen; render only that one once the client knows which. */
const PHONE = "(max-width: 720px)";
function subPhone(cb: () => void) {
  const m = matchMedia(PHONE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}
function usePhone() {
  return useSyncExternalStore(subPhone, () => matchMedia(PHONE).matches, () => null);
}

/** The still layer of the graph: wires, settled ink, retry loops and branch labels. It changes only with state. */
const GraphBase = memo(function GraphBase({ k, sig, looped, route }: { k: "w" | "t"; sig: string; looped: string; route?: "high" | "routine" }) {
  const L = k === "t" ? TALL : WIDE;
  const states = sig.split(",") as EState[];
  const fs = k === "t" ? 12 : 13;
  return (
    <>
      {EDGES.map((e, n) => {
        const st = states[n];
        return (
          <g key={e.id} className={r.edge} data-state={st} data-branch={e.branch}>
            <path d={PATHS[k][e.id]} className={r.wire} />
            {/* Settled ink. While the edge flows its ink is drawn live in the overlay, so this one mounts fresh when it lands. */}
            {st !== "flow" && <path d={PATHS[k][e.id]} className={r.ink} pathLength={1} style={{ strokeDashoffset: st === "done" ? 0 : 1 }} />}
            {st === "done" && <path d={PATHS[k][e.id]} className={r.flow} />}
          </g>
        );
      })}
      {Object.entries(L.loops).map(([nid, { c, at, anchor }]) => (
        <g key={nid} className={r.loop} data-on={looped.includes(nid) || undefined}>
          <path d={`M ${c[0][0]} ${c[0][1]} C ${c[1][0]} ${c[1][1]}, ${c[2][0]} ${c[2][1]}, ${c[3][0]} ${c[3][1]}`} />
          <text x={at[0]} y={at[1]} textAnchor={anchor}>
            retry
          </text>
        </g>
      ))}
      {L.forkLabels.map(([x, y, t, b]) => {
        const w = t.length * fs * 0.6 + 18;
        return (
          <g key={t} className={r.pill} data-on={route === b || undefined} data-off={(route && route !== b) || undefined} transform={`translate(${x} ${y})`}>
            <rect x={-w / 2} y={-12} width={w} height={24} rx={12} />
            <text y={0.5} textAnchor="middle" dominantBaseline="central" style={{ fontSize: fs }}>
              {t}
            </text>
          </g>
        );
      })}
    </>
  );
});

function Graph({ k, fo, run }: { k: "w" | "t"; fo: Fold; run: Run }) {
  const L = k === "t" ? TALL : WIDE;
  const tall = k === "t";
  const pk = fo.packet;
  const head = pk ? along(L.route[pk.edge], pk.u) : null;
  const loopPts = fo.loop ? L.loops[fo.loop.node]?.c : undefined;
  const loopAt = fo.loop && loopPts ? bez(loopPts, fo.loop.u) : null;
  const land = fo.land ? portOf(L, fo.land.edge) : null;
  const [n0, nHigh, nRoutine] = L.needle;
  const target = fo.route === "high" ? nHigh : fo.route === "routine" ? nRoutine : n0;
  const angle = n0 + (target - n0) * spring(fo.swing) + fo.wobble;
  const fs = tall ? 12 : 13;
  const token = pk?.decision ? `${run.intent} →` : "";
  const tw = token.length * fs * 0.6 + 22;
  const live = fo.loop && L.loops[fo.loop.node];
  return (
    <svg className={r.svg} data-tall={tall || undefined} viewBox={`0 0 ${L.w} ${L.h}`} aria-hidden="true">
      <defs>
        <radialGradient id={`rf-halo-${k}`}>
          <stop offset="0" stopColor="#2f5bff" stopOpacity="0.3" />
          <stop offset="0.45" stopColor="#2f5bff" stopOpacity="0.1" />
          <stop offset="1" stopColor="#2f5bff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`rf-shadow-${k}`}>
          <stop offset="0" stopColor="#2b2416" stopOpacity="0.28" />
          <stop offset="1" stopColor="#2b2416" stopOpacity="0" />
        </radialGradient>
      </defs>
      <GraphBase k={k} sig={EDGES.map((e) => fo.edges[e.id]).join(",")} looped={[...fo.looped].join(",")} route={fo.route} />
      {pk && (
        <g className={r.edge} data-branch={EDGE_BY_ID[pk.edge].branch}>
          <path d={PATHS[k][pk.edge]} className={r.ink} pathLength={1} style={{ strokeDashoffset: 1 - pk.u }} />
          <path d={PATHS[k][pk.edge]} className={r.heat} pathLength={1} style={{ strokeDashoffset: -(pk.u - 0.16) }} />
        </g>
      )}
      {live && (
        <path className={r.loopLive} d={`M ${live.c[0][0]} ${live.c[0][1]} C ${live.c[1][0]} ${live.c[1][1]}, ${live.c[2][0]} ${live.c[2][1]}, ${live.c[3][0]} ${live.c[3][1]}`} />
      )}
      <g className={r.switch} data-route={fo.route} data-thinking={fo.wobble ? true : undefined} transform={`translate(${L.fork[0]} ${L.fork[1]})`}>
        <rect x={-12} y={-12} width={24} height={24} rx={4} transform="rotate(45)" />
        <g transform={`rotate(${angle})`}>
          <path d="M -4 0 H 7 M 3.5 -3.5 L 7.5 0 L 3.5 3.5" />
        </g>
      </g>
      {loopAt && (
        <g transform={`translate(${loopAt[0]} ${loopAt[1]})`}>
          <circle r={4.5} className={r.loopDot} />
        </g>
      )}
      {head && pk && !pk.decision && (
        <g transform={`translate(${head[0]} ${head[1]})`}>
          <circle r={tall ? 16 : 20} fill={`url(#rf-halo-${k})`} />
          <circle r={tall ? 4.5 : 5} className={r.core} />
        </g>
      )}
      {head && pk?.decision && (
        <g className={r.token} transform={`translate(${head[0]} ${head[1]})`}>
          <ellipse cy={10} rx={tw / 2 + 6} ry={9} fill={`url(#rf-shadow-${k})`} />
          <rect x={-tw / 2} y={-13} width={tw} height={26} rx={13} />
          <text y={0.5} textAnchor="middle" dominantBaseline="central" style={{ fontSize: fs }}>
            {token}
          </text>
        </g>
      )}
      {land && fo.land && <circle cx={land[0]} cy={land[1]} r={5 + 20 * fo.land.u} className={r.ring} style={{ opacity: 1 - fo.land.u }} />}
    </svg>
  );
}

const Minimap = memo(function Minimap({ sig }: { sig: string }) {
  const [e, n] = sig.split("|").map((x) => x.split(","));
  return (
    <svg className={r.mini} viewBox={`0 0 ${WIDE.w} ${WIDE.h}`} aria-hidden="true">
      {EDGES.map((x, k) => (
        <path key={x.id} d={MINI[x.id]} data-state={e[k]} />
      ))}
      {NODES.map((x, k) => {
        const [cx, cy] = WIDE.at[x.id];
        return <rect key={x.id} x={cx - WIDE.nw / 2} y={cy - WIDE.nh / 2} width={WIDE.nw} height={WIDE.nh} rx={14} data-state={n[k]} />;
      })}
    </svg>
  );
});

/** Drafting rulers along the canvas, in canvas units. The selected step's extent is marked on both, and glides as the selection moves. */
const Ruler = memo(function Ruler({ axis, at }: { axis: "x" | "y"; at: number }) {
  const len = axis === "x" ? WIDE.w : WIDE.h;
  const half = (axis === "x" ? WIDE.nw : WIDE.nh) / 2;
  const marks = Array.from({ length: Math.floor((len - 1) / 100) + 1 }, (_, k) => k * 100);
  return (
    <div className={r.ruler} data-axis={axis} aria-hidden="true">
      {marks.map((m) => (
        <span key={m} className={r.rMark} style={{ "--at": `${(m / len) * 100}%` } as CSSProperties}>
          {m}
        </span>
      ))}
      <i className={r.rSel} style={{ "--a": `${((at - half) / len) * 100}%`, "--b": `${((half * 2) / len) * 100}%` } as CSSProperties} />
    </div>
  );
});

const NodeCard = memo(function NodeCard({ n, st, note, sel, landing, pin, pout, tag }: { n: GNode; st: NState; note: string; sel: boolean; landing: boolean; pin?: string; pout?: string; tag: string }) {
  const w = WIDE.at[n.id];
  const t = TALL.at[n.id];
  const ps = { in: pin, out: pout };
  return (
    <li
      className={r.node}
      data-state={st}
      data-kind={n.glyph}
      data-sel={sel || undefined}
      data-land={landing || undefined}
      style={{ "--x": `${(w[0] / WIDE.w) * 100}%`, "--y": `${(w[1] / WIDE.h) * 100}%`, "--tx": `${(t[0] / TALL.w) * 100}%`, "--ty": `${(t[1] / TALL.h) * 100}%` } as CSSProperties}
    >
      <span className={r.nTop}>
        <span className={r.nKind}>
          <span className={r.tile}>
            <Glyph g={n.glyph} />
          </span>
          <span className={r.nKindT}>{n.kind}</span>
        </span>
        <span className={r.nState}>
          <i />
          {STATE_LABEL[st]}
        </span>
      </span>
      <b className={r.nTitle}>{n.title}</b>
      <span className={r.nNote}>{note}</span>
      <span className={r.nBar} />
      {(["w", "t"] as const).map((l) =>
        (["in", "out"] as const).map((k) => {
          const side = (l === "w" ? WIDE : TALL).ports[n.id][k];
          return side ? <i key={l + k} className={r.port} data-l={l} data-side={side} data-st={ps[k]} /> : null;
        }),
      )}
      {sel && (
        <span className={r.selF} key={tag} data-below={WIDE.ports[n.id].in === "t" || undefined}>
          <span className={r.selTag}>{n.fn}</span>
          <i />
          <i />
          <i />
          <i />
        </span>
      )}
    </li>
  );
});

/** The properties rail: the selected step, its configuration, what flowed in and what it handed on. */
const Rail = memo(function Rail({ run, sel, st, note, step, inJ, outJ }: { run: Run; sel: NodeId; st: NState; note: string; step: number; inJ: number; outJ: number }) {
  const node = BY_ID[sel];
  const input = inJ >= 0 ? run.beats[inJ].io : undefined;
  const output = outJ >= 0 ? run.beats[outJ].io : undefined;
  return (
    <aside className={r.rail} aria-hidden="true">
      <div className={r.railA}>
        <p className={r.railHead}>
          <span>Selection</span>
          <code>{node.fn}</code>
        </p>
        <div className={r.selCard} key={`${run.id}-${sel}`}>
          <span className={r.bigTile} data-kind={node.glyph}>
            <Glyph g={node.glyph} />
          </span>
          <span className={r.selName}>
            <b>{node.title}</b>
            <span>
              {node.kind} · step {String(step).padStart(2, "0")}
              <span className={r.badge} data-state={st}>
                {STATE_LABEL[st]}
              </span>
            </span>
          </span>
        </div>
        <p className={r.selNote}>{note}</p>
        <dl className={r.props}>
          {node.props.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className={r.railB}>
        <div className={r.ioBox}>
          <p className={r.ioHead}>
            <span>Input</span>
            <code>{input ? input.node : "trigger"}</code>
          </p>
          <p className={r.keys}>{input ? input.rows.map(([k]) => <span key={k}>{k}</span>) : <span>channel, from, message</span>}</p>
        </div>
        <div className={r.ioBox} data-main="">
          <p className={r.ioHead}>
            <span>Output</span>
            <code>{output ? output.node : "pending"}</code>
          </p>
          {output ? (
            <code className={r.json} key={`${run.id}-${outJ}`}>
              {"{"}
              {output.rows.map(([k, v], n) => (
                <span key={k} style={{ "--n": n } as CSSProperties}>
                  {"  "}
                  <b>&quot;{k}&quot;</b>: {v}
                  {n < output.rows.length - 1 ? "," : ""}
                </span>
              ))}
              {"}"}
            </code>
          ) : (
            <span className={r.pending}>
              <i />
              <i />
              <i />
            </span>
          )}
        </div>
      </div>
    </aside>
  );
});

const InputPane = memo(function InputPane({ run }: { run: Run }) {
  return (
    <section className={r.pane} aria-hidden="true">
      <p className={r.pHead}>
        <span>Test input</span>
        <span className={r.mono}>{run.via}</span>
      </p>
      <div className={r.request}>
        <span className={r.avatar}>
          {run.from
            .split(" ")
            .map((w) => w[0])
            .join("")}
        </span>
        <div>
          <b>{run.from}</b>
          <span className={r.dim}>{run.org}</span>
        </div>
      </div>
      <p className={r.message}>{run.message}</p>
    </section>
  );
});

const ReasonPane = memo(function ReasonPane({ run, on, conf, nShown, routed }: { run: Run; on: boolean; conf: boolean; nShown: number; routed: boolean }) {
  return (
    <section className={r.pane} data-on={on || undefined} aria-hidden="true">
      <p className={r.pHead}>
        <span>The model&apos;s reasoning</span>
        <span className={r.mono}>classify_intent</span>
      </p>
      {on ? (
        <>
          <div className={r.intent}>
            <code>{run.intent}</code>
            <span className={r.conf}>
              <i style={{ "--c": conf ? run.confidence : 0 } as CSSProperties} />
            </span>
            <span className={r.mono}>{conf ? run.confidence.toFixed(2) : "…"}</span>
          </div>
          <ul className={r.reasons}>
            {run.reasons.map((x, k) => (
              <li key={x} data-in={k < nShown || undefined}>
                {x}
              </li>
            ))}
          </ul>
          <p className={r.route} data-in={routed || undefined}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M2 8h5l2.5-4.5H14M7 8l2.5 4.5H14" />
            </svg>
            {routed ? run.routeText : "Choosing a route…"}
          </p>
        </>
      ) : (
        <p className={r.wait}>Waits for the enriched request. The output is checked against a schema before anything acts on it.</p>
      )}
    </section>
  );
});

type Line = { key: string; ts: string; text: string; tone?: Tone };
const LogPane = memo(
  function LogPane({ lines }: { sig: string; lines: Line[] }) {
    return (
      <section className={r.pane} aria-hidden="true">
        <p className={r.pHead}>
          <span>Run log</span>
          <span className={r.mono}>every step kept</span>
        </p>
        <ol className={r.log}>
          {lines.map((l) => (
            <li key={l.key} data-tone={l.tone}>
              <span className={r.ts}>{l.ts}</span>
              <span className={r.lt}>{l.text}</span>
            </li>
          ))}
        </ol>
      </section>
    );
  },
  (a, b) => a.sig === b.sig,
);

function stamp(ms: number) {
  const d = new Date(Date.UTC(2026, 0, 1, 9, 41, 7, 402) + ms);
  const z = (v: number, w = 2) => String(v).padStart(w, "0");
  return `${z(d.getUTCHours())}:${z(d.getUTCMinutes())}:${z(d.getUTCSeconds())}.${z(d.getUTCMilliseconds(), 3)}`;
}
const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${(s % 60).toFixed(1).padStart(4, "0")}`;

/* ---- Controls: drawn for the builder, with the shared controls' semantics. ---- */

function Transport({ i, n, playing, canPlay, onToggle, onReplay, onPrev, onNext, beatLabel }: { i: number; n: number; playing: boolean; canPlay: boolean; onToggle: () => void; onReplay: () => void; onPrev: () => void; onNext: () => void; beatLabel: string }) {
  return (
    <div className={r.transport} role="group" aria-label="Workflow controls">
      <button type="button" className={r.tbtn} onClick={onPrev} aria-label="Previous step">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M10 3 5 8l5 5" />
        </svg>
      </button>
      {canPlay ? (
        <button type="button" className={r.tbtn} data-primary="" onClick={onToggle} aria-label={playing ? "Pause" : "Play"}>
          {playing ? (
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M5.5 3.5v9M10.5 3.5v9" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M5 3.2v9.6L12.6 8z" data-fill="" />
            </svg>
          )}
        </button>
      ) : null}
      <button type="button" className={r.tbtn} onClick={onNext} aria-label="Next step">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="m6 3 5 5-5 5" />
        </svg>
      </button>
      <button type="button" className={r.tbtn} onClick={onReplay} aria-label="Replay from the start">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3.5 8a4.5 4.5 0 1 0 1.4-3.3M3.5 2.5v2.6h2.6" />
        </svg>
      </button>
      {/* Announce steps the visitor takes (they pause playback), never autoplay. */}
      <span className={r.count} aria-live={playing && canPlay ? "off" : "polite"}>
        <span className={r.countN}>{String(i + 1).padStart(2, "0")}</span>
        <span aria-hidden="true">/</span>
        <span>{String(n).padStart(2, "0")}</span>
        <span className={r.countL}>{beatLabel}</span>
      </span>
    </div>
  );
}

/** The run's chooser lives inside the board, which remounts per run; `refocusRef` carries keyboard focus across. */
function Scenarios({ value, onChange, refocusRef }: { value: string; onChange: (id: string) => void; refocusRef: RefObject<boolean> }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!refocusRef.current) return;
    refocusRef.current = false;
    (box.current?.querySelector('[aria-checked="true"]') as HTMLElement | null)?.focus();
  }, [refocusRef]);
  const key = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const k = RUNS.findIndex((x) => x.id === value);
    const n = RUNS[(k + (e.key === "ArrowRight" ? 1 : -1) + RUNS.length) % RUNS.length];
    refocusRef.current = true;
    onChange(n.id);
  };
  return (
    <div ref={box} className={r.seg} role="radiogroup" aria-label="Incoming request">
      {RUNS.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={o.id === value} className={r.segB} onClick={() => onChange(o.id)} onKeyDown={key} data-id={o.id} tabIndex={o.id === value ? 0 : -1}>
          <i aria-hidden="true" />
          {o.chip}
        </button>
      ))}
    </div>
  );
}

const Chrome = memo(function Chrome() {
  return (
    <>
      <span className={r.mark} aria-hidden="true">
        <svg viewBox="0 0 20 20">
          <rect x="2" y="7" width="6" height="6" rx="1.5" />
          <rect x="12" y="2.5" width="6" height="5" rx="1.5" />
          <rect x="12" y="12.5" width="6" height="5" rx="1.5" />
          <path d="M8 10h2m0 0V5h2m-2 5v5h2" />
        </svg>
      </span>
      <span className={r.crumb}>
        <span className={r.crumbDim}>Automations</span>
        <span aria-hidden="true" className={r.crumbSep}>
          /
        </span>
        <b>Inbound requests</b>
        <span className={r.ver}>v14</span>
      </span>
      <span className={r.meta}>3 tools · 1 model · 2 people</span>
    </>
  );
});

function Board({ run, active, reduced, onAdvance, scenarios }: { run: Run; active: boolean; reduced: boolean; onAdvance: () => void; scenarios: ReactNode }) {
  const beats: Beat[] = useMemo(() => run.beats.map((b) => ({ id: b.id, dur: b.dur })), [run]);
  const focus = useMemo(() => focusOf(run), [run]);
  const tl = useTimeline(beats, { active, reduced, hold: 2.6 });
  const phone = usePhone();
  const { i, p } = tl;
  const last = beats.length - 1;
  const fo = fold(run, i, p);
  const done = i === last;

  const acc = useRef(0);
  useEffect(() => {
    acc.current = 0;
  }, [i]);
  useFrame(active && tl.playing && done, (dt) => {
    acc.current += dt;
    if (acc.current > beats[last].dur + 1.8) {
      acc.current = 0;
      onAdvance();
    }
  });

  const lines: Line[] = [];
  let ms = 0;
  run.beats.forEach((b, j) => {
    if (j <= i)
      b.log?.forEach(([at, text, tone], m) => {
        if (j < i || p >= at) lines.push({ key: `${j}-${m}`, ts: stamp(ms + at * b.dur * 1000), text, tone });
      });
    ms += b.dur * 1000 * (b.id === "review" ? 22 : 1);
  });
  const shown = lines.slice(-6);

  // The selection, its upstream input and its own output.
  const sel = focus[i];
  const [selState, selNote] = fo.nodes[sel];
  const firstSel = focus.indexOf(sel);
  let outJ = -1;
  let inJ = -1;
  run.beats.forEach((b, j) => {
    if (!b.io || j > i) return;
    if (focus[j] === sel && (j < i || p >= 0.9)) outJ = j;
    if (j < firstSel) inJ = j;
  });

  const nShown = Math.ceil(fo.reason * run.reasons.length * 1.01);
  const status = done ? (run.outcomeTone === "warn" ? "With a person" : "Run complete") : tl.playing ? "Test run · running" : "Test run · paused";
  const landTo = fo.land ? EDGE_BY_ID[fo.land.edge].to : undefined;

  return (
    <div className={r.win}>
      <header className={r.title}>
        <Chrome />
        <span className={r.status} data-tone={done ? run.outcomeTone : tl.playing ? "live" : undefined}>
          <i aria-hidden="true" />
          {status}
        </span>
      </header>

      <div className={r.tools}>
        <div className={r.toolL}>
          <span className={r.toolK}>Test with</span>
          {scenarios}
        </div>
        <Transport i={i} n={beats.length} playing={tl.playing} canPlay={tl.canPlay} onToggle={tl.toggle} onReplay={tl.replay} onPrev={tl.prev} onNext={tl.next} beatLabel={run.beats[i].label} />
      </div>

      <p className={r.sr}>
        {run.from} at {run.org} writes by {run.via.toLowerCase()}: “{run.message}” The model classifies it as {run.intent.replace("_", " ")}, confidence {run.confidence.toFixed(2)}, because: {run.reasons.join("; ")}. Route: {run.routeText}. Outcome: {run.outcome}.
      </p>

      <div className={r.stage}>
        <div className={r.board}>
        <span className={r.corner} aria-hidden="true" />
        <Ruler axis="x" at={WIDE.at[sel][0]} />
        <Ruler axis="y" at={WIDE.at[sel][1]} />
        <div className={r.canvas} aria-hidden="true">
          {phone !== true && <Graph k="w" fo={fo} run={run} />}
          {phone !== false && <Graph k="t" fo={fo} run={run} />}
          <ol className={r.nodes}>
            {NODES.map((n) => {
              const [st, note] = fo.nodes[n.id];
              const inE = EDGES.find((e) => e.to === n.id);
              const outs = EDGES.filter((e) => e.from === n.id).map((e) => fo.edges[e.id]);
              const inSt = inE ? fo.edges[inE.id] : undefined;
              return (
                <NodeCard
                  key={n.id}
                  n={n}
                  st={st}
                  note={note}
                  sel={sel === n.id}
                  landing={landTo === n.id}
                  tag={`${run.id}-${sel}`}
                  pin={inSt === "done" ? "lit" : inSt === "off" ? "off" : undefined}
                  pout={outs.some((s) => s === "done" || s === "flow") ? "lit" : outs.length && outs.every((s) => s === "off") ? "off" : undefined}
                />
              );
            })}
          </ol>
          <div className={r.hud}>
            <Minimap sig={`${EDGES.map((e) => fo.edges[e.id]).join(",")}|${NODES.map((n) => fo.nodes[n.id][0]).join(",")}`} />
            <span className={r.zoom}>
              <span>−</span>
              <b>100</b>
              <span>+</span>
            </span>
          </div>
          <p className={r.outcome} data-on={done || undefined} data-tone={run.outcomeTone}>
            <i />
            {run.outcome}
          </p>
        </div>
        </div>
        <Rail run={run} sel={sel} st={selState} note={selNote} step={firstSel + 1} inJ={inJ} outJ={outJ} />
      </div>

      <p className={`${r.outcome} ${r.outM}`} data-on={done || undefined} data-tone={run.outcomeTone} aria-hidden="true">
        <i />
        {done ? run.outcome : run.beats[i].label}
      </p>

      <div className={r.track} role="group" aria-label="Run timeline">
        <span className={r.trackK} aria-hidden="true">
          Run
        </span>
        <ol className={r.beats}>
          {run.beats.map((b, k) => (
            <li key={b.id}>
              <button type="button" className={r.beat} data-at={k === i || undefined} data-tone={b.loop ? "warn" : b.route ? "route" : undefined} onClick={() => tl.go(k)} aria-label={`Step ${k + 1}: ${b.label}`} aria-current={k === i ? "step" : undefined}>
                <span className={r.beatBar}>
                  <i style={{ transform: `scaleX(${k < i ? 1 : k === i ? p : 0})` }} />
                </span>
                <span className={r.beatL}>{b.label}</span>
              </button>
            </li>
          ))}
        </ol>
        <span className={r.clock} aria-hidden="true">
          {clock(Math.min(tl.t, tl.total))} <span>/ {clock(tl.total)}</span>
        </span>
      </div>

      <div className={r.dock}>
        <InputPane run={run} />
        <ReasonPane run={run} on={fo.reason > 0} conf={fo.reason >= 0.3} nShown={nShown} routed={!!fo.route} />
        <LogPane sig={shown.map((l) => l.key).join(",")} lines={shown} />
      </div>
    </div>
  );
}

export function RouteFork() {
  const { ref, active, reduced } = useLive<HTMLDivElement>(1.2);
  const [k, setK] = useState(0);
  // Requests rotate on their own until the visitor takes the controls; then the chosen one loops.
  const [auto, setAuto] = useState(true);
  const refocusRef = useRef(false);
  const run = RUNS[k];
  return (
    <div ref={ref} className={r.root} data-active={active || undefined} role="region" aria-label="Workflow graph: how one automation routes four different requests" onClickCapture={() => setAuto(false)}>
      <Board key={run.id} run={run} active={active} reduced={reduced} onAdvance={() => auto && setK((x) => (x + 1) % RUNS.length)} scenarios={<Scenarios value={run.id} refocusRef={refocusRef} onChange={(id) => setK(RUNS.findIndex((x) => x.id === id))} />} />
      <div className={r.foot}>
        <Synthetic>Illustrative run · synthetic requests and names · not a live system</Synthetic>
      </div>
    </div>
  );
}
