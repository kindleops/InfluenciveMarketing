"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { brand } from "@/config/brand";
import { declineSoftware, forceGl, gpuWorthTrying, rendererOptions } from "@/components/stage3/gpu";
import { useFrame, useLive, useTimeline, ease, span, type Beat } from "../live/hooks";
import { Scenarios, Transport } from "../live/Controls";
import { Ctas } from "./Ctas";
import { usePointerVars } from "./pointer";
import type { MonoParams, MonolithB } from "./bScene";
import posterBuild from "./b-build.webp";
import posterAutomate from "./b-automate.webp";
import posterGrow from "./b-grow.webp";
import sh from "./shared.module.css";
import s from "./heroB.module.css";

/* Hero B, "The monolith, in context".
   The Stage 3 monolith, no longer abstract. Each state shows what the
   pillar actually produces, on the object and around it:
     Build     the plates fly in and seat, and their faces are the tiles of a
               working requests console: the software assembles on the face;
     Automate  the console dims and a workflow routes through the grooves, each
               junction labelled with the step it performs, one waiting for a
               person;
     Grow      the plates turn like louvres and the core shows the demand
               dashboard, with the three growth channels called out.
   Poster first: a still rendered from the same scene, one per state, is the
   server render and the reduced-motion view. three.js loads after first
   paint, only on a capable GPU without reduced motion, compiles its shaders
   with compileAsync before the first frame, draws at 30 fps only while the
   hero is on screen (useLive), caps the pixel ratio and is disposed on
   unmount. With no WebGL the posters follow the same timeline. */

const BEATS: readonly (Beat & { label: string })[] = [
  { id: "build", dur: 6.4, label: "Build" },
  { id: "automate", dur: 6.6, label: "Automate" },
  { id: "grow", dur: 7, label: "Grow" },
];
type StateId = "build" | "automate" | "grow";
const POSTERS: Record<StateId, typeof posterBuild> = { build: posterBuild, automate: posterAutomate, grow: posterGrow };

const STATES: Record<StateId, { n: string; name: string; line: string }> = {
  build: { n: "01", name: "Build", line: "Web apps, portals and internal tools, front end to back end." },
  automate: { n: "02", name: "Automate", line: "AI agents and workflows inside the tools you run, with a person on the costly calls." },
  grow: { n: "03", name: "Grow", line: "Search, paid media and conversion that bring demand into the system." },
};

/* Callouts per state. (x, y) is where the label sits and (ax, ay) the point
   on the object it names, both in percent of the stage; the anchors are
   projected from the scene at the poster pose (bScene project()). */
type Callout = { k: string; t: string; side: "l" | "r"; y: number; ax: number; ay: number; tone?: "wait" | "ok"; spark?: number[] };
const CALLOUTS: Record<StateId, Callout[]> = {
  build: [
    { k: "Interface", t: "Design system, accessible screens", side: "l", y: 21, ax: 39, ay: 23.2 },
    { k: "APIs and auth", t: "Typed end to end, permissions per role", side: "r", y: 36, ax: 57.1, ay: 37.8 },
    { k: "Data and jobs", t: "Postgres, queues, retries", side: "l", y: 58, ax: 39.1, ay: 60 },
    { k: "Every change", t: "Tested, released behind a rollback", side: "r", y: 76, ax: 57.1, ay: 76.3, tone: "ok" },
  ],
  automate: [
    { k: "Inquiry classified", t: "intent: demo, high", side: "l", y: 24, ax: 44.3, ay: 26.6 },
    { k: "CRM record updated", t: "crm.upsert · 1 match", side: "r", y: 40, ax: 52, ay: 41.7 },
    { k: "Reply drafted", t: "from your own documents", side: "l", y: 55, ax: 44.3, ay: 56.6 },
    { k: "Refund over the limit", t: "waiting for a person", side: "r", y: 64, ax: 60, ay: 64.9, tone: "wait" },
    { k: "Every step logged", t: "run 2187 · trace written", side: "l", y: 82, ax: 44.3, ay: 86.2, tone: "ok" },
  ],
  grow: [
    { k: "Conversion", t: "Form to booked call, measured", side: "r", y: 28, ax: 62, ay: 41.5, spark: [2, 2, 3, 3, 4, 5, 6, 7], tone: "ok" },
    { k: "Search", t: "Pages that answer what buyers ask", side: "l", y: 60, ax: 41.7, ay: 50.6, spark: [3, 3, 4, 4, 5, 7, 9, 12] },
    { k: "Paid media", t: "Spend follows qualified leads", side: "r", y: 62, ax: 49.9, ay: 50.7, spark: [5, 5, 6, 6, 7, 8, 8, 10] },
  ],
};

