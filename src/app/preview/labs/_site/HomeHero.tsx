"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { CausticField } from "@/labs/ui/caustic-field/CausticField";
import { OpticalGlass } from "@/labs/ui/optical-glass/OpticalGlass";
import { RandomExperiment } from "./discovery/RandomExperiment";
import s from "./home.module.css";

/* The Labs front door is a working stage, not a slogan: the Founding
   Collection's caustic field lights the room, and a real optical-glass lens
   (component U2) drifts across the name, refracting the letters beneath it.
   Drag the lens. Under reduced motion it rests over the name and the
   caustics hold one still frame. The lens is decorative (aria-hidden): every
   word on the stage is ordinary text. */

type P = { x: number; y: number };

export function HomeHero() {
  const stage = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<P>({ x: 0.62, y: 0.5 });
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const held = useRef(false);
  // WCAG 2.2.2: the moving stage can be paused (it starts still under reduced motion).
  const [paused, setPaused] = useState(false);

  // A slow Lissajous drift across the name; stops while held and under reduced
  // motion. Off screen or in a hidden tab no frame is even scheduled.
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let visible = false;
    const t0 = performance.now();
    const tick = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      raf = requestAnimationFrame(tick);
      if (held.current) return;
      const t = (now - t0) / 1000;
      setPos({ x: 0.5 + 0.3 * Math.sin(t * 0.16), y: 0.5 + 0.16 * Math.sin(t * 0.23 + 1.2) });
    };
    const wake = () => {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      wake();
    });
    if (stage.current) io.observe(stage.current);
    document.addEventListener("visibilitychange", wake);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", wake);
    };
  }, [paused]);

  const toLocal = (e: RPointerEvent) => {
    const r = stage.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };
  const down = (e: RPointerEvent<HTMLDivElement>) => {
    const p = toLocal(e);
    drag.current = { dx: p.x - pos.x, dy: p.y - pos.y };
    held.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: RPointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const p = toLocal(e);
    setPos({ x: Math.min(0.95, Math.max(0.05, p.x - drag.current.dx)), y: Math.min(0.92, Math.max(0.08, p.y - drag.current.dy)) });
  };
  const up = () => {
    drag.current = null;
  };

  return (
    <section className={s.hero} aria-labelledby="labs-title">
      <div className={s.heroField} aria-hidden="true">
        <CausticField ink="#07080a" light="#6d86ff" intensity={0.7} scale={480} speed={0.3} seed={7} still={paused} className={s.heroCaustic} />
      </div>
      <div className={s.heroInner}>
        <div className={s.heroTop}>
          <p className={s.heroKicker}>Founding Collection · local preview</p>
          <button type="button" className={s.heroPause} aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
            {paused ? "Play motion" : "Pause motion"}
          </button>
        </div>
        <div ref={stage} className={s.stage}>
          <h1 id="labs-title" className={s.heroName}>
            <span>Ascervon</span> <span>Labs</span>
          </h1>
          <div
            className={s.lensHandle}
            style={{ left: `${pos.x * 100}%`, top: `${pos.y * 100}%` }}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            onPointerEnter={() => (held.current = true)}
            onPointerLeave={() => {
              if (!drag.current) held.current = false;
            }}
            aria-hidden="true"
          >
            <OpticalGlass className={s.lens} radius={999} bezel={46} refraction={1.52} dispersion={0.15} thickness={56} blur={0} tint="#ffffff" opacity={0.03} profile="convex">
              {null}
            </OpticalGlass>
          </div>
        </div>
        <div className={s.heroFoot}>
          <p className={s.heroStatement}>
            Original components, brand systems, tools and experiments, made to the standard Ascervon delivers to clients. Free, with the source. Drag the glass:
            it is one of them.
          </p>
          <nav aria-label="Start here" className={s.heroPaths}>
            <Link href="/preview/labs/explore">Explore the gallery</Link>
            <Link href="/preview/labs/collections">Collections</Link>
            <Link href="/preview/labs/explore?view=index">Index</Link>
            <RandomExperiment className={s.heroRandom} />
          </nav>
        </div>
      </div>
    </section>
  );
}
