"use client";

import { useEffect, useRef, type ReactNode } from "react";
import t from "./table.module.css";

/*
 * The hero's working table: the creative review board is the top surface,
 * next round's printed proofs lie under it, and a warm studio lamp, up and to
 * the right, lights the table so the board's shadow falls on something.
 *
 * On a desktop with a fine pointer the two surfaces shift a few pixels
 * against each other as the pointer crosses the hero (the nearer one more),
 * so the table reads as depth rather than a picture of depth. The values are
 * written once per frame as two custom properties; the stylesheet does the
 * rest with transforms. Reduced motion, touch and no scripting: still.
 */
export function HeroTable({ children, proofs }: { children: ReactNode; proofs: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const hero = el?.closest("section");
    if (!el || !hero) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 960px)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let rect = hero.getBoundingClientRect();
    let raf = 0;
    let x = 0;
    let y = 0;
    const write = () => {
      raf = 0;
      el.style.setProperty("--mx", x.toFixed(3));
      el.style.setProperty("--my", y.toFixed(3));
    };
    const enter = () => (rect = hero.getBoundingClientRect());
    const move = (e: PointerEvent) => {
      x = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      y = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
      if (!raf) raf = requestAnimationFrame(write);
    };
    const leave = () => {
      x = 0;
      y = 0;
      if (!raf) raf = requestAnimationFrame(write);
    };
    hero.addEventListener("pointerenter", enter);
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      hero.removeEventListener("pointerenter", enter);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={root} className={t.table}>
      <div className={t.light} aria-hidden="true" />
      <div className={t.under} aria-hidden="true">
        {proofs}
      </div>
      <div className={t.top}>
        <div className={t.rise}>{children}</div>
      </div>
    </div>
  );
}
