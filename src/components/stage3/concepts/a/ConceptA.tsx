"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { brand } from "@/config/brand";
import { declineSoftware, forceGl, gpuWorthTrying, rendererOptions } from "@/components/stage3/gpu";
import { useFrame, useLive } from "@/components/stage3/home2/live/hooks";
import type { Composition, Focus, Instrument, Pillar } from "./instrument";
import s from "./conceptA.module.css";

/* Concept A, "Architectural Intelligence".

   One commissioned piece in a concrete gallery: a machined instrument whose
   three parts are the three things the studio does, joined by one glass
   spine that carries the light between them (see instrument.ts).

   Poster first: an offline render of the same scene (photographic: jittered
   accumulation, depth of field, planar reflection) is the server render,
   the reduced-motion view and the no-WebGL view. Hovering or focusing a
   pillar lights its part of the sculpture: on the poster path through a
   pre-rendered light layer (the difference that part's light makes, added
   over the poster), on the live path in the scene itself. three.js loads
   after first paint, only on a capable GPU without reduced motion, compiles
   with compileAsync before the first frame, draws at 30 fps only while the
   hero is on screen and the tab is visible, adapts its pixel ratio, and is
   disposed on unmount. */

const P = "/stage3/concepts/a/";
const PORTRAIT = "(max-aspect-ratio: 4/5)";

const PILLARS: { id: Pillar; n: string; name: string; href: string; line: string }[] = [
  { id: "build", n: "01", name: "Build", href: "/build", line: "Web apps, portals and software, front end to back end." },
  { id: "automate", n: "02", name: "Automate", href: "/automate", line: "AI agents and workflows, with evaluations, sign-off and monitoring." },
  { id: "grow", n: "03", name: "Grow", href: "/grow", line: "Search, paid media and conversion that bring demand in." },
];

const NONE: Focus = { build: 0, automate: 0, grow: 0 };

function Poster({ name, alt }: { name: "base" | Pillar; alt?: string }) {
  const base = name === "base";
  const fallback = base ? "jpg" : "webp";
  return (
    <picture className={base ? s.poster : s.light} data-p={base ? undefined : name}>
      <source media={PORTRAIT} srcSet={`${P}mob-${name}.avif`} type="image/avif" />
      <source media={PORTRAIT} srcSet={`${P}mob-${name}.${fallback}`} />
      <source srcSet={base ? `${P}desk-base-1200.avif 1200w, ${P}desk-base.avif 2400w` : `${P}desk-${name}.avif 2400w`} sizes="100vw" type="image/avif" />
      <img
        src={`${P}desk-${name}.${fallback}`}
        alt={alt ?? ""}
        aria-hidden={alt ? undefined : true}
        width={2400}
        height={1350}
        fetchPriority={base ? "high" : "low"}
        decoding="async"
      />
    </picture>
  );
}

