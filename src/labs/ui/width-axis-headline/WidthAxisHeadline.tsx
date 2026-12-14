"use client";

/*
 * Width-axis headline · Ascervon UI · MIT licence · Copyright (c) 2026 Ascervon
 *
 * A headline that animates the typeface's own axes (width and weight) letter
 * by letter, instead of opacity and position. Needs a variable font with a
 * `wdth` axis (for example Archivo, SIL OFL 1.1).
 *
 * - No layout shift: every letter's box is held at its final setting by an
 *   invisible copy; the visible glyph changes inside that box.
 * - Content first: the server renders the final setting. It only animates when
 *   the headline is off screen at load (then it plays on entry) or when
 *   `play()` is requested through `replayKey`. Nothing is hidden waiting for
 *   script.
 * - Wave: a slow swell travels through the line, each letter easing from its
 *   final setting towards the start setting and back, inside its reserved
 *   box, so the line never reflows. CSS only, no script per frame.
 * - Pointer: letters near the pointer widen (and, with `peakWeight`, gain
 *   weight). Distances are measured from where each letter rests, read once
 *   and again only after a resize, scroll or font load, so moving the
 *   pointer never forces layout. The pointer is followed across the page
 *   within `pointerReach` letter-heights, so stacked lines respond together.
 * - Reduced motion: the final setting, always; pointer and wave are off.
 * - Screen readers hear the line once: the plain text is in a visually
 *   hidden span and the animated letters are `aria-hidden`. (An aria-label
 *   would be ignored, or prohibited, on paragraphs and other text elements.)
 */

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ElementType } from "react";
import { prefersReducedMotion as prefersReduced } from "@/labs/lib/ascervon-motion";
import s from "./width-axis-headline.module.css";

export type AxisSetting = { width: number; weight: number };

export type WidthAxisHeadlineProps = {
  text: string;
  as?: ElementType;
  /** Where the letters start. */
  from?: AxisSetting;
  /** Where the letters settle (and the layout is reserved for). */
  to?: AxisSetting;
  /** "enter": play once when scrolled into view. "pointer": letters near the pointer widen. "wave": a slow swell travels through the line. "none": static. */
  trigger?: "enter" | "pointer" | "wave" | "none";
  /** Delay between letters, ms. */
  stagger?: number;
  /** Duration per letter, ms. */
  duration?: number;
  /**
   * Entry curve: any CSS easing function, such as cubic-bezier(…) or
   * linear(…). Defaults to cubic-bezier(0.16, 1, 0.3, 1). A value the
   * browser cannot parse makes the entry jump straight to the final setting.
   */
  easing?: string;
  /** Width a letter reaches directly under the pointer (pointer mode). */
  peakWidth?: number;
  /** Weight a letter reaches directly under the pointer (pointer mode). Defaults to the final weight. */
  peakWeight?: number;
  /** How far the pointer reaches, in letter-heights (pointer mode). */
  pointerReach?: number;
  /** One full swell, ms (wave mode). */
  wavePeriod?: number;
  /** How far each letter travels from the final setting towards the start setting, 0 to 1 (wave mode). */
  waveDepth?: number;
  /** Swells before the wave comes to rest (wave mode). Default 1. "infinite" keeps it going: give the page a pause control (WCAG 2.2.2). */
  waveRepeat?: number | "infinite";
  /** Change this value to replay the entry animation. */
  replayKey?: number;
  /** Render the reduced-motion state regardless of the visitor's setting (for previews). */
  forceReducedMotion?: boolean;
  className?: string;
};

type State = "set" | "from" | "play";

