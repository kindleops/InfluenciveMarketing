"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import s from "./premium.module.css";

/*
 * The premium layer's client pieces. See premium.module.css.
 */

/** A product frame with a travelling edge light, a bloom and a pointer highlight. */
export function GlowFrame({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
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

/**
 * The hero backdrop: grid fading from the middle, light behind the product.
 * `lightLeft` (optional) moves the light off centre, for a hero whose product
 * sits to one side; the default is the middle. `strength` (0–1, optional)
 * dims the light and the grid for heroes whose headline sits beside it, such as reading pages.
 */
export function Backdrop({ lightTop, lightLeft, strength }: { lightTop?: string; lightLeft?: string; strength?: number }) {
  const style = {
    ...(lightTop ? { "--pm-light-top": lightTop } : {}),
    // The same height on a phone, as a length: headings there run to about 66rem.
    ...(lightTop?.endsWith("%") ? { "--pm-light-phone": `${((parseFloat(lightTop) / 100) * 66).toFixed(1)}rem` } : {}),
    ...(lightLeft ? { "--pm-light-left": lightLeft } : {}),
    ...(strength !== undefined ? { "--pm-light-opacity": strength } : {}),
  } as CSSProperties;
  return (
    <div
      aria-hidden
      className={s.backdrop}
      style={Object.keys(style).length ? style : undefined}
    />
  );
}
