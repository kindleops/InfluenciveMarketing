"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import s from "./plate.module.css";

/*
 * A plate: the figure a reading page opens on, drawn in code for that page's
 * subject. Every plate has two complete states. The server renders the first
 * ("a": the problem, the raw input, the page before), so the figure means
 * something before any script runs. When it comes into view it moves once to
 * the second ("b": sorted, routed, computed), which takes about a second and
 * a half, then rests. Reduced motion shows the second state straight away. A
 * replay control runs it again; nothing loops.
 *
 * Plates that are plain markup animate from CSS keyed on [data-phase]; plates
 * with their own controls read the phase from context.
 */

export type Phase = "a" | "r" | "b";

const PhaseContext = createContext<Phase>("a");
export const usePhase = () => useContext(PhaseContext);

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Plate({
  label,
  caption,
  children,
  delay = 450,
  bare = false,
  className,
}: {
  /** The accessible name of the figure. */
  label: string;
  /** One line under the figure. */
  caption?: ReactNode;
  children: ReactNode;
  /** How long the first state holds once seen, in ms. */
  delay?: number;
  /** No replay control and no caption: a picture on an index page, already at rest. */
  bare?: boolean;
  className?: string;
}) {
  const root = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState<Phase>(bare ? "b" : "a");
  const timer = useRef(0);

  const run = useCallback(
    (from: "a" | "r") => {
      window.clearTimeout(timer.current);
      setPhase(from);
      const play = () => (timer.current = window.setTimeout(() => setPhase("b"), delay));
      // A replay snaps back without transitions, shows the first state, then plays.
      if (from === "r") timer.current = window.setTimeout(() => (setPhase("a"), play()), 60);
      else play();
    },
    [delay],
  );

  useEffect(() => {
    if (bare) return;
    const el = root.current;
    if (!el) return;
    if (reduced()) {
      const raf = requestAnimationFrame(() => setPhase("b"));
      return () => cancelAnimationFrame(raf);
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        run("a");
      },
      // A plate is as wide as the page and often taller than what is left of the
      // first screen: its head coming up past the lower edge is enough.
      { rootMargin: "0px 0px -4% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer.current);
    };
  }, [bare, run]);

  return (
    <PhaseContext.Provider value={phase}>
      <figure ref={root} className={[s.plate, className].filter(Boolean).join(" ")} data-plate="" data-phase={phase} aria-label={label}>
        <div className={s.drawing}>{children}</div>
        {!bare && (
          <figcaption className={s.caption}>
            <span>{caption}</span>
            <button type="button" className={s.replay} onClick={() => run("r")} disabled={phase !== "b"} aria-label={`Replay: ${label}`}>
              <svg width="16" height="16" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M2.4 7a4.6 4.6 0 1 0 1.5-3.4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                <path d="M3.6 1.2v2.9h2.9" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </figcaption>
        )}
      </figure>
    </PhaseContext.Provider>
  );
}
