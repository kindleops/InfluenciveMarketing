"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { CAMERAS, HIDDEN, PLACE, STEPS, STOPS, THREADS, cameraTransform, placeTransform, segment, type Pillar, type ProductId, type StepId } from "./world";
import s from "./conceptB.module.css";

/* The space. One client island: it owns the camera, the story clock and the
   pillar controls. The four products are server-rendered children; they
   change state from the stage's data-b-step through CSS alone, so a step
   never re-renders them.

   First paint is the designed still (data-b-step="still"): every product in
   a meaningful state, the camera at its composed pose. That is also the
   reduced-motion view, where nothing advances on its own and the pillar
   controls cut, rather than fly, the camera. */

type View = StepId | "still";
const ORDER: ProductId[] = ["guest", "desk", "agents", "demand"];

const CAPTION: Record<View, string> = {
  still: "One enquiry, followed through a hotel group’s system.",
  guest: "A guest asks about the Long Room in the hotel’s own app.",
  desk: "It lands on the events desk with the date, party size and source.",
  agents: "Agents check the rooms and draft the proposal. A person approves it.",
  demand: "The demand view traces it back to the search that found the room.",
  system: "Each product hands the same record to the next, from first search to proposal.",
};

const PILLARS: { id: Pillar; name: string; line: string; step: StepId }[] = [
  { id: "build", name: "Build", line: "The guest app and the events desk behind it", step: "desk" },
  { id: "automate", name: "Automate", line: "Agents qualify and draft, a person approves", step: "agents" },
  { id: "grow", name: "Grow", line: "Search demand, traced to the booking", step: "demand" },
];

