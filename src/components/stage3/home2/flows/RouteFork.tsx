"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useLive, useTimeline, useFrame, ease, span, type Beat } from "../live/hooks";
import { Transport, Scenarios, Synthetic } from "../live/Controls";
import { NODES, EDGES, RUNS, WIDE, TALL, type Run, type NodeId, type NState, type EdgeId, type Layout, type GNode, type Tone } from "./fork";
import r from "./fork.module.css";

/*
 * The model decides the route; a person owns the fork. One workflow drawn as
 * a precise, flat schematic (deliberately unlike the spatial stage of Flows
 * in motion): a request arrives, is enriched and deduped, the model
 * classifies it with its reasoning shown, and the route forks. Pick another
 * request and the same graph routes it differently: to an owner for review,
 * to a drafted answer, through a retried timeout, or, when retries run out,
 * to a named person with the context attached.
 *
 * Pure render from the timeline's (i, p); the still state is the finished run.
 */

const STATE_LABEL: Record<NState, string> = { idle: "Idle", running: "Running", waiting: "With a person", failed: "Failed", retrying: "Retrying", done: "Done", skipped: "Skipped" };

type Fold = { nodes: Record<NodeId, [NState, string]>; edges: Record<EdgeId, "idle" | "flow" | "done" | "off">; packet?: { edge: EdgeId; u: number }; loop?: { node: NodeId; u: number }; route?: "high" | "routine"; reason: number; looped: Set<NodeId> };

function fold(run: Run, i: number, p: number): Fold {
  const nodes = Object.fromEntries(NODES.map((n) => [n.id, ["idle", n.meta]])) as Record<NodeId, [NState, string]>;
  const edges = Object.fromEntries(EDGES.map((e) => [e.id, "idle"])) as Fold["edges"];
  const out: Fold = { nodes, edges, reason: 0, looped: new Set() };
  run.beats.forEach((b, j) => {
    if (j > i) return;
    const cur = j === i;
    const arrived = !b.edge || !cur || p >= 0.42;
    if (b.edge) {
      if (cur && p < 0.42) {
        edges[b.edge] = "flow";
        out.packet = { edge: b.edge, u: ease(span(p, 0, 0.42)) };
      } else edges[b.edge] = "done";
    }
    if (b.loop) {
      out.looped.add(b.loop);
      if (cur && p < 0.9) out.loop = { node: b.loop, u: (span(p, 0.05, 0.9) * 2) % 1 };
    }
    if (b.route && (!cur || p > 0.05)) out.route = b.route;
    if (b.reason) out.reason = cur ? span(p, 0.3, 0.92) : 1;
    if (arrived && b.run) Object.assign(nodes, b.run);
    if ((!cur || p >= 0.96) && b.end) Object.assign(nodes, b.end);
  });
  if (out.route) for (const e of EDGES) if ((e.branch === "high" || e.branch === "routine") && e.branch !== out.route) edges[e.id] = "off";
  return out;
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
function pathOf(pts: [number, number][], rad = 14) {
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let k = 1; k < pts.length - 1; k++) {
    const [px, py] = pts[k - 1];
    const [x, y] = pts[k];
    const [nx, ny] = pts[k + 1];
    const a = Math.min(rad, Math.hypot(x - px, y - py) / 2, Math.hypot(nx - x, ny - y) / 2);
    const ux = Math.sign(x - px), uy = Math.sign(y - py), vx = Math.sign(nx - x), vy = Math.sign(ny - y);
    d += ` L ${x - ux * a} ${y - uy * a} Q ${x} ${y} ${x + vx * a} ${y + vy * a}`;
  }
  const l = pts[pts.length - 1];
  return `${d} L ${l[0]} ${l[1]}`;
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

function Graph({ L, fo, tall }: { L: Layout; fo: Fold; tall?: boolean }) {
  const packetAt = fo.packet ? along(L.route[fo.packet.edge], fo.packet.u) : null;
  const loopPts = fo.loop ? L.loops[fo.loop.node]?.c : undefined;
  const loopAt = fo.loop && loopPts ? bez(loopPts, fo.loop.u) : null;
  const trail = fo.packet ? [0.07, 0.14].map((d) => along(L.route[fo.packet!.edge], fo.packet!.u - d)) : [];
  return (
    <svg className={r.svg} data-tall={tall || undefined} viewBox={`0 0 ${L.w} ${L.h}`} aria-hidden="true">
      <defs>
        <radialGradient id={`rf-glow-${tall ? "t" : "w"}`}>
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.35" stopColor="#8fa8ff" />
          <stop offset="1" stopColor="#2f5bff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {EDGES.map((e) => (
        <g key={e.id} className={r.edge} data-state={fo.edges[e.id]} data-branch={e.branch}>
          <path d={pathOf(L.route[e.id])} className={r.wire} />
          <path d={pathOf(L.route[e.id])} className={r.lit} pathLength={100} />
        </g>
      ))}
      {Object.entries(L.loops).map(([id, { c, at }]) => (
        <g key={id} className={r.loop} data-on={fo.looped.has(id as NodeId) || undefined} data-live={fo.loop?.node === id || undefined}>
          <path d={`M ${c[0][0]} ${c[0][1]} C ${c[1][0]} ${c[1][1]}, ${c[2][0]} ${c[2][1]}, ${c[3][0]} ${c[3][1]}`} />
          <text x={at[0]} y={at[1]} textAnchor={tall ? "end" : "middle"}>
            retry
          </text>
        </g>
      ))}
      <g className={r.switch} data-route={fo.route} transform={`translate(${L.fork[0]} ${L.fork[1]})`}>
        <circle r={tall ? 9 : 11} />
        <g style={{ transform: `rotate(${fo.route ? (fo.route === "high" ? (tall ? 180 : -90) : tall ? 0 : 90) : tall ? 90 : 0}deg)` }}>
          <line x1="0" y1="0" x2={tall ? 7 : 9} y2="0" />
        </g>
      </g>
      {L.forkLabels.map(([x, y, t, b]) => (
        <text key={t} x={x} y={y} className={r.forkLabel} data-on={fo.route === b || undefined} data-off={(fo.route && fo.route !== b) || undefined} textAnchor={tall ? "middle" : "start"}>
          {t}
        </text>
      ))}
      {trail.map(([x, y], k) => (
        <circle key={k} cx={x} cy={y} r={tall ? 3 - k : 3.5 - k} className={r.trail} style={{ opacity: 0.55 - k * 0.2 }} />
      ))}
      {packetAt && <circle cx={packetAt[0]} cy={packetAt[1]} r={tall ? 9 : 11} fill={`url(#rf-glow-${tall ? "t" : "w"})`} />}
      {loopAt && <circle cx={loopAt[0]} cy={loopAt[1]} r={tall ? 7 : 9} fill={`url(#rf-glow-${tall ? "t" : "w"})`} className={r.loopDot} />}
    </svg>
  );
}

