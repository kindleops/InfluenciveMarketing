"use client";

/* MIT licence · Copyright (c) 2026 Ascervon
   T3 · Easing and spring editor. The curve and the interface it moves are
   the result; parameters sit beside them. Settings live in the URL. */

import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent } from "react";
import { usePrefersReducedMotion } from "@/labs/lib/ascervon-motion";
import { fitBezier, maxError, sampleBezier, simplify, simulateSpring, toBezierCss, toLinearCss, type Bezier, type Pt } from "@/labs/tools/easing-editor/easing";
import { cssSnippet, dtcgSnippet, waapiSnippet, type Reduced } from "@/labs/tools/easing-editor/snippets";
import { MOTION_COMPONENTS, easeLink } from "@/labs/tools/easing-editor/handoff";
import { useUrlState } from "../../_site/url-state";
import { ExportPanel, Status, useBenchTop, useNote, writeClipboard } from "../../_site/tool-bench/bench-client";
import b from "../../_site/tool-bench/bench.module.css";
import { NumText, Slider } from "../../_site/tool-bench/fields";
import s from "./tool.module.css";

const DEFAULTS = {
  mode: "bezier",
  x1: 0.16,
  y1: 1,
  x2: 0.3,
  y2: 1,
  dur: 420,
  k: 170,
  c: 22,
  m: 1,
  v: 0,
  out: "cubic",
  tol: 0.002,
  rm: "fade",
  rmd: 150,
  tab: "css",
  name: "out",
};
type State = typeof DEFAULTS;

const clamp = (v: number, a: number, z: number) => Math.min(z, Math.max(a, v));
const r3 = (v: number) => Math.round(v * 1000) / 1000;
const slug = (t: string) =>
  t
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24) || "custom";

const accept = (n: State): State => ({
  ...n,
  mode: n.mode === "spring" ? "spring" : "bezier",
  x1: r3(clamp(n.x1, 0, 1)),
  x2: r3(clamp(n.x2, 0, 1)),
  y1: r3(clamp(n.y1, -1, 2)),
  y2: r3(clamp(n.y2, -1, 2)),
  dur: Math.round(clamp(n.dur, 40, 3000)),
  k: clamp(n.k, 10, 1000),
  c: clamp(n.c, 1, 100),
  m: clamp(n.m, 0.1, 10),
  v: clamp(n.v, -20, 20),
  out: n.out === "linear" ? "linear" : "cubic",
  tol: clamp(n.tol, 0.0005, 0.05),
  rm: n.rm === "none" ? "none" : "fade",
  rmd: Math.round(clamp(n.rmd, 50, 400)),
  tab: ["css", "waapi", "dtcg"].includes(n.tab) ? n.tab : "css",
  name: slug(n.name),
});

type Preset = { id: string; label: string; group: string } & ({ kind: "bezier"; b: Bezier; dur: number } | { kind: "spring"; k: number; c: number; m: number; v: number });

const PRESETS: Preset[] = [
  { id: "out", label: "Out", group: "Ascervon motion scale", kind: "bezier", b: [0.16, 1, 0.3, 1], dur: 420 },
  { id: "move", label: "Move", group: "Ascervon motion scale", kind: "bezier", b: [0.65, 0, 0.35, 1], dur: 420 },
  { id: "travel", label: "Travel", group: "Ascervon motion scale", kind: "bezier", b: [0.2, 1, 0.2, 1], dur: 620 },
  { id: "in", label: "In", group: "Ascervon motion scale", kind: "bezier", b: [0.7, 0, 0.84, 0], dur: 240 },
  { id: "ease", label: "ease", group: "CSS keywords", kind: "bezier", b: [0.25, 0.1, 0.25, 1], dur: 300 },
  { id: "ease-in-out", label: "ease-in-out", group: "CSS keywords", kind: "bezier", b: [0.42, 0, 0.58, 1], dur: 300 },
  { id: "gentle", label: "Gentle", group: "Springs", kind: "spring", k: 120, c: 20, m: 1, v: 0 },
  { id: "responsive", label: "Responsive", group: "Springs", kind: "spring", k: 380, c: 36, m: 1, v: 0 },
  { id: "bouncy", label: "Bouncy", group: "Springs", kind: "spring", k: 240, c: 12, m: 1, v: 0 },
  { id: "heavy", label: "Heavy", group: "Springs", kind: "spring", k: 180, c: 34, m: 2.5, v: 0 },
];