export function WidthAxisHeadline({
  text,
  as: Tag = "h2",
  from = { width: 62, weight: 200 },
  to = { width: 112, weight: 760 },
  trigger = "enter",
  stagger = 28,
  duration = 900,
  easing = "cubic-bezier(0.16, 1, 0.3, 1)",
  peakWidth = 125,
  peakWeight,
  pointerReach = 2.2,
  wavePeriod = 2600,
  waveDepth = 0.7,
  waveRepeat = 1,
  replayKey = 0,
  forceReducedMotion = false,
  className,
}: WidthAxisHeadlineProps) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<State>("set");

  // Words keep their letters together so the line wraps between words only.
  const words = useMemo(() => {
    let i = 0;
    return text.split(/(\s+)/).map((part) =>
      /^\s+$/.test(part) ? { space: true as const, part } : { space: false as const, letters: Array.from(part).map((ch) => ({ ch, i: i++ })) },
    );
  }, [text]);
  const count = useMemo(() => Array.from(text.replace(/\s+/g, "")).length, [text]);

  // Entry: only when the headline starts off screen, so nothing visible jumps.
  useEffect(() => {
    const el = ref.current;
    if (!el || trigger !== "enter" || forceReducedMotion || prefersReduced()) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) return;
    setState("from");
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        requestAnimationFrame(() => setState("play"));
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [trigger, forceReducedMotion]);

  // Replay on request: jump to the start setting, then play on the next frame.
  useEffect(() => {
    if (replayKey === 0 || forceReducedMotion || prefersReduced()) return;
    // Start setting on one frame, play from the next, so the transition has a start.
    let raf = requestAnimationFrame(() => {
      setState("from");
      raf = requestAnimationFrame(() => {
        raf = requestAnimationFrame(() => setState("play"));
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [replayKey, forceReducedMotion]);

  // Pointer: letters near the pointer widen. Writes CSS variables, never React state.
  useEffect(() => {
    const el = ref.current;
    if (!el || trigger !== "pointer" || forceReducedMotion || prefersReduced()) return;
    const glyphs = Array.from(el.querySelectorAll<HTMLElement>("[data-glyph]"));
    let rest: { x: number; y: number; h: number }[] = [];
    let box = { l: 0, t: 0, r: 0, b: 0 };
    let stale = true;
    let raf = 0;
    let x = -1e5;
    let y = -1e5;
    let lit = false;
    // Where each letter rests, in page coordinates; read only when stale.
    const measure = () => {
      const sx = window.scrollX;
      const sy = window.scrollY;
      rest = glyphs.map((g) => {
        const b = g.getBoundingClientRect();
        return { x: b.left + b.width / 2 + sx, y: b.top + b.height / 2 + sy, h: b.height };
      });
      const r = el.getBoundingClientRect();
      const reach = Math.max(...rest.map((g) => g.h), 1) * pointerReach;
      box = { l: r.left + sx - reach, t: r.top + sy - reach, r: r.right + sx + reach, b: r.bottom + sy + reach };
      stale = false;
    };
    const paint = () => {
      raf = 0;
      if (stale && !lit) measure();
      const px = x + window.scrollX;
      const py = y + window.scrollY;
      const near = px > box.l && px < box.r && py > box.t && py < box.b;
      if (!near && !lit) return;
      lit = near;
      glyphs.forEach((g, i) => {
        const at = rest[i];
        const p = near && at ? Math.max(0, 1 - Math.hypot(at.x - px, at.y - py) / (at.h * pointerReach)) : 0;
        g.style.setProperty("--p", (p * p * (3 - 2 * p)).toFixed(3));
      });
    };
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const leave = () => {
      x = -1e5;
      y = -1e5;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const dirty = () => {
      stale = true;
    };
    const ro = new ResizeObserver(dirty);
    ro.observe(el);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("scroll", dirty, { passive: true, capture: true });
    document.fonts?.addEventListener?.("loadingdone", dirty);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("scroll", dirty, { capture: true });
      document.fonts?.removeEventListener?.("loadingdone", dirty);
      for (const g of glyphs) g.style.removeProperty("--p");
    };
  }, [trigger, forceReducedMotion, text, pointerReach]);

  const style = {
    "--w-from": from.width,
    "--g-from": from.weight,
    "--w-to": to.width,
    "--g-to": to.weight,
    "--w-peak": peakWidth,
    "--g-peak": peakWeight ?? to.weight,
    "--period": `${wavePeriod}ms`,
    "--depth": Math.min(1, Math.max(0, waveDepth)),
    "--repeat": waveRepeat === "infinite" ? "infinite" : String(Math.max(1, Math.round(waveRepeat))),
    "--stagger": `${stagger}ms`,
    "--dur": `${duration}ms`,
    "--count": count,
    "--ease": easing,
  } as CSSProperties;

  return (
    <Tag
      ref={ref}
      className={[s.root, className].filter(Boolean).join(" ")}
      data-state={state}
      data-trigger={trigger}
      data-reduced={forceReducedMotion ? "" : undefined}
      style={style}
    >
      <span className={s.sr}>{text}</span>
      {words.map((w, k) =>
        w.space ? (
          <span key={k} aria-hidden="true">{" "}</span>
        ) : (
          <span key={k} className={s.word} aria-hidden="true">
            {w.letters.map(({ ch, i }) => (
              <span key={i} className={s.cell} style={{ "--i": i } as CSSProperties}>
                <span className={s.ghost}>{ch}</span>
                <span className={s.glyph} data-glyph="">{ch}</span>
              </span>
            ))}
          </span>
        ),
      )}
    </Tag>
  );
}