/* ---- Environment queries (server snapshot: the designed still) ------------ */
function useMedia(q: string, server: boolean) {
  return useSyncExternalStore(
    (cb) => {
      const m = matchMedia(q);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => matchMedia(q).matches,
    () => server,
  );
}

export function Stage({ copy, products }: { copy: ReactNode; products: Record<ProductId, ReactNode> }) {
  const reduced = useMedia("(prefers-reduced-motion: reduce)", true);
  const wide = useMedia("(min-width: 1000px)", true);
  const heroRef = useRef<HTMLElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>("still");
  const [cam, setCam] = useState<keyof typeof CAMERAS>("still");
  const [auto, setAuto] = useState(true);
  const [visible, setVisible] = useState(false);

  // Steps the deck walks through on narrower screens (no "system" overview).
  const steps = useMemo(() => (wide ? STEPS : STEPS.filter((x) => x.id !== "system")), [wide]);

  // Visibility: nothing advances while the hero is off screen or the tab is hidden.
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    let inView = false;
    const sync = () => setVisible(inView && document.visibilityState === "visible");
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting && e.intersectionRatio > 0.25;
      sync();
    }, { threshold: [0, 0.25, 0.5] });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  // Review aid: ?bstep=<step> (or "build") holds one pose, for stills.
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("bstep");
    if (!q || !(q in CAMERAS)) return;
    const t = window.setTimeout(() => {
      setAuto(false);
      setView(q === "build" ? "desk" : (q as View));
      setCam(q as keyof typeof CAMERAS);
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  const playing = auto && visible && !reduced;

  // The story clock: hold the still, then walk the steps and loop.
  useEffect(() => {
    if (!playing) return;
    const idx = steps.findIndex((x) => x.id === view);
    const wait = idx < 0 ? 2600 : steps[idx].dur * 1000;
    const t = window.setTimeout(() => {
      const next = steps[(idx + 1) % steps.length].id;
      setView(next);
      setCam(next);
    }, wait);
    return () => window.clearTimeout(t);
  }, [playing, view, steps]);

  const go = useCallback(
    (v: StepId) => {
      setAuto(false);
      setView(v);
      setCam(v === "desk" && wide ? "build" : v);
    },
    [wide],
  );

  // Pointer parallax on the whole space: fine pointers, motion allowed, wide layout.
  useEffect(() => {
    const el = heroRef.current;
    const rig = rigRef.current;
    if (!el || !rig || reduced || !wide || !matchMedia("(pointer: fine)").matches) return;
    let raf = 0;
    let px = 0;
    let py = 0;
    const apply = () => {
      raf = 0;
      rig.style.setProperty("--px", px.toFixed(3));
      rig.style.setProperty("--py", py.toFixed(3));
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      px = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      py = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const leave = () => {
      px = 0;
      py = 0;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
      rig.style.removeProperty("--px");
      rig.style.removeProperty("--py");
    };
  }, [reduced, wide]);

  // Swipe through the deck on touch screens.
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const deckIndex = Math.max(0, ORDER.indexOf(view === "still" || view === "system" ? "agents" : (view as ProductId)));
  const step = (d: number) => go(ORDER[(deckIndex + d + ORDER.length) % ORDER.length]);

  const focus = STEPS.find((x) => x.id === view)?.focus ?? ["agents", "guest"];
  const pillar = view === "still" ? null : (STEPS.find((x) => x.id === view)?.pillar ?? null);
  const stop = STOPS[view];
  const hidden = HIDDEN[cam as StepId] ?? [];

  return (
    <section
      ref={heroRef}
      className={s.hero}
      aria-labelledby="hero-title"
      data-b-step={view}
      data-b-wide={wide || undefined}
      data-b-paused={!visible || undefined}
    >
      <div className={s.env} aria-hidden="true" />
      <div
        className={s.viewport}
        onPointerDown={(e) => {
          if (!wide) swipe.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          const st = swipe.current;
          swipe.current = null;
          if (!st || wide) return;
          const dx = e.clientX - st.x;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - st.y)) step(dx < 0 ? 1 : -1);
        }}
        onPointerCancel={() => (swipe.current = null)}
      >
        <div ref={rigRef} className={s.rig} aria-hidden="true">
          <div className={s.world} style={{ ["--cam" as string]: cameraTransform(CAMERAS[cam]) }}>
            <div className={s.floor}>
              {ORDER.map((id) => (
                <span key={id} className={s.pool} data-id={id} style={{ left: `${(PLACE[id].at[0] + 1600) / 2.4}px`, top: `${(PLACE[id].at[2] + 1740) / 2.4}px` }} />
              ))}
            </div>
            {THREADS.map((t) => {
              const g = segment(t.a, t.b);
              return (
                <div key={t.id} className={s.thread} data-id={t.id} style={{ width: `${g.len}px`, transform: g.transform, ["--len" as string]: `${g.len}px` }}>
                  <i />
                </div>
              );
            })}
            {ORDER.map((id, k) => {
              const p = PLACE[id];
              const o = (k - deckIndex + ORDER.length) % ORDER.length;
              return (
                <div
                  key={id}
                  className={s.product}
                  data-id={id}
                  data-focus={focus.includes(id) || undefined}
                  data-gone={hidden.includes(id) || undefined}
                  data-o={o === ORDER.length - 1 ? -1 : o}
                  style={{ width: `${p.w}px`, height: `${p.h}px`, ["--place" as string]: placeTransform(p) }}
                >
                  <div className={s.face}>{products[id]}</div>
                  <i className={s.edge} data-e="l" />
                  <i className={s.edge} data-e="r" />
                  <i className={s.edge} data-e="t" />
                  <i className={s.edge} data-e="b" />
                </div>
              );
            })}
            <div
              className={s.token}
              style={{ ["--at" as string]: `translate3d(${stop[0]}px, ${stop[1]}px, ${stop[2]}px)`, ["--face" as string]: `rotateY(${-CAMERAS[cam].ry}deg) rotateX(${-CAMERAS[cam].rx}deg)` }}
            >
              <span className={s.tokK}>Enquiry</span>
              <span className={s.tokV}>Long Room · 40</span>
            </div>
          </div>
        </div>
      </div>

      <div className={s.copy}>
        {copy}
        <div className={s.pillars} role="group" aria-label="Explore the system">
          {PILLARS.map((p) => (
            <button key={p.id} type="button" className={s.pillar} aria-pressed={pillar === p.id} data-run={(pillar === p.id && playing) || undefined} onClick={() => go(p.step)}>
              <span className={s.pName}>{p.name}.</span>
              <span className={s.pLine}>{p.line}</span>
              <span className={s.pBar} aria-hidden="true" style={{ ["--dur" as string]: `${STEPS.filter((x) => x.pillar === p.id).reduce((a, x) => a + x.dur, 0)}s` }} />
            </button>
          ))}
        </div>
        <p className={s.caption} aria-live={auto ? "off" : "polite"}>
          {CAPTION[view]}
        </p>
        <p className={s.fine}>Saltmarsh is a fictional hotel group · illustrative data</p>
      </div>
      <div className="sr-only">
        <p>An illustration of one business system built from four products for a fictional hotel group:</p>
        <ol>
          <li>A guest app, where a guest sends an enquiry for a private dining room for forty.</li>
          <li>An events desk, where the enquiry arrives with its date, party size and source.</li>
          <li>An operations surface, where three agents read the enquiry, check availability and draft a proposal, and a person approves it before it reaches the guest.</li>
          <li>A demand view, which traces the enquiry back to the search that brought the guest in.</li>
        </ol>
      </div>
    </section>
  );
}
