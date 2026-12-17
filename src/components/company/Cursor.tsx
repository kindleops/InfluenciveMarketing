"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import s from "./parts.module.css";

/*
 * A pointer that travels to a named target inside a scene and, when asked,
 * clicks it. Targets are elements with data-at="name". The scene says where
 * the pointer is on each beat; the pointer eases there. Hidden while the
 * target is null, on touch-sized screens and under reduced motion.
 */
export function Cursor({ scene, at, click }: { scene: RefObject<HTMLElement | null>; at: string | null; click?: boolean }) {
  const el = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const root = scene.current;
    const cur = el.current;
    if (!root || !cur) return;
    if (!at) {
      cur.removeAttribute("data-on");
      return;
    }
    const t = root.querySelector<HTMLElement>(`[data-at="${at}"]`);
    if (!t) return;
    const R = root.getBoundingClientRect();
    const r = t.getBoundingClientRect();
    const k = R.width / Math.max(1, root.offsetWidth);
    const x = (r.left - R.left) / k + Math.min(r.width / k / 2, 48);
    const y = (r.top - R.top) / k + (r.height / k) * 0.56;
    if (!cur.hasAttribute("data-on")) {
      // Arrive from just below the target rather than from the corner.
      cur.style.transition = "none";
      cur.style.transform = `translate(${x + 40}px, ${y + 60}px)`;
      void cur.offsetWidth;
      cur.style.transition = "";
    }
    cur.setAttribute("data-on", "");
    cur.style.transform = `translate(${x}px, ${y}px)`;
    if (click) {
      const id = window.setTimeout(() => {
        cur.removeAttribute("data-click");
        void cur.offsetWidth;
        cur.setAttribute("data-click", "");
      }, 520);
      return () => window.clearTimeout(id);
    }
  }, [scene, at, click]);
  return (
    <span ref={el} className={s.cursor} aria-hidden="true">
      <svg width="18" height="22" viewBox="0 0 18 22">
        <path d="M1.5 1.5v16.2l4.3-4 2.8 6.6 2.9-1.3-2.8-6.4h5.9L1.5 1.5Z" fill="#fff" stroke="#111" strokeWidth="1.3" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
