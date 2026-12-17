"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/*
 * The company pages' demonstrations are short films: a run of beats, each
 * a state of the whole scene. The scene renders from the beat number, so
 * several windows can change on the same beat.
 *
 * `delays[i]` is how long beat i holds before beat i + 1. The film plays
 * once, when most of it is on screen, then rests on its last beat; the
 * visitor can pause, replay or jump. Under reduced motion it never plays:
 * it rests on the last beat and the controls still work.
 */

export const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export type Film = {
  /** The current beat. */
  beat: number;
  /** The last beat. */
  last: number;
  playing: boolean;
  /** Reduced motion: no playback, the final state. */
  still: boolean;
  ended: boolean;
  /** Attach to the element whose visibility starts the film. */
  ref: (el: HTMLElement | null) => void;
  /** Play, pause or replay. */
  toggle: () => void;
  /** Jump to a beat and keep playing from it (or rest there under reduced motion). */
  seek: (beat: number, play?: boolean) => void;
};

export function useFilm(delays: readonly number[], { threshold = 0.35 }: { threshold?: number } = {}): Film {
  const last = delays.length;
  const [beat, setBeat] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [still, setStill] = useState(false);
  const touched = useRef(false);
  const [node, setNode] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (!node) return;
    if (reduced()) {
      const raf = requestAnimationFrame(() => {
        setStill(true);
        if (!touched.current) setBeat(last);
      });
      return () => cancelAnimationFrame(raf);
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        if (!touched.current) setPlaying(true);
      },
      { threshold },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [node, last, threshold]);

  useEffect(() => {
    if (!playing) return;
    if (beat >= last) {
      const t = window.setTimeout(() => setPlaying(false), 0);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setBeat((b) => b + 1), delays[beat]);
    return () => window.clearTimeout(t);
  }, [beat, playing, last, delays]);

  const ended = !playing && beat >= last;
  const toggle = useCallback(() => {
    touched.current = true;
    if (playing) return setPlaying(false);
    if (beat >= last) setBeat(0);
    setPlaying(true);
  }, [playing, beat, last]);

  const seek = useCallback(
    (b: number, play = true) => {
      touched.current = true;
      setBeat(Math.max(0, Math.min(last, b)));
      setPlaying(play && !reduced());
    },
    [last],
  );

  return { beat, last, playing, still, ended, ref: setNode, toggle, seek };
}

/** A number that runs to its new value (ease-out), only ever toward it. */
export function useTween(value: number, ms = 480) {
  const [shown, setShown] = useState(value);
  const at = useRef(value);
  useEffect(() => {
    const from = at.current;
    if (from === value) return;
    let raf = 0;
    if (reduced()) {
      at.current = value;
      raf = requestAnimationFrame(() => setShown(value));
      return () => cancelAnimationFrame(raf);
    }
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      at.current = p === 1 ? value : from + (value - from) * (1 - Math.pow(1 - p, 3));
      setShown(at.current);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return shown;
}

/** A tweened number as its own leaf, so a count re-renders nothing else. */
export function Count({ value, format = (n: number) => Math.round(n).toLocaleString("en-US"), ms }: { value: number; format?: (n: number) => string; ms?: number }) {
  return <>{format(useTween(value, ms))}</>;
}