export function ConceptA() {
  const { ref: stageRef, active, reduced } = useLive<HTMLDivElement>(1.5);
  const heroRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handle = useRef<Instrument | null>(null);
  const focusRef = useRef<Focus>({ ...NONE });
  const look = useRef({ x: 0, y: 0 });
  const [focus, setFocus] = useState<Pillar | null>(null);
  const [lights, setLights] = useState(false);
  const [gl, setGl] = useState(false);
  const [ready, setReady] = useState(false);
  const pace = useRef<((ms: number) => void) | null>(null);

  const choose = useCallback((p: Pillar | null) => {
    setFocus(p);
    focusRef.current = { build: p === "build" ? 1 : 0, automate: p === "automate" ? 1 : 0, grow: p === "grow" ? 1 : 0 };
  }, []);

  // The light layers are small; fetch them once the poster has painted.
  useEffect(() => {
    const id = window.setTimeout(() => setLights(true), 1200);
    return () => window.clearTimeout(id);
  }, []);

  // Pointer: a fine pointer orbits gently and moves the key light; a touch
  // drag across the stage turns the piece and springs back on release.
  useEffect(() => {
    const el = heroRef.current;
    if (!el || reduced) return;
    let touchX = 0;
    let touching = false;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      if (e.pointerType === "touch") {
        if (!touching) return;
        look.current.x = Math.max(-1, Math.min(1, ((e.clientX - touchX) / r.width) * 2.4));
        return;
      }
      look.current.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      look.current.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      touching = true;
      touchX = e.clientX;
    };
    const up = () => {
      touching = false;
      look.current.x = 0;
      look.current.y = 0;
    };
    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerdown", down, { passive: true });
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", up);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("pointerleave", up);
    };
  }, [reduced]);

  // three.js: after first paint, capable GPU only, never under reduced motion.
  useEffect(() => {
    if (reduced || !gpuWorthTrying()) return;
    const canvas = canvasRef.current;
    const wrap = stageRef.current;
    if (!canvas || !wrap) return;
    let disposed = false;
    let ro: ResizeObserver | null = null;
    let mq: MediaQueryList | null = null;
    let dprScale = 1;
    const compOf = (): Composition => (matchMedia(PORTRAIT).matches ? "mobile" : "desktop");
    const resize = () => {
      const h = handle.current;
      if (!h) return;
      const r = wrap.getBoundingClientRect();
      const cap = r.width < 700 ? 1.5 : 1.75;
      // The stage can be larger than the viewport (it covers the hero), so
      // the pixel budget is set by the visible area, not the stage.
      const budget = Math.sqrt((2.6e6 * dprScale) / Math.max(1, r.width * r.height));
      const dpr = Math.max(0.6, Math.min(window.devicePixelRatio || 1, cap, budget));
      h.resize(r.width, r.height, dpr);
    };
    const onComp = () => {
      handle.current?.setComposition(compOf());
      resize();
    };
    const stop = () => {
      ro?.disconnect();
      mq?.removeEventListener("change", onComp);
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
      // Let the poster and the text paint first.
      await new Promise((r) => setTimeout(r, 500));
      if (disposed) return;
      // Probe first, so a machine that would decline never pays for parsing three.js.
      const probe = document.createElement("canvas");
      const attrs = { failIfMajorPerformanceCaveat: !forceGl() };
      const pgl = (probe.getContext("webgl2", attrs) || probe.getContext("webgl", attrs)) as WebGLRenderingContext | null;
      if (!pgl || declineSoftware(pgl)) return;
      pgl.getExtension("WEBGL_lose_context")?.loseContext();
      if (disposed) return;
      const [THREE, { createInstrument }] = await Promise.all([import("three"), import("./instrument")]);
      if (disposed) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, ...rendererOptions({ antialias: false }) });
      } catch {
        return; // no usable context: the poster stays
      }
      if (declineSoftware(renderer.getContext())) {
        renderer.dispose();
        return;
      }
      const h = createInstrument(renderer, { quality: "live", composition: compOf() });
      handle.current = h;
      resize();
      h.snap(focusRef.current);
      await renderer.compileAsync(h.scene, h.camera);
      if (disposed) return;
      h.frame(0, focusRef.current, look.current);
      ro = new ResizeObserver(resize);
      ro.observe(wrap);
      mq = matchMedia(PORTRAIT);
      mq.addEventListener("change", onComp);
      setGl(true);
      // Reveal the canvas over the poster once its first frame is on screen.
      requestAnimationFrame(() => !disposed && setReady(true));
    };
    start().catch(() => {
      /* the poster stays */
    });
    // Adaptive resolution: step the pixel budget down when frames run long.
    const slow = { n: 0, t: 0 };
    pace.current = (ms: number) => {
      slow.n++;
      slow.t += ms;
      if (slow.n < 45) return;
      const avg = slow.t / slow.n;
      slow.n = 0;
      slow.t = 0;
      if (avg > 45 && dprScale > 0.35) {
        dprScale *= 0.7;
        resize();
      } else if (avg < 24 && dprScale < 1) {
        dprScale = Math.min(1, dprScale / 0.85);
        resize();
      }
    };
    return () => {
      disposed = true;
      pace.current = null;
      canvas.removeEventListener("webglcontextlost", onLost);
      stop();
      // The renderer is gone: hand the stage back to the poster.
      setGl(false);
      setReady(false);
    };
  }, [reduced, stageRef]);

  const last = useRef(0);
  useFrame(
    gl && active,
    (dt) => {
      const h = handle.current;
      if (!h) return;
      const now = performance.now();
      h.frame(dt, focusRef.current, look.current);
      if (last.current) pace.current?.(now - last.current);
      last.current = now;
    },
    30,
  );
  useEffect(() => {
    if (!active) last.current = 0;
  }, [active]);

  return (
    <section ref={heroRef} className={s.hero} aria-labelledby="hero-title" data-focus={focus ?? undefined}>
      <div className={s.frame}>
        <div ref={stageRef} className={s.stage} data-gl={gl || undefined} data-ready={ready || undefined}>
          <Poster
            name="base"
            alt="A machined sculpture in a concrete gallery: a fluted aluminium drum, a clear glass sphere holding a lattice of cobalt light inside three nested gimbal rings, and a glass spire ringed with collars, all joined by one glass spine."
          />
          {lights ? (["build", "automate", "grow"] as Pillar[]).map((p) => <Poster key={p} name={p} />) : null}
          <canvas ref={canvasRef} className={s.canvas} aria-hidden="true" />
        </div>
      </div>
      <div className={s.shade} aria-hidden="true" />

      <div className={s.copy}>
        <p className={s.kicker}>{brand.name} · Design and engineering studio</p>
        <h1 id="hero-title" className={s.h1}>
          We engineer software, AI automation and growth.
        </h1>
        <p className={s.lead}>
          One studio designs and builds the web apps your business runs on, puts AI agents to work inside them with people signing off, and brings demand in
          through search, paid media and conversion.
        </p>
        <Link href="/start" className={s.primary}>
          Start a project
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </Link>
      </div>

      <nav className={s.pillars} aria-label="What we do">
        <ol>
          {PILLARS.map((p) => (
            <li key={p.id} className={s.pillar} data-p={p.id} data-on={focus === p.id || undefined}>
              <Link
                href={p.href}
                className={s.pLink}
                aria-describedby={`a-${p.id}`}
                onPointerEnter={(e) => e.pointerType !== "touch" && choose(p.id)}
                onPointerLeave={(e) => e.pointerType !== "touch" && choose(null)}
                onFocus={() => choose(p.id)}
                onBlur={() => choose(null)}
              >
                <span className={s.pN}>{p.n}</span>
                <span className={s.pName}>{p.name}</span>
              </Link>
              <span id={`a-${p.id}`} className={s.pLine}>
                {p.line}
              </span>
            </li>
          ))}
        </ol>
      </nav>
    </section>
  );
}
