"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { draw, type Cut, type Kind, type Shape } from "./marks";

export const still = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Is the element on or near the screen? True before script, so the server's page is complete. */
export function useNear(ref: RefObject<HTMLElement | null>, margin = "120px 0px") {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setNear(!!e?.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return near;
}

/**
 * A choice made before the script arrived is kept: the browser has already
 * checked that radio, so take its value instead of leaving the page and the
 * control telling two stories.
 */
export function useEarlyChoice(ref: RefObject<HTMLElement | null>, value: string, set: (v: string) => void) {
  const first = useRef({ value, set });
  useEffect(() => {
    const picked = ref.current?.querySelector<HTMLInputElement>("input[type=radio]:checked")?.value;
    if (picked && picked !== first.current.value) first.current.set(picked);
  }, [ref]);
}

const ease = (t: number) => 1 - (1 - t) ** 3;
const mix = (a: Record<string, number>, b: Record<string, number>, t: number) => Object.fromEntries(Object.keys(b).map((k) => [k, (a[k] ?? b[k]) + (b[k] - (a[k] ?? b[k])) * t]));

type Numbers = Record<string, number>;

/**
 * Numbers that travel to their next value. A change of `key` (another
 * identity) arrives at once, as does any change off screen or with reduced
 * motion.
 */
export function useTween<T extends object>(to: T, key: string, live: boolean, ms = 520): T {
  const [now, setNow] = useState<{ key: string; v: T } | null>(null);
  const from = useRef<{ key: string; v: T }>({ key, v: to });
  const sig = JSON.stringify(to);
  useEffect(() => {
    const target = JSON.parse(sig) as T;
    const a = from.current;
    if (!live || still() || a.key !== key || JSON.stringify(a.v) === sig) {
      from.current = { key, v: target };
      const raf = requestAnimationFrame(() => setNow(null));
      return () => cancelAnimationFrame(raf);
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const u = Math.min(1, Math.max(0, (t - t0) / ms));
      const v = u >= 1 ? target : (mix(a.v as Numbers, target as Numbers, ease(u)) as T);
      from.current = { key, v };
      setNow(u >= 1 ? null : { key, v });
      if (u < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [sig, key, live, ms]);
  return now && now.key === key ? now.v : to;
}

/** The mark drawn at 16 by 16 device pixels, as a browser would. */
export function useRaster(kind: Kind, shape: Shape, cut: Cut, fill: string, on: string, live: boolean) {
  const [url, setUrl] = useState<string>();
  const sig = JSON.stringify(shape);
  useEffect(() => {
    if (!live) return;
    const timer = setTimeout(() => {
      const c = document.createElement("canvas");
      c.width = c.height = 16;
      const x = c.getContext("2d");
      if (!x) return;
      x.fillStyle = on;
      x.fillRect(0, 0, 16, 16);
      x.fillStyle = fill;
      for (const p of draw(kind, JSON.parse(sig) as Shape, cut)) {
        const m = new DOMMatrix().scale(0.16);
        const at = /translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+) ([-\d.]+) ([-\d.]+)\)/.exec(p.at ?? "");
        if (at) {
          const [tx, ty, r, cx, cy] = at.slice(1).map(Number);
          m.translateSelf(tx, ty).translateSelf(cx, cy).rotateSelf(r).translateSelf(-cx, -cy);
        }
        const path = new Path2D();
        path.addPath(new Path2D(p.d), m);
        x.fill(path);
      }
      setUrl(c.toDataURL());
    }, 60);
    return () => clearTimeout(timer);
  }, [kind, sig, cut, fill, on, live]);
  return url;
}
