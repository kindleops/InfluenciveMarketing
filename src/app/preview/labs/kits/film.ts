"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";

/* Scroll-driven films for the brand launches (Fenwright, Halvarre).

   A film is a tall section with a sticky stage ([data-stage]) holding its
   shots ([data-shot], in order). As the section scrolls past, each shot gets
   two custom properties on its own element:
     --t  its own progress, 0 to 1, while it is the current shot;
     --o  its opacity, cross-fading into the next shot around each cut.
   Everything that moves is written in CSS from those two numbers, so a shot
   is a still at any --t, and the reduced-motion stills are the same shots
   with --t fixed by CSS. Nothing plays by itself and nothing is pinned to
   the wheel: the page scrolls normally and the film follows it.

   Each shot holds for most of its scroll range; the change to the next is
   short (FADE of a shot's range either side of the cut), so at most two
   shots are ever on screen. "fade" cross-fades the two; "wipe" keeps the
   outgoing shot whole while the incoming one is revealed over it (its CSS
   reads --o as the wipe position). When scrolling stops inside a change,
   the hook finishes it in the direction of travel, so a film never rests
   mid-blend.

   Under prefers-reduced-motion the hook writes nothing (and removes what it
   wrote), and the film's CSS lays the shots out as designed stills. */

const FADE = 0.07;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

export type Film = {
  /** The shot nearest the reading position. */
  active: number;
  /** True on tall, narrow screens: the shots use their phone framing. */
  portrait: boolean;
  /** Scrolls to the middle of a shot (or shows it, in stills). */
  jump: (i: number) => void;
};

export function useFilm(ref: RefObject<HTMLElement | null>, shots: number, mode: "fade" | "wipe" = "fade"): Film {
  const [active, setActive] = useState(0);
  const [portrait, setPortrait] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const tall = window.matchMedia("(max-aspect-ratio: 4/5)");
    const frames = () => Array.from(el.querySelectorAll<HTMLElement>("[data-shot]"));
    let raf = 0;
    let idle = 0;
    let lastY = window.scrollY;
    let dir = 1;

    const clear = () => {
      for (const f of frames()) {
        f.style.removeProperty("--t");
        f.style.removeProperty("--o");
      }
      el.style.removeProperty("--p");
    };

    const update = () => {
      raf = 0;
      if (reduce.matches) return;
      const stage = el.querySelector<HTMLElement>("[data-stage]");
      if (!stage) return;
      const r = el.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(stage).top) || 0;
      const total = Math.max(1, r.height - stage.offsetHeight);
      const p = clamp((top - r.top) / total);
      const x = p * shots;
      el.style.setProperty("--p", p.toFixed(4));
      frames().forEach((f, i) => {
        const fadeIn = i === 0 ? 1 : clamp((x - (i - FADE)) / (2 * FADE));
        // A wiped-out shot stays whole until the next one has covered it.
        const fadeOut = i === shots - 1 ? 1 : mode === "wipe" ? (x < i + 1 + FADE ? 1 : 0) : clamp((i + 1 + FADE - x) / (2 * FADE));
        f.style.setProperty("--t", clamp(x - i).toFixed(4));
        f.style.setProperty("--o", Math.min(fadeIn, fadeOut).toFixed(3));
      });
      setActive(Math.min(shots - 1, Math.max(0, Math.round(x - 0.5))));
    };
    /** After scrolling stops inside a change, finish the change the way the reader was going. */
    const settle = () => {
      idle = 0;
      if (reduce.matches) return;
      const stage = el.querySelector<HTMLElement>("[data-stage]");
      if (!stage) return;
      const r = el.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(stage).top) || 0;
      const total = Math.max(1, r.height - stage.offsetHeight);
      const x = clamp((top - r.top) / total) * shots;
      const cut = Math.round(x);
      if (cut <= 0 || cut >= shots || Math.abs(x - cut) >= FADE) return;
      const goal = cut + (dir > 0 ? FADE + 0.01 : -FADE - 0.01);
      window.scrollTo({ top: window.scrollY + ((goal - x) / shots) * total, behavior: "smooth" });
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
      const y = window.scrollY;
      if (y !== lastY) dir = y > lastY ? 1 : -1;
      lastY = y;
      if (idle) clearTimeout(idle);
      idle = window.setTimeout(settle, 180);
    };
    const onPref = () => {
      if (reduce.matches) clear();
      else schedule();
    };
    const onShape = () => {
      setPortrait(tall.matches);
      schedule();
    };

    onShape();
    onPref();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduce.addEventListener("change", onPref);
    tall.addEventListener("change", onShape);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (idle) clearTimeout(idle);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduce.removeEventListener("change", onPref);
      tall.removeEventListener("change", onShape);
    };
  }, [ref, shots, mode]);

  const jump = useCallback(
    (i: number) => {
      const el = ref.current;
      if (!el) return;
      const shot = el.querySelectorAll<HTMLElement>("[data-shot]")[i];
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        shot?.scrollIntoView({ block: "start" });
        return;
      }
      const stage = el.querySelector<HTMLElement>("[data-stage]");
      if (!stage) return;
      const r = el.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(stage).top) || 0;
      const total = Math.max(1, r.height - stage.offsetHeight);
      const want = top - ((i + 0.5) / shots) * total;
      window.scrollTo({ top: window.scrollY + r.top - want, behavior: "smooth" });
    },
    [ref, shots],
  );

  return { active, portrait, jump };
}
