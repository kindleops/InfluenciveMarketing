"use client";

import { useEffect } from "react";
import { isFinePointer, prefersReducedMotion } from "@/lib/motion";

/**
 * Site-wide, delegated pointer interactions. A single pointermove listener
 * drives every opt-in behavior, so components stay server-rendered:
 *
 *   [data-pointer-light]  sets --mx / --my (percent): the light on a surface
 *   [data-tilt]           sets --rx / --ry (deg): a very small shift of perspective
 *   [data-magnetic]       sets --tx / --ty (px): a button leans toward the pointer
 *
 * Only active on fine pointers. Leaning and tilting stop for reduced motion;
 * light is kept, because it is not movement. The pointer itself is the
 * reader's own: nothing follows it across the page.
 */
export function InteractionLayer() {
  useEffect(() => {
    if (!isFinePointer()) return;
    const reduced = prefersReducedMotion();
    let raf = 0;
    let pending: PointerEvent | null = null;
    let magnet: HTMLElement | null = null;
    let tilted: HTMLElement | null = null;

    const rest = () => {
      if (magnet) {
        magnet.style.setProperty("--tx", "0px");
        magnet.style.setProperty("--ty", "0px");
        magnet.removeAttribute("data-magnet-active");
      }
      if (tilted) {
        tilted.style.setProperty("--rx", "0deg");
        tilted.style.setProperty("--ry", "0deg");
      }
      magnet = tilted = null;
    };

    const process = (e: PointerEvent) => {
      if (!(e.target instanceof Element)) return;
      const t = e.target;
      const lit = t.closest<HTMLElement>("[data-pointer-light]");
      if (lit) {
        const r = lit.getBoundingClientRect();
        lit.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
        lit.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
      }
      if (reduced) return;
      const nextTilt = t.closest<HTMLElement>("[data-tilt]");
      const nextMagnet = t.closest<HTMLElement>("[data-magnetic]");
      if (nextTilt !== tilted || nextMagnet !== magnet) rest();
      tilted = nextTilt;
      magnet = nextMagnet;
      if (tilted) {
        const r = tilted.getBoundingClientRect();
        const strength = Number(tilted.dataset.tilt) || 3;
        tilted.style.setProperty("--rx", `${(-((e.clientY - r.top) / r.height - 0.5) * strength).toFixed(2)}deg`);
        tilted.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width - 0.5) * strength).toFixed(2)}deg`);
      }
      if (magnet) {
        const r = magnet.getBoundingClientRect();
        magnet.style.setProperty("--tx", `${((e.clientX - (r.left + r.width / 2)) * 0.045).toFixed(1)}px`);
        magnet.style.setProperty("--ty", `${((e.clientY - (r.top + r.height / 2)) * 0.08).toFixed(1)}px`);
        magnet.setAttribute("data-magnet-active", "");
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pending = e;
      raf ||= requestAnimationFrame(() => {
        raf = 0;
        if (pending) process(pending);
        pending = null;
      });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", rest);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", rest);
    };
  }, []);

  return null;
}
