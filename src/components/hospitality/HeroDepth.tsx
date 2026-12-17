"use client";

import { useEffect, useRef } from "react";

/*
 * A very slight parallax for the hospitality hero, on a desktop pointer only:
 * the booking card, nearest the eye, moves a few pixels with the pointer; the
 * evening light on the wall behind it moves less, the other way. It writes
 * two numbers (-1 to 1) to the hero as --hx and --hy; the stylesheet decides
 * what moves and how far. Nothing happens on touch, on narrow screens or with
 * reduced motion, and nothing moves until the pointer does. With the pointer
 * on the card nothing moves either, so a control never drifts under it.
 */
export function HeroDepth() {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const hero = marker.current?.parentElement;
    if (!hero) return;
    const fits = window.matchMedia("(pointer: fine) and (hover: hover) and (min-width: 1101px) and (prefers-reduced-motion: no-preference)");
    let goal = { x: 0, y: 0 };
    let now = { x: 0, y: 0 };
    let frame = 0;

    const paint = () => {
      // Eased towards the pointer, so the card drifts rather than follows.
      now = { x: now.x + (goal.x - now.x) * 0.08, y: now.y + (goal.y - now.y) * 0.08 };
      const done = Math.abs(goal.x - now.x) < 0.002 && Math.abs(goal.y - now.y) < 0.002;
      if (done) now = goal;
      hero.style.setProperty("--hx", now.x.toFixed(3));
      hero.style.setProperty("--hy", now.y.toFixed(3));
      frame = done ? 0 : requestAnimationFrame(paint);
    };
    const aim = (x: number, y: number) => {
      goal = { x, y };
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const move = (e: PointerEvent) => {
      if (!fits.matches || e.pointerType !== "mouse") return;
      // Over the card the visitor is aiming at its controls: it holds still where it is.
      if ((e.target as Element | null)?.closest?.("[data-card]")) {
        aim(now.x, now.y);
        return;
      }
      const r = hero.getBoundingClientRect();
      aim(Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)), Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1)));
    };
    const leave = () => aim(0, 0);

    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", leave);
    return () => {
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <span ref={marker} hidden />;
}