type Curve = {
  points: Pt[];
  kept: Pt[];
  easing: string;
  durationMs: number;
  linear: boolean;
  err: number;
  fallback?: { css: string; maxErr: number };
  spring?: { ratio: number; settled: boolean; peak: number };
};

function useCurve(st: State): Curve {
  return useMemo(() => {
    if (st.mode === "spring") {
      const sp = simulateSpring({ stiffness: st.k, damping: st.c, mass: st.m, velocity: st.v });
      const kept = simplify(sp.points, st.tol);
      const fit = fitBezier(sp.points);
      return {
        points: sp.points,
        kept,
        easing: toLinearCss(kept),
        durationMs: sp.durationMs,
        linear: true,
        err: maxError(sp.points, kept),
        fallback: { css: toBezierCss(fit.b), maxErr: fit.maxErr },
        spring: { ratio: sp.dampingRatio, settled: sp.settled, peak: sp.peak },
      };
    }
    const bz: Bezier = [st.x1, st.y1, st.x2, st.y2];
    const points = sampleBezier(bz, 400);
    const kept = simplify(points, st.tol);
    const linear = st.out === "linear";
    return {
      points,
      kept,
      easing: linear ? toLinearCss(kept) : toBezierCss(bz),
      durationMs: st.dur,
      linear,
      err: linear ? maxError(points, kept) : 0,
      fallback: linear ? { css: toBezierCss(bz), maxErr: 0 } : undefined,
    };
  }, [st.mode, st.k, st.c, st.m, st.v, st.tol, st.x1, st.y1, st.x2, st.y2, st.out, st.dur]);
}

