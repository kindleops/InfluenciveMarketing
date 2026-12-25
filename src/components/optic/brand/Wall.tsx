"use client";

import { useCallback, useEffect, useRef, type PointerEvent } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { byHand } from "../film";
import { Lamp } from "./Lamp";
import { Photo } from "./Photo";
import { WALL, developed } from "./shots";
import s from "./brand.module.css";

/*
 * Photograph 2. Five lamps were photographed along the wall, from the far
 * left to the far right; `--brand-lamp` runs 0 to 4 through them and each picture is
 * as bright as `--brand-lamp` is near it, so one lamp seems to be carried across and
 * the glaze answers.
 *
 *   pointer    the lamp is held over the picture and follows it
 *   finger     the lamp crosses as the page scrolls; a drag takes hold of it
 *   keyboard   the rail beside the words, a native range
 *
 * On a wide screen it crosses once by itself when it is first seen. Reduced
 * motion, and a reader who is already here when the script arrives, find it
 * where it reads best, and every control still works.
 */
const PLACES = ["far left", "left", "center", "right", "far right"];
const LAMPS = PLACES.length;
const REST = 2.7;
const place = (at: number) => PLACES[Math.round(at)];

export function Wall({ alt, children }: { alt: string; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLInputElement>(null);
  const held = useRef(false);

  const put = useCallback((at: number, ms = 260) => {
    const el = root.current;
    if (!el) return;
    const v = Math.max(0, Math.min(LAMPS - 1, at));
    el.style.setProperty("--brand-lamp", v.toFixed(3));
    el.style.setProperty("--glide", `${ms}ms`);
    if (rail.current) {
      rail.current.value = String(v);
      rail.current.setAttribute("aria-valuetext", place(v));
    }
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    if (!window.matchMedia("(hover: none)").matches) {
      const timers: number[] = [];
      let gone = false;
      let ready = false;
      const step = (at: number, ms: number, wait: number) => timers.push(window.setTimeout(() => !held.current && put(at, ms), wait));
      const io = new IntersectionObserver(
        ([e]) => {
          if (!ready) {
            if (e.isIntersecting) return io.disconnect();
            ready = true;
            return put(0, 0);
          }
          if (e.intersectionRatio < 0.5) return;
          io.disconnect();
          developed(el).then(() => {
            if (gone) return;
            step(LAMPS - 1, 2600, 350);
            step(REST, 1300, 3000);
          });
        },
        { threshold: [0, 0.5, 1] },
      );
      io.observe(el);
      return () => {
        gone = true;
        io.disconnect();
        timers.forEach(window.clearTimeout);
      };
    }
    let raf = 0;
    const follow = () => {
      raf = 0;
      if (held.current) return;
      const r = el.getBoundingClientRect();
      const through = (window.innerHeight - r.top) / (window.innerHeight + r.height);
      if (through > -0.2 && through < 1.2) put(((through - 0.18) / 0.64) * (LAMPS - 1), 200);
    };
    const onScroll = () => {
      raf ||= requestAnimationFrame(follow);
    };
    follow();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [put]);

  const carry = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" && !e.buttons) return;
    if (e.pointerType === "mouse" && e.type === "pointermove" && !byHand(e)) return;
    if (e.target instanceof HTMLInputElement) return;
    held.current = true;
    const r = e.currentTarget.getBoundingClientRect();
    put(((e.clientX - r.left) / r.width) * (LAMPS - 1), 260);
  };
  const drop = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") held.current = false;
  };

  return (
    <div ref={root} className={s.wall} data-light-stage="wall" onPointerMove={carry} onPointerDown={carry} onPointerUp={drop} onPointerCancel={drop}>
      <div className={s.picture}>
        <Photo shot={WALL} alt={alt} />
        {Array.from({ length: LAMPS }, (_, i) => (
          <div key={i} className={s.light} style={{ "--n": i } as React.CSSProperties}>
            <Photo shot={WALL} light={String(i + 1)} />
          </div>
        ))}
      </div>
      {children}
      <Lamp
        ref={rail}
        label="Light"
        min={0}
        max={LAMPS - 1}
        step={0.1}
        defaultValue={REST}
        aria-valuetext={place(REST)}
        onChange={(e) => {
          held.current = true;
          put(+e.target.value, 260);
        }}
      />
    </div>
  );
}