function paramsAt(i: number, p: number): MonoParams {
  if (i === 0) return { build: ease(span(p, 0, 0.9)), automate: 0, grow: 0, reveal: 0, dim: 1 };
  if (i === 1) return { build: 1, automate: span(p, 0.04, 0.78), grow: 0, reveal: 0, dim: 0.1 };
  return { build: 1, automate: 1, grow: ease(span(p, 0, 0.5)), reveal: span(p, 0.32, 0.86), dim: 0.1 };
}

function Spark({ v }: { v: number[] }) {
  const max = Math.max(...v);
  const d = v.map((y, k) => `${k ? "L" : "M"}${(k / (v.length - 1)) * 56} ${18 - (y / max) * 15}`).join(" ");
  return (
    <svg className={s.spark} viewBox="0 0 56 20" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export function HeroB() {
  const { ref, active, reduced } = useLive<HTMLDivElement>(1.5);
  const tl = useTimeline(BEATS, { active, reduced, hold: 2.6, still: 1 });
  const { i, p } = tl;
  const state = BEATS[i].id as StateId;
  const heroRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handle = useRef<MonolithB | null>(null);
  const params = useRef<MonoParams>(paramsAt(i, p));
  const pointer = useRef({ x: 0, y: 0 });
  const [gl, setGl] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    params.current = paramsAt(i, p);
  }, [i, p]);

  const onMove = useCallback((x: number, y: number) => {
    pointer.current.x = x;
    pointer.current.y = y;
  }, []);
  usePointerVars(heroRef, ref, !reduced, onMove);

  // three.js: after first paint, capable GPU only, never under reduced motion.
  useEffect(() => {
    if (reduced || !gpuWorthTrying()) return;
    const canvas = canvasRef.current;
    const wrap = ref.current;
    if (!canvas || !wrap) return;
    let disposed = false;
    let ro: ResizeObserver | null = null;
    const resize = () => {
      const h = handle.current;
      if (!h) return;
      const r = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, r.width < 600 ? 1.5 : 1.75);
      h.resize(r.width, r.height, dpr);
    };
    const stop = () => {
      ro?.disconnect();
      try {
        handle.current?.dispose();
      } catch {
        /* the context is already gone */
      }
      handle.current = null;
    };
    const onLost = (e: Event) => {
      e.preventDefault();
      stop();
      setGl(false);
      setReady(false);
    };
    canvas.addEventListener("webglcontextlost", onLost);

    const start = async () => {
      // Let the poster and the text paint, and the fonts the textures use load.
      await new Promise((r) => setTimeout(r, 400));
      await document.fonts.ready;
      // Probe first, so a machine that would decline never pays for parsing three.js.
      const probe = document.createElement("canvas");
      const attrs = { failIfMajorPerformanceCaveat: !forceGl() };
      const pgl = (probe.getContext("webgl2", attrs) || probe.getContext("webgl", attrs)) as WebGLRenderingContext | null;
      if (!pgl || declineSoftware(pgl)) return;
      pgl.getExtension("WEBGL_lose_context")?.loseContext();
      if (disposed) return;
      const [THREE, { createMonolith }] = await Promise.all([import("three"), import("./bScene")]);
      if (disposed) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, ...rendererOptions({ alpha: true, antialias: (window.devicePixelRatio || 1) < 1.5 }) });
      } catch {
        return; // no usable context: the poster stays
      }
      if (declineSoftware(renderer.getContext())) {
        renderer.dispose();
        return;
      }
      const cs = getComputedStyle(wrap);
      const h = createMonolith(renderer, { sans: cs.getPropertyValue("--s3-sans").trim() || "sans-serif", mono: cs.getPropertyValue("--s3-mono").trim() || "monospace" });
      handle.current = h;
      resize();
      h.snap(params.current);
      await renderer.compileAsync(h.scene, h.camera);
      if (disposed) return;
      h.frame(0, params.current, pointer.current);
      ro = new ResizeObserver(resize);
      ro.observe(wrap);
      setGl(true);
      // Reveal the canvas over the poster once its first frame is on screen.
      requestAnimationFrame(() => !disposed && setReady(true));
      if (new URLSearchParams(location.search).has("capture")) {
        (window as unknown as { __heroB: unknown }).__heroB = {
          resize: (w: number, hh: number) => h.resize(w, hh, 1),
          snap: (k: number) => {
            h.snap(paramsAt(k, 1));
            h.frame(0, paramsAt(k, 1), { x: 0, y: 0 });
            return canvas.toDataURL("image/webp", 0.9);
          },
          project: (k: number, pts: [number, number, number][]) => {
            h.snap(paramsAt(k, 1));
            return h.project(pts);
          },
        };
      }
    };
    start().catch(() => {
      /* the poster stays */
    });
    return () => {
      disposed = true;
      canvas.removeEventListener("webglcontextlost", onLost);
      stop();
      // The renderer is gone: hand the stage back to the posters.
      setGl(false);
      setReady(false);
    };
  }, [reduced, ref]);

  useFrame(gl && active, (dt) => handle.current?.frame(dt, params.current, pointer.current), 30);

  const st = STATES[state];
  const items = CALLOUTS[state];
  const shownOf = (k: number) => (reduced ? true : span(p, 0.12 + k * 0.13, 0.2 + k * 0.13) > 0);

  return (
    <section ref={heroRef} className={`${sh.hero} ${s.hero}`} aria-labelledby="hero-title">
      <div className={s.backdrop} aria-hidden="true" />
      <div className={s.inner}>
        <div className={s.copy}>
          <h1 id="hero-title" className={s.h1}>
            Software, agents and growth, <span>engineered as one system.</span>
          </h1>
          <p className={sh.lead}>
            {brand.name} designs and engineers web apps, AI agents and workflow automation, front end to back end, and runs the search, paid media and conversion
            that bring demand in, with the guardrails and monitoring production needs.
          </p>
          <Ctas className={s.ctas} />
          <div className={s.control}>
            <Scenarios label="Show a pillar" value={state} options={BEATS.map((b) => ({ id: b.id as StateId, label: b.label }))} onChange={(id) => tl.go(BEATS.findIndex((b) => b.id === id))} />
            <Transport label="The monolith" i={i} n={BEATS.length} playing={tl.playing} canPlay={tl.canPlay} onToggle={tl.toggle} onReplay={tl.replay} onPrev={tl.prev} onNext={tl.next} />
          </div>
          <p className={sh.syn}>Illustrative system · synthetic data</p>
        </div>

        <div ref={ref} className={s.stage} data-state={state} data-active={active || undefined} data-gl={gl || undefined} data-ready={ready || undefined}>
          <div className={s.floor} aria-hidden="true" />
          {(Object.keys(POSTERS) as StateId[]).map((k) => (
            <Image key={k} className={s.poster} data-on={k === state || undefined} src={POSTERS[k]} alt="" fill sizes="(max-width: 900px) 100vw, 56vw" priority={k === "automate"} />
          ))}
          <canvas ref={canvasRef} className={s.canvas} aria-hidden="true" />
          <p className={s.stateTag} aria-hidden="true">
            <span className={s.stateN}>{st.n}</span>
            <span className={s.stateName}>{st.name}</span>
            <span className={s.stateLine}>{st.line}</span>
          </p>
          <svg className={s.leaders} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {items.map((c, k) => (
              <polyline key={`${state}-${k}`} data-on={shownOf(k) || undefined} data-tone={c.tone} points={`${c.side === "l" ? 31 : 69},${c.y} ${c.side === "l" ? 34 : 66},${c.y} ${c.ax},${c.ay}`} vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
          {items.map((c, k) => (
            <span key={`${state}-${k}`} className={s.dot} data-on={shownOf(k) || undefined} data-tone={c.tone} style={{ left: `${c.ax}%`, top: `${c.ay}%` }} aria-hidden="true" />
          ))}
          <ul className={s.callouts} role="list" aria-label={`${st.name}: what it shows`}>
            {items.map((c, k) => (
              <li key={`${state}-${k}`} className={s.callout} data-side={c.side} data-on={shownOf(k) || undefined} data-tone={c.tone} style={{ top: `${c.y}%` }}>
                <span className={s.cK}>{c.k}</span>
                <span className={s.cT}>{c.t}</span>
                {c.spark ? <Spark v={c.spark} /> : null}
              </li>
            ))}
          </ul>
          <p className="sr-only">
            A black chrome monolith in a titanium frame. Build: its plates fly in and seat, and their faces assemble into a requests console. Automate: a workflow
            lights up through the grooves between the plates, from an inquiry being classified to a refund waiting for a person. Grow: the plates turn like louvres
            and the core shows qualified requests per week rising after the system goes live.
          </p>
        </div>
      </div>
    </section>
  );
}
