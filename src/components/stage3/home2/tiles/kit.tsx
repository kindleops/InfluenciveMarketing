"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useTimeline, type Beat } from "../live/hooks";
import k from "./kit.module.css";

/*
 * Small shared kit for the tile and safeguard demos (owned by "tiles").
 *
 * A section registers ONE living demo with the page scheduler (useLive) and
 * shares its `active` flag through LiveCtx. Each small demo inside it then
 * runs only while it is itself on screen (useInView), so a bento of six
 * light demos counts as one slot in the page's budget of running demos, and
 * the cells scrolled off screen on a phone stay still.
 */

export type Live = { active: boolean; reduced: boolean };
export const LiveCtx = createContext<Live>({ active: false, reduced: true });

/** True while at least `floor` of the element (or of the viewport, if taller) is visible. */
export function useInView<T extends Element = HTMLDivElement>(floor = 0.4) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        const base = Math.min(e.boundingClientRect.height || 1, window.innerHeight || 1);
        setInView(e.isIntersecting && e.intersectionRect.height / base >= floor);
      },
      { threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [floor]);
  return { ref, inView };
}

/** A timeline that plays only while the section is live and this demo is on screen. */
export function useDemo<T extends Element = HTMLDivElement>(beats: readonly Beat[], o: { still?: number; hold?: number; fps?: number } = {}) {
  const live = useContext(LiveCtx);
  const { ref, inView } = useInView<T>();
  const tl = useTimeline(beats, { active: live.active && inView, reduced: live.reduced, hold: o.hold ?? 2.6, still: o.still, fps: o.fps ?? 30 });
  return { ref, tl, on: live.active && inView, reduced: live.reduced };
}

export type TL = ReturnType<typeof useTimeline>;

/** Clamp to 0..1. */
export const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
/** Linear interpolation. */
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** The first n characters of a string, n driven by progress. */
export const typed = (s: string, t: number) => s.slice(0, Math.round(s.length * c01(t)));
/** Before, at or after beat k, for data-state attributes. */
export const st = (i: number, k: number) => (i > k ? "done" : i === k ? "now" : "next");

/**
 * The caption and segmented stepper under a demo. Each segment is a real
 * button that jumps to the end of its beat; the current one fills as it
 * plays. Under reduced motion play is hidden and the segments are the way
 * through. The caption is not a live region: it changes during playback.
 */
export function Stepper({ label, steps, tl, compact }: { label: string; steps: readonly string[]; tl: TL; compact?: boolean }) {
  const { i, p } = tl;
  return (
    <div className={k.stepper} data-compact={compact || undefined}>
      <p className={k.cap}>
        <span className={k.capN}>{String(i + 1).padStart(2, "0")}</span>
        <span className={k.capT}>{steps[i]}</span>
      </p>
      <div className={k.row} role="group" aria-label={`${label}: steps`}>
        {tl.canPlay ? (
          <button type="button" className={k.btn} onClick={tl.toggle} aria-label={tl.playing ? `Pause ${label}` : `Play ${label}`} aria-pressed={!tl.playing}>
            {tl.playing ? (
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 3.5v9M10.5 3.5v9" /></svg>
            ) : (
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.2v9.6L12.6 8z" data-fill="" /></svg>
            )}
          </button>
        ) : null}
        <ol className={k.segs}>
          {steps.map((s, j) => (
            <li key={j}>
              <button type="button" className={k.seg} onClick={() => tl.go(j)} aria-label={`Step ${j + 1} of ${steps.length}: ${s}`} aria-current={j === i ? "step" : undefined}>
                <span className={k.track}>
                  <span className={k.fill} style={{ transform: `scaleX(${j < i ? 1 : j === i ? p : 0})` }} />
                </span>
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className={k.btn} onClick={tl.replay} aria-label={`Replay ${label} from the start`} hidden={!tl.canPlay}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8a4.5 4.5 0 1 0 1.4-3.3M3.5 2.5v2.6h2.6" /></svg>
        </button>
      </div>
    </div>
  );
}

/** Visually hidden text for screen readers. */
export function SR({ children }: { children: React.ReactNode }) {
  return <span className={k.sr}>{children}</span>;
}

/** A tick, a cross or a spinner, drawn small. */
export function Mark({ state }: { state: "ok" | "fail" | "run" | "wait" | "idle" }) {
  return <span className={k.mark} data-s={state} aria-hidden="true" />;
}
