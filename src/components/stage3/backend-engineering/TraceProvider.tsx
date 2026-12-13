"use client";

import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CONSTRUCT_MS, Engine } from "./engine";
import s from "./trace.module.css";

const Ctx = createContext<Engine | null>(null);

export function useEngine(): Engine {
  const e = useContext(Ctx);
  if (!e) throw new Error("useEngine outside TraceProvider");
  return e;
}

/** Subscribe to a primitive (or stable reference) derived from the engine. */
export function useTrace<T>(select: (e: Engine) => T): T {
  const e = useEngine();
  return useSyncExternalStore(
    e.subscribe,
    () => select(e),
    () => select(e),
  );
}

/** Run a DOM-writing callback on every frame (and once on mount). */
export function useFrame(fn: (e: Engine) => void) {
  const e = useEngine();
  const ref = useRef(fn);
  useEffect(() => {
    ref.current = fn;
  });
  useEffect(() => e.onFrame((x) => ref.current(x)), [e]);
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Wraps the opening drawing and the instrument so both read one clock. The
 * clock pauses when the tab is hidden or the region is off screen, and does
 * not autoplay under reduced motion (the finished state is shown instead).
 */
export function TraceProvider({ children }: { children: React.ReactNode }) {
  const [engine] = useState(() => new Engine());
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const write = (e: Engine) => el.style.setProperty("--t", String(e.t));
    const off = engine.onFrame(write);
    // The clock runs only while the drawing or the instrument is on screen.
    const live = new Map<Element, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) live.set(entry.target, entry.isIntersecting);
        engine.setOnscreen([...live.values()].some(Boolean));
      },
      { rootMargin: "80px" },
    );
    el.querySelectorAll("[data-trace-live]").forEach((n) => io.observe(n));
    const vis = () => engine.setVisibility(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", vis);
    if (prefersReducedMotion()) {
      engine.settleAtEnd();
    } else {
      engine.start(CONSTRUCT_MS);
    }
    return () => {
      off();
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
      engine.dispose();
    };
  }, [engine]);

  return (
    <Ctx.Provider value={engine}>
      <div ref={root} className={s.root} style={{ ["--t" as string]: String(engine.t) }}>
        {children}
      </div>
    </Ctx.Provider>
  );
}