function stamp(ms: number) {
  const d = new Date(Date.UTC(2026, 0, 1, 9, 41, 7, 402) + ms);
  const z = (v: number, w = 2) => String(v).padStart(w, "0");
  return `${z(d.getUTCHours())}:${z(d.getUTCMinutes())}:${z(d.getUTCSeconds())}.${z(d.getUTCMilliseconds(), 3)}`;
}

function Board({ run, active, reduced, onAdvance }: { run: Run; active: boolean; reduced: boolean; onAdvance: () => void }) {
  const beats: Beat[] = useMemo(() => run.beats.map((b) => ({ id: b.id, dur: b.dur })), [run]);
  const tl = useTimeline(beats, { active, reduced, hold: 2.6 });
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

  const lines: { key: string; ts: string; text: string; tone?: Tone }[] = [];
  let ms = 0;
  run.beats.forEach((b, j) => {
    if (j <= i)
      b.log?.forEach(([at, text, tone], m) => {
        if (j < i || p >= at) lines.push({ key: `${j}-${m}`, ts: stamp(ms + at * b.dur * 1000), text, tone });
      });
    ms += b.dur * 1000 * (b.id === "review" ? 22 : 1);
  });
  const shown = lines.slice(-6);

  let io: { key: string; node: string; rows: [string, string][] } | undefined;
  run.beats.forEach((b, j) => {
    if (b.io && (j < i || (j === i && p >= 0.9))) io = { key: `${run.id}-${j}`, ...b.io };
  });

  const reasonOn = fo.reason > 0;
  const nShown = Math.ceil(fo.reason * run.reasons.length * 1.01);

  return (
    <div className={r.board}>
      <div className={r.bar}>
        <Transport label="Workflow" i={i} n={beats.length} playing={tl.playing} canPlay={tl.canPlay} onToggle={tl.toggle} onReplay={tl.replay} onPrev={tl.prev} onNext={tl.next} beatLabel={run.beats[i].label} />
      </div>

      <p className={r.sr}>
        {run.from} at {run.org} writes by {run.via.toLowerCase()}: “{run.message}” The model classifies it as {run.intent.replace("_", " ")}, confidence {run.confidence.toFixed(2)}, because: {run.reasons.join("; ")}. Route: {run.routeText}. Outcome: {run.outcome}.
      </p>

      <div className={r.canvas} aria-hidden="true">
        <div className={r.head}>
          <span className={r.headK}>Workflow · inbound requests</span>
          <span className={r.headV}>v14 · 3 tools · 1 model · 2 people</span>
        </div>
        <Graph L={WIDE} fo={fo} />
        <Graph L={TALL} fo={fo} tall />
        <ol className={r.nodes}>
          {NODES.map((n) => {
            const [st, note] = fo.nodes[n.id];
            const w = WIDE.at[n.id];
            const t = TALL.at[n.id];
            return (
              <li
                key={n.id}
                className={r.node}
                data-state={st}
                data-kind={n.glyph}
                style={{ "--x": `${(w[0] / WIDE.w) * 100}%`, "--y": `${(w[1] / WIDE.h) * 100}%`, "--tx": `${(t[0] / TALL.w) * 100}%`, "--ty": `${(t[1] / TALL.h) * 100}%` } as CSSProperties}
              >
                <span className={r.nTop}>
                  <span className={r.nKind}>
                    <Glyph g={n.glyph} />
                    {n.kind}
                  </span>
                  <span className={r.nState}>{STATE_LABEL[st]}</span>
                </span>
                <b className={r.nTitle}>{n.title}</b>
                <span className={r.nNote}>{note}</span>
                <span className={r.nBar} />
              </li>
            );
          })}
        </ol>
        {io && !done && (
          <div className={r.insp} key={io.key}>
            <p className={r.inspHead}>
              <span>Output</span>
              <code>{io.node}</code>
            </p>
            <code className={r.json}>
              {"{"}
              {io.rows.map(([k, v], n) => (
                <span key={k} style={{ "--n": n } as CSSProperties}>
                  {"  "}
                  <b>&quot;{k}&quot;</b>: {v}
                  {n < io!.rows.length - 1 ? "," : ""}
                </span>
              ))}
              {"}"}
            </code>
          </div>
        )}
        <p className={r.outcome} data-on={done || undefined} data-tone={run.outcomeTone}>
          <i />
          {run.outcome}
        </p>
      </div>
      <p className={`${r.outcome} ${r.outM}`} data-on={done || undefined} data-tone={run.outcomeTone} aria-hidden="true">
        <i />
        {done ? run.outcome : run.beats[i].label}
      </p>

      <div className={r.panels}>
        <section className={r.panel} aria-hidden="true">
          <p className={r.pHead}>
            <span>Incoming request</span>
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

        <section className={r.panel} data-on={reasonOn || undefined} aria-hidden="true">
          <p className={r.pHead}>
            <span>The model&apos;s reasoning</span>
            <span className={r.mono}>classify_intent</span>
          </p>
          {reasonOn ? (
            <>
              <div className={r.intent}>
                <code>{run.intent}</code>
                <span className={r.conf}>
                  <i style={{ "--c": fo.reason >= 0.3 ? run.confidence : 0 } as CSSProperties} />
                </span>
                <span className={r.mono}>{fo.reason >= 0.3 ? run.confidence.toFixed(2) : "…"}</span>
              </div>
              <ul className={r.reasons}>
                {run.reasons.map((x, k) => (
                  <li key={x} data-in={k < nShown || undefined}>
                    {x}
                  </li>
                ))}
              </ul>
              <p className={r.route} data-in={fo.route ? true : undefined}>
                {fo.route ? run.routeText : "Choosing a route…"}
              </p>
            </>
          ) : (
            <p className={r.wait}>Waits for the enriched request. The output is checked against a schema before anything acts on it.</p>
          )}
        </section>

        <section className={r.panel} aria-hidden="true">
          <p className={r.pHead}>
            <span>Run log</span>
            <span className={r.mono}>every step kept</span>
          </p>
          <ol className={r.log}>
            {shown.map((l) => (
              <li key={l.key} data-tone={l.tone}>
                <span className={r.ts}>{l.ts}</span>
                <span className={r.lt}>{l.text}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}

export function RouteFork() {
  const { ref, active, reduced } = useLive<HTMLDivElement>(1.2);
  const [k, setK] = useState(0);
  // Requests rotate on their own until the visitor takes the controls; then the chosen one loops.
  const [auto, setAuto] = useState(true);
  const run = RUNS[k];
  return (
    <div ref={ref} className={r.root} data-active={active || undefined} role="region" aria-label="Workflow graph: how one automation routes four different requests" onClickCapture={() => setAuto(false)}>
      <div className={r.top}>
        <Scenarios label="Incoming request" value={run.id} options={RUNS.map((x) => ({ id: x.id, label: x.chip }))} onChange={(id) => setK(RUNS.findIndex((x) => x.id === id))} />
      </div>
      <Board key={run.id} run={run} active={active} reduced={reduced} onAdvance={() => auto && setK((x) => (x + 1) % RUNS.length)} />
      <div className={r.foot}>
        <Synthetic>Illustrative run · synthetic requests and names · not a live system</Synthetic>
      </div>
    </div>
  );
}
