"use client";

import { useEffect, useRef, type ReactNode } from "react";
import s from "./premium.module.css";

/*
 * The premium layer's client pieces. See premium.module.css.
 */

/**
 * The frame of the home page's hero: a light that travels its edge, a bloom
 * under it and a highlight that follows the pointer. That hero is approved as
 * it is; every other product on the site stands on optic/Stage.
 */
export function GlowFrame({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(hover: none)").matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    };
    const on = () => el.style.setProperty("--pm-on", "1");
    const off = () => el.style.setProperty("--pm-on", "0");
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerenter", on);
    el.addEventListener("pointerleave", off);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerenter", on);
      el.removeEventListener("pointerleave", off);
    };
  }, []);
  return (
    <div ref={ref} className={`${s.frame} ${className ?? ""}`}>
      <span aria-hidden className={s.edge} />
      {children}
    </div>
  );
}

/**
 * Lights every [data-spot] card inside it under the pointer. One listener for
 * the whole scope; cards only need the attribute.
 */
export function PointerLight({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root || matchMedia("(hover: none)").matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        root.querySelectorAll<HTMLElement>("[data-spot]").forEach((el) => {
          const r = el.getBoundingClientRect();
          el.style.setProperty("--mx", `${e.clientX - r.left}px`);
          el.style.setProperty("--my", `${e.clientY - r.top}px`);
        });
      });
    };
    root.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(raf);
      root.removeEventListener("pointermove", move);
    };
  }, []);
  return (
    <div ref={ref} className={`${s.spotScope} ${className ?? ""}`}>
      {children}
    </div>
  );
}

/** The ground behind an opening: one key light from the upper left and its warm return, both still. */
export function Backdrop() {
  return <div aria-hidden className={s.backdrop} />;
}