export function Tool() {
  const [st, set, reset] = useUrlState(DEFAULTS, accept);
  const curve = useCurve(st);
  const reduced = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  useBenchTop(rootRef);
  const modeId = useId();
  const [frozen, setFrozen] = useState<[number, number] | null>(null);

  const range = useMemo<[number, number]>(() => {
    if (frozen) return frozen;
    let lo = 0;
    let hi = 1;
    for (const [, y] of curve.points) {
      lo = Math.min(lo, y);
      hi = Math.max(hi, y);
    }
    if (st.mode === "bezier") {
      lo = Math.min(lo, st.y1, st.y2);
      hi = Math.max(hi, st.y1, st.y2);
    }
    return [lo - 0.12, hi + 0.12];
  }, [frozen, curve.points, st.mode, st.y1, st.y2]);

  const setMany = useCallback(
    (patch: Partial<State>) => {
      for (const [k, v] of Object.entries(patch)) set(k as keyof State, v as never);
    },
    [set],
  );

  const applyPreset = (p: Preset) => {
    if (p.kind === "bezier") setMany({ mode: "bezier", x1: p.b[0], y1: p.b[1], x2: p.b[2], y2: p.b[3], dur: p.dur, name: p.id });
    else setMany({ mode: "spring", k: p.k, c: p.c, m: p.m, v: p.v, name: `spring-${p.id}` });
  };
  const activePreset = PRESETS.find((p) =>
    p.kind === "bezier"
      ? st.mode === "bezier" && p.b[0] === st.x1 && p.b[1] === st.y1 && p.b[2] === st.x2 && p.b[3] === st.y2
      : st.mode === "spring" && p.k === st.k && p.c === st.c && p.m === st.m && p.v === st.v,
  );

  const source = useMemo(() => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(st)) if (v !== DEFAULTS[k as keyof State]) q.set(k, String(v));
    const qs = q.toString();
    return `ascervon.com/labs/tools/easing-editor${qs ? `?${qs}` : ""}`;
  }, [st]);

  const tabs = useMemo(() => {
    const input = {
      name: st.name,
      easing: curve.easing,
      fallback: curve.linear ? curve.fallback : undefined,
      bezier: st.mode === "bezier" ? ([st.x1, st.y1, st.x2, st.y2] as Bezier) : undefined,
      durationMs: curve.durationMs,
      reduced: st.rm as Reduced,
      reducedMs: st.rmd,
      source,
      spring: st.mode === "spring" ? { stiffness: st.k, damping: st.c, mass: st.m, velocity: st.v } : undefined,
    };
    return [
      { id: "css", label: "CSS", filename: `ease-${st.name}.css`, mime: "text/css;charset=utf-8", content: cssSnippet(input), note: "with its reduced-motion alternative" },
      { id: "waapi", label: "Web Animations", filename: `ease-${st.name}.js`, mime: "text/javascript;charset=utf-8", content: waapiSnippet(input), note: "element.animate(), reduced motion included" },
      { id: "dtcg", label: "DTCG token", filename: `ease-${st.name}.tokens.json`, mime: "application/json;charset=utf-8", content: dtcgSnippet(input), note: "cubicBezier and duration tokens, 2025.10" },
    ];
  }, [st, curve, source]);

  const modes = [
    { id: "bezier", label: "Cubic Bézier" },
    { id: "spring", label: "Spring" },
  ];
  const onModeKeys = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    const next = st.mode === "bezier" ? "spring" : "bezier";
    set("mode", next);
    e.currentTarget.querySelector<HTMLElement>(`[data-mode="${next}"]`)?.focus();
  };

  return (
    <div className={s.tool} ref={rootRef}>
      <section className={s.graphCol} aria-label="Curve">
        <div className={s.graphCard}>
          <div role="radiogroup" aria-labelledby={`${modeId}-l`} className={s.modes} onKeyDown={onModeKeys}>
            <span id={`${modeId}-l`} className={b.sr}>
              Curve type
            </span>
            {modes.map((m) => (
              <button
                key={m.id}
                type="button"
                role="radio"
                data-mode={m.id}
                aria-checked={st.mode === m.id}
                tabIndex={st.mode === m.id ? 0 : -1}
                className={s.mode}
                onClick={() => set("mode", m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
          <Graph
            mode={st.mode as "bezier" | "spring"}
            bz={[st.x1, st.y1, st.x2, st.y2]}
            curve={curve}
            range={range}
            onHandle={(i, x, y) => (i === 1 ? setMany({ x1: x, y1: y }) : setMany({ x2: x, y2: y }))}
            onDrag={(on) => setFrozen(on ? range : null)}
          />
          <Strobe curve={curve} range={range} />
          <Readout curve={curve} />
        </div>
      </section>

      <div className={s.mainCol}>
        <Stage curve={curve} reducedPref={reduced} rm={st.rm as Reduced} rmd={st.rmd} />

        <form className={s.controls} aria-label="Curve settings" onSubmit={(e) => e.preventDefault()}>
          {st.mode === "bezier" ? (
            <fieldset className={s.group}>
              <legend className={s.legend}>Control points</legend>
              <div className={s.handles}>
                {(
                  [
                    ["x1", "Handle 1, x (time)", 0, 1],
                    ["y1", "Handle 1, y (progress)", -1, 2],
                    ["x2", "Handle 2, x (time)", 0, 1],
                    ["y2", "Handle 2, y (progress)", -1, 2],
                  ] as const
                ).map(([key, label, min, max]) => (
                  <label key={key} className={s.field}>
                    <span>{label}</span>
                    <NumText value={st[key]} min={min} max={max} step={0.01} digits={3} onCommit={(v) => set(key, v)} className={s.numBig} />
                  </label>
                ))}
              </div>
              <p className={s.hint}>Drag the handles on the graph, or focus one and use the arrow keys (Shift for steps of 0.1). x stays between 0 and 1; y may overshoot.</p>
              <Slider label="Duration" value={st.dur} min={40} max={2000} step={10} digits={0} unit="ms" onChange={(v) => set("dur", v)} />
              <div className={s.field}>
                <span id={`${modeId}-out`}>Output</span>
                <div className={s.seg} role="radiogroup" aria-labelledby={`${modeId}-out`}>
                  {[
                    ["cubic", "cubic-bezier()"],
                    ["linear", "linear()"],
                  ].map(([id, label]) => (
                    <label key={id} className={s.segOpt}>
                      <input type="radio" name="out" checked={st.out === id} onChange={() => set("out", id)} />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </fieldset>
          ) : (
            <fieldset className={s.group}>
              <legend className={s.legend}>Spring</legend>
              <Slider label="Stiffness, k" value={st.k} min={10} max={1000} step={1} digits={0} onChange={(v) => set("k", v)} />
              <Slider label="Damping, c" value={st.c} min={1} max={100} step={0.5} digits={1} onChange={(v) => set("c", v)} />
              <Slider label="Mass, m" value={st.m} min={0.1} max={10} step={0.1} digits={1} onChange={(v) => set("m", v)} />
              <Slider label="Initial velocity" hint="progress per second" value={st.v} min={-20} max={20} step={0.5} digits={1} onChange={(v) => set("v", v)} />
              <p className={s.hint}>
                Duration is set by the physics: the time until the spring stays within 0.001 of rest ({curve.durationMs} ms
                {curve.spring && !curve.spring.settled ? ", cut at 10 s: raise damping" : ""}).
              </p>
            </fieldset>
          )}

          {curve.linear ? (
            <fieldset className={s.group}>
              <legend className={s.legend}>linear() output</legend>
              <Slider label="Tolerance" hint="largest allowed gap from the true curve" value={st.tol} min={0.0005} max={0.02} step={0.0005} digits={4} onChange={(v) => set("tol", v)} />
              <p className={s.hint} aria-live="polite">
                {curve.kept.length} points, {curve.easing.length} characters, largest gap {curve.err.toFixed(4)}. Fallback for older browsers: <code>{curve.fallback?.css}</code>
                {curve.fallback && curve.fallback.maxErr > 0 ? ` (closest fit, max error ${curve.fallback.maxErr.toFixed(3)})` : ""}.
              </p>
            </fieldset>
          ) : null}

          <fieldset className={s.group}>
            <legend className={s.legend}>Reduced-motion alternative</legend>
            <div className={s.seg} role="radiogroup" aria-label="Under prefers-reduced-motion">
              {[
                ["fade", "Opacity fade, no movement"],
                ["none", "No animation"],
              ].map(([id, label]) => (
                <label key={id} className={s.segOpt}>
                  <input type="radio" name="rm" checked={st.rm === id} onChange={() => set("rm", id)} />
                  <span>{label}</span>
                </label>
              ))}
            </div>
            {st.rm === "fade" ? <Slider label="Fade length" value={st.rmd} min={50} max={400} step={10} digits={0} unit="ms" onChange={(v) => set("rmd", v)} /> : null}
          </fieldset>

          <fieldset className={`${s.group} ${s.groupWide}`}>
            <legend className={s.legend}>Presets</legend>
            {["Ascervon motion scale", "CSS keywords", "Springs"].map((g) => (
              <div key={g} className={s.presetGroup}>
                <span className={s.presetLabel}>{g}</span>
                <div className={s.presets}>
                  {PRESETS.filter((p) => p.group === g).map((p) => (
                    <button key={p.id} type="button" className={s.preset} aria-pressed={activePreset?.id === p.id} onClick={() => applyPreset(p)}>
                      <PresetGlyph p={p} />
                      <span>{p.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <div className={s.nameRow}>
              <label className={s.field}>
                <span>Token name</span>
                <input className={s.text} type="text" value={st.name} maxLength={24} onChange={(e) => set("name", e.target.value)} spellCheck={false} autoComplete="off" />
              </label>
              <button type="button" className={b.btnQuiet} onClick={() => { reset(); setFrozen(null); }}>
                Reset
              </button>
            </div>
          </fieldset>
        </form>

        <section className={s.exports} aria-label="Export">
          <ExportPanel label="Output format" tabs={tabs} value={st.tab} onChange={(v) => set("tab", v)} />
        </section>

        <UseIt easing={curve.easing} fallback={curve.fallback?.css} />
      </div>
    </div>
  );
}

/* ---------------- Hand-off to the motion components ---------------- */

function UseIt({ easing, fallback }: { easing: string; fallback?: string }) {
  const link = easeLink(easing, fallback);
  return (
    <section className={s.useIt} aria-labelledby="use-it-title">
      <h2 id="use-it-title" className={s.useTitle}>
        Use it in a component
      </h2>
      <div className={s.useBody}>
        <a className={b.btn} href={link.href}>
          Use in the width-axis headline
        </a>
        <p className={s.hint}>
          Opens the kinetic headline with <code>{link.sent.length > 64 ? `${link.sent.slice(0, 60)}…` : link.sent}</code> as its easing
          {link.shortened ? `. This linear() is ${easing.length} characters, longer than a link carries, so the link sends its closest cubic-bezier()` : ""}.
        </p>
        <p className={s.hint}>
          The CSS value works anywhere CSS takes a timing function. Labs motion components move on the Out curve, this editor&apos;s default; to swap in yours, replace{" "}
          <code>cubic-bezier(0.16, 1, 0.3, 1)</code> in the component&apos;s CSS module:{" "}
          {MOTION_COMPONENTS.map((m, i) => (
            <span key={m.href}>
              <a href={m.href}>{m.title}</a> ({m.where}){i < MOTION_COMPONENTS.length - 1 ? ", " : "."}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}

/* ---------------- Preset glyph ---------------- */

function PresetGlyph({ p }: { p: Preset }) {
  const pts =
    p.kind === "bezier" ? sampleBezier(p.b, 24) : simulateSpring({ stiffness: p.k, damping: p.c, mass: p.m, velocity: p.v }).points.filter((_, i) => i % 20 === 0);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${(x * 40 + 4).toFixed(1)} ${(30 - y * 22).toFixed(1)}`).join(" ");
  return (
    <svg width="48" height="36" viewBox="0 0 48 36" aria-hidden="true" className={s.glyph}>
      <path d="M4 30H44M4 8H44" className={s.glyphGrid} />
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------------- Chronophotograph strip ---------------- */

/** Where the moving thing is at thirteen equal steps of time: bunched marks are slow, spread marks fast. It is also the still state under reduced motion. */
function Strobe({ curve, range }: { curve: Curve; range: [number, number] }) {
  const [lo, hi] = range;
  const at = (y: number) => `${(((y - lo) / (hi - lo)) * 100).toFixed(3)}%`;
  const marks = Array.from({ length: 13 }, (_, i) => interp(curve.points, i / 12));
  return (
    <div className={s.strobe} aria-hidden="true">
      <span className={s.strobeRail} style={{ left: at(0), right: `calc(100% - ${at(1)})` }} />
      <span className={s.strobeEnd} style={{ left: at(0) }} />
      <span className={s.strobeEnd} style={{ left: at(1) }} />
      {marks.map((y, i) => (
        <span key={i} className={s.strobeMark} style={{ left: at(y), opacity: 0.28 + (0.72 * i) / 12 }} />
      ))}
      <span className={s.puck} data-puck="" style={{ left: at(1) }} />
    </div>
  );
}

function Readout({ curve }: { curve: Curve }) {
  const [note, show] = useNote();
  return (
    <div className={s.readout}>
      <code className={s.readCode}>{curve.linear ? `linear() · ${curve.kept.length} points` : curve.easing}</code>
      <span className={s.readMeta}>
        {curve.durationMs} ms
        {curve.spring ? ` · damping ratio ${curve.spring.ratio.toFixed(2)}${curve.spring.peak > 1.001 ? ` · overshoot ${(curve.spring.peak - 1).toFixed(3)}` : " · no overshoot"}` : ""}
      </span>
      <button
        type="button"
        className={s.copyBtn}
        onClick={async () => {
          const ok = await writeClipboard(curve.easing);
          show(ok ? "Copied the easing value" : `Clipboard unavailable here. The value is in the CSS tab below.`, ok ? "done" : "info");
        }}
      >
        Copy value
      </button>
      <Status note={note} className={s.readStatus} />
    </div>
  );
}

/* ---------------- Graph ---------------- */

const W = 400;
const PAD = 34;
const PW = W - PAD * 2;

function Graph({
  mode,
  bz,
  curve,
  range,
  onHandle,
  onDrag,
}: {
  mode: "bezier" | "spring";
  bz: Bezier;
  curve: Curve;
  range: [number, number];
  onHandle: (i: 1 | 2, x: number, y: number) => void;
  onDrag: (on: boolean) => void;
}) {
  const [lo, hi] = range;
  const H = PAD * 2 + PW * (hi - lo);
  const X = (x: number) => PAD + x * PW;
  const Y = (y: number) => PAD + (hi - y) * PW;
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef<1 | 2 | null>(null);
  const latest = useRef(bz);
  useEffect(() => {
    latest.current = bz;
  });
  const descId = useId();

  const path = curve.points.map(([x, y], i) => `${i ? "L" : "M"}${X(x).toFixed(2)} ${Y(y).toFixed(2)}`).join(" ");
  // Speed (the slope of progress over time), drawn as a low band along the bottom of the plot.
  const speed = (() => {
    const pts = curve.points;
    const vs: number[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const dx = pts[i + 1][0] - pts[i][0];
      vs.push(dx > 0 ? Math.abs((pts[i + 1][1] - pts[i][1]) / dx) : 0);
    }
    const max = Math.max(1e-6, ...vs);
    const band = PW * 0.2;
    const base = PAD + (hi - lo) * PW;
    const line = vs.map((v, i) => `L${X(pts[i][0]).toFixed(2)} ${(base - (v / max) * band).toFixed(2)}`).join(" ");
    return `M${X(0)} ${base.toFixed(2)} ${line} L${X(1)} ${base.toFixed(2)} Z`;
  })();
  const toUnit = (e: RPointerEvent) => {
    const svg = svgRef.current!;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    return { x: r3(clamp((p.x - PAD) / PW, 0, 1)), y: r3(clamp(hi - (p.y - PAD) / PW, Math.max(-1, lo), Math.min(2, hi))) };
  };
  const down = (i: 1 | 2) => (e: RPointerEvent<SVGElement>) => {
    e.preventDefault();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    dragging.current = i;
    onDrag(true);
    (e.currentTarget.parentNode?.querySelector(`[data-handle="${i}"]`) as SVGElement | null)?.focus();
  };
  const move = (e: RPointerEvent<SVGElement>) => {
    if (!dragging.current) return;
    const { x, y } = toUnit(e);
    onHandle(dragging.current, x, y);
  };
  const up = () => {
    if (!dragging.current) return;
    dragging.current = null;
    onDrag(false);
  };
  const keys = (i: 1 | 2) => (e: KeyboardEvent<SVGElement>) => {
    const step = e.shiftKey ? 0.1 : 0.01;
    const cur = latest.current;
    let [x, y] = i === 1 ? [cur[0], cur[1]] : [cur[2], cur[3]];
    if (e.key === "ArrowLeft") x -= step;
    else if (e.key === "ArrowRight") x += step;
    else if (e.key === "ArrowUp") y += step;
    else if (e.key === "ArrowDown") y -= step;
    else return;
    e.preventDefault();
    x = r3(clamp(x, 0, 1));
    y = r3(clamp(y, -1, 2));
    latest.current = (i === 1 ? [x, y, cur[2], cur[3]] : [cur[0], cur[1], x, y]) as Bezier;
    onHandle(i, x, y);
  };

  const grid: number[] = [];
  for (let g = Math.ceil(lo * 4) / 4; g <= hi; g += 0.25) grid.push(+g.toFixed(2));

  return (
    <div className={s.graphWrap}>
      <svg ref={svgRef} viewBox={`0 0 ${W} ${(H + 10).toFixed(1)}`} data-hi={hi} data-lo={lo} className={s.graph} role="group" aria-label={mode === "bezier" ? "Cubic Bézier curve with two handles" : "Spring curve"} aria-describedby={descId}>
        <desc id={descId}>
          Horizontal axis: time from 0 to 1. Vertical axis: progress, from {lo.toFixed(2)} to {hi.toFixed(2)}.
        </desc>
        {grid.map((g) => (
          <line key={g} x1={X(0)} x2={X(1)} y1={Y(g)} y2={Y(g)} className={g === 0 || g === 1 ? s.gridMain : s.gridLine} />
        ))}
        {[0, 0.25, 0.5, 0.75, 1].map((g) => (
          <line key={`v${g}`} x1={X(g)} x2={X(g)} y1={Y(hi)} y2={Y(lo)} className={g === 0 || g === 1 ? s.gridMain : s.gridLine} />
        ))}
        <line x1={X(0)} y1={Y(0)} x2={X(1)} y2={Y(1)} className={s.diag} />
        <text x={PAD - 8} y={Y(0) + 4} className={s.axis} textAnchor="end">
          0
        </text>
        <text x={PAD - 8} y={Y(1) + 4} className={s.axis} textAnchor="end">
          1
        </text>
        {[0, 0.25, 0.5, 0.75, 1].map((g) => (
          <g key={`t${g}`}>
            <line x1={X(g)} x2={X(g)} y1={Y(lo)} y2={Y(lo) + 5} className={s.gridMain} />
            <text x={X(g)} y={Y(lo) + 18} className={s.axis} textAnchor={g === 0 ? "start" : g === 1 ? "end" : "middle"}>
              {Math.round(curve.durationMs * g)}
              {g === 1 ? " ms" : ""}
            </text>
          </g>
        ))}
        <text x={X(0)} y={Y(hi) - 12} className={s.axis}>
          progress
        </text>
        <path d={speed} className={s.speed} />
        <text x={X(1) - 4} y={Y(lo) - 6} className={s.axisSpeed} textAnchor="end">
          speed
        </text>
        <path d={path} className={s.curveGlow} />
        <path d={path} className={s.curve} />
        {curve.linear
          ? curve.kept.map(([x, y], i) => <rect key={i} x={X(x) - 2} y={Y(y) - 2} width="4" height="4" className={s.keptPt} />)
          : null}
        {mode === "bezier" ? (
          <>
            <line x1={X(0)} y1={Y(0)} x2={X(bz[0])} y2={Y(bz[1])} className={s.arm} />
            <line x1={X(1)} y1={Y(1)} x2={X(bz[2])} y2={Y(bz[3])} className={s.arm} />
            {([1, 2] as const).map((i) => {
              const hx = i === 1 ? bz[0] : bz[2];
              const hy = i === 1 ? bz[1] : bz[3];
              return (
                <g key={i}>
                  <circle
                    cx={X(hx)}
                    cy={Y(hy)}
                    r="22"
                    className={s.hit}
                    onPointerDown={down(i)}
                    onPointerMove={move}
                    onPointerUp={up}
                    onPointerCancel={up}
                    aria-hidden="true"
                  />
                  <circle
                    data-handle={i}
                    cx={X(hx)}
                    cy={Y(hy)}
                    r="9"
                    className={s.handle}
                    tabIndex={0}
                    role="slider"
                    aria-roledescription="2D handle"
                    aria-label={`Handle ${i}`}
                    aria-valuemin={0}
                    aria-valuemax={1}
                    aria-valuenow={hx}
                    aria-valuetext={`x ${hx}, y ${hy}`}
                    aria-describedby={`${descId}-keys`}
                    onKeyDown={keys(i)}
                    onPointerDown={down(i)}
                    onPointerMove={move}
                    onPointerUp={up}
                    onPointerCancel={up}
                  />
                  {/* A second ring shows keyboard focus by shape, not only by colour. */}
                  <circle cx={X(hx)} cy={Y(hy)} r="15" className={s.handleRing} aria-hidden="true" />
                  <text
                    x={clamp(X(hx), PAD + 30, W - PAD - 30)}
                    y={i === 1 || Y(hy) < PAD + 20 ? Y(hy) + 30 : Y(hy) - 18}
                    textAnchor="middle"
                    className={s.handleLabel}
                    aria-hidden="true"
                  >
                    {hx.toFixed(2)}, {hy.toFixed(2)}
                  </text>
                </g>
              );
            })}
          </>
        ) : null}
        <circle cx={X(0)} cy={Y(0)} r="5" className={s.playhead} data-playhead="" />
      </svg>
      <p id={`${descId}-keys`} className={b.sr}>
        Left and right arrows move the handle in time, up and down in progress. Hold Shift for steps of 0.1.
      </p>
    </div>
  );
}

/* ---------------- Preview stage ---------------- */

function interp(points: Pt[], u: number) {
  if (u <= 0) return points[0][1];
  if (u >= 1) return points[points.length - 1][1];
  const f = u * (points.length - 1);
  const i = Math.floor(f);
  return points[i][1] + (points[i + 1][1] - points[i][1]) * (f - i);
}

function Stage({ curve, reducedPref, rm, rmd }: { curve: Curve; reducedPref: boolean; rm: Reduced; rmd: number }) {
  const menuRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const toastRef = useRef<HTMLDivElement>(null);
  const raf = useRef(0);
  const [view, setView] = useState<"full" | "reduced" | null>(null);
  const [auto, setAuto] = useState<boolean | null>(null);
  const [message, setMessage] = useState("");
  const shown = view ?? (reducedPref ? "reduced" : "full");
  const autoplay = auto ?? !reducedPref;
  const viewId = useId();

  const play = useCallback(() => {
    const els = [menuRef.current, sheetRef.current, toastRef.current];
    if (els.some((e) => !e)) return;
    const [menu, sheet, toast] = els as HTMLElement[];
    for (const el of els) el!.getAnimations().forEach((a) => a.cancel());
    cancelAnimationFrame(raf.current);
    const head = document.querySelector<SVGCircleElement>("[data-playhead]");
    if (shown === "reduced") {
      if (rm === "none") {
        setMessage("Reduced motion: no animation. The panels appear in their final state.");
        return;
      }
      for (const el of els) el!.animate([{ opacity: 0 }, { opacity: 1 }], { duration: rmd, easing: "linear", fill: "both" });
      setMessage(`Reduced motion: a ${rmd} ms opacity fade, nothing moves.`);
      return;
    }
    const opts: KeyframeAnimationOptions = { duration: curve.durationMs, easing: curve.easing, fill: "both" };
    try {
      menu.animate(
        [
          { opacity: 0, transform: "translateY(-10px) scale(0.96)" },
          { opacity: 1, transform: "none" },
        ],
        opts,
      );
      sheet.animate([{ transform: `translateY(${sheet.offsetHeight + 24}px)` }, { transform: "none" }], { ...opts, delay: 90 });
      toast.animate(
        [
          { opacity: 0, transform: "translateX(56px)" },
          { opacity: 1, transform: "none" },
        ],
        { ...opts, delay: 180 },
      );
      setMessage("");
    } catch {
      setMessage("This browser cannot play this easing function in the Web Animations API (linear() needs Chrome 113, Firefox 112 or Safari 17.2).");
      return;
    }
    const puck = document.querySelector<HTMLElement>("[data-puck]");
    if (head) {
      const svg = head.ownerSVGElement;
      const hi = Number(svg?.getAttribute("data-hi") ?? 1);
      const lo = Number(svg?.getAttribute("data-lo") ?? 0);
      const t0 = performance.now();
      const step = (now: number) => {
        const u = Math.min(1, (now - t0) / curve.durationMs);
        const y = interp(curve.points, u);
        head.setAttribute("cx", String(PAD + u * PW));
        head.setAttribute("cy", String(PAD + (hi - y) * PW));
        head.style.opacity = u >= 1 ? "0" : "1";
        if (puck) {
          puck.style.left = `${(((y - lo) / (hi - lo)) * 100).toFixed(3)}%`;
          puck.dataset.on = u >= 1 ? "" : "1";
        }
        if (u < 1) raf.current = requestAnimationFrame(step);
      };
      raf.current = requestAnimationFrame(step);
    }
  }, [curve, shown, rm, rmd]);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!autoplay) return;
    const t = window.setTimeout(play, 220);
    return () => window.clearTimeout(t);
  }, [curve.easing, curve.durationMs, shown, rm, rmd, autoplay, play]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return (
    <section className={s.stageSec} aria-labelledby={`${viewId}-t`}>
      <div className={s.stageHead}>
        <h2 id={`${viewId}-t`} className={s.h2}>
          On an interface
        </h2>
        <div className={s.stageControls}>
          <div className={s.seg} role="radiogroup" aria-label="Preview as">
            {[
              ["full", "Full motion"],
              ["reduced", "Reduced alternative"],
            ].map(([id, label]) => (
              <label key={id} className={s.segOpt}>
                <input type="radio" name={`${viewId}-view`} checked={shown === id} onChange={() => setView(id as "full" | "reduced")} />
                <span>{label}</span>
              </label>
            ))}
          </div>
          <label className={s.check}>
            <input type="checkbox" checked={autoplay} onChange={(e) => setAuto(e.target.checked)} />
            <span>Play on every change</span>
          </label>
          <button type="button" className={s.playBtn} onClick={play}>
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M2 1.2v9.6L10.4 6z" fill="currentColor" />
            </svg>
            Play
          </button>
        </div>
      </div>
      <div className={s.frame}>
        <div className={s.appBar}>
          <span className={s.appTitle}>Orders</span>
          <span className={s.appBtn} aria-hidden="true">
            Sort: newest ▾
          </span>
        </div>
        <div className={s.menu} ref={menuRef}>
          <span className={s.menuItem} data-on="1">
            Newest first
          </span>
          <span className={s.menuItem}>Oldest first</span>
          <span className={s.menuItem}>Largest total</span>
          <span className={s.menuItem}>Customer name</span>
        </div>
        <div className={s.rows} aria-hidden="true">
          {["#1042 · 3 items", "#1041 · 1 item", "#1040 · 5 items", "#1039 · 2 items"].map((r) => (
            <span key={r}>{r}</span>
          ))}
        </div>
        <div className={s.toast} ref={toastRef}>
          Order #1042 marked as shipped
        </div>
        <div className={s.sheet} ref={sheetRef}>
          <span className={s.grab} aria-hidden="true" />
          <span className={s.sheetTitle}>Filter orders</span>
          <span className={s.sheetRow}>Status: any</span>
          <span className={s.sheetRow}>Placed: last 30 days</span>
        </div>
      </div>
      <p className={s.stageNote} aria-live="polite">
        {message ||
          (shown === "reduced"
            ? "Showing the reduced-motion alternative. It plays only when you press Play."
            : reducedPref
              ? "Your system asks for reduced motion: full motion plays only when you press Play."
              : "Example data. Menu, sheet and toast play with the curve above, 90 ms apart.")}
      </p>
    </section>
  );
}
