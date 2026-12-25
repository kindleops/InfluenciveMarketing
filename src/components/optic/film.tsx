"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import { prefersReducedMotion as still } from "@/lib/motion";
import o from "./optic.module.css";

/*
 * The clock every demonstration runs on. It draws nothing: a page composes
 * its own film and reads the act and the beat from here, so the films share
 * their manners without sharing a frame.
 *
 *   - The first frame is complete in the HTML. Nothing waits for script.
 *   - It plays once, when most of it is on screen, and holds its place
 *     while it is off screen. A finished picture that has been read for a
 *     while, because the script came late, is left alone.
 *   - The visitor's hand ends the performance: choosing an act plays that
 *     act and rests, touching a part holds the film there, and so does the
 *     keyboard when it arrives in one.
 *   - Pause and replay are always one 44px control away.
 *   - Under reduced motion nothing plays: every act shows its finished
 *     picture, and every control still works.
 */

export type Act = {
  key: string;
  label: string;
  /** Beats in the act. The finished picture is beat === beats. */
  beats: number;
  /** Milliseconds from beat b to beat b + 1. */
  delay: (b: number) => number;
};

type Options = {
  /** Milliseconds a finished act is held before the next begins. */
  between?: number;
  /** "finished": the first act is served on its end, and plays from the start once in view. */
  opening?: "start" | "finished";
  /** How much of it has to be on screen before it starts, 0–1. */
  starts?: number;
};

export type Film = ReturnType<typeof useFilm>;

/** A mouse that was moved: not one that lay still while the page slid under it or opened under it. Only a hand ends a performance. */
export const byHand = (e: PointerEvent) => e.pointerType === "mouse" && (e.movementX !== 0 || e.movementY !== 0);

/** How long a served picture may stand before a film may still begin over it. */
const LATE = 1200;
const never = () => () => {};
const painted = () => performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? performance.now();

const after = (from: number, last: number) => Array.from({ length: Math.max(0, last - from) }, (_, i) => from + 1 + i);

export function useFilm(id: string, acts: readonly Act[], { between = 1100, opening = "start", starts = 0.55 }: Options = {}) {
  const last = acts.length - 1;
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [act, setAct] = useState(0);
  const [beats, setBeats] = useState<number[]>(() => acts.map((a, i) => (opening === "finished" && i === 0 ? a.beats : 0)));
  const [queue, setQueue] = useState<number[]>(() => after(0, last));
  const [playing, setPlaying] = useState(false);
  const [done, setDone] = useState(false);
  const [resting, setResting] = useState(false);
  const [away, setAway] = useState(false);
  /* Where a partial run stops; null plays to the end. */
  const [until, setUntil] = useState<number | null>(null);
  const taken = useRef(false);
  /* Whether this came as HTML, to be read before the script was there; what the script draws itself cannot be late. */
  const served = useRef(useSyncExternalStore(never, () => false, () => true));

  const put = useCallback((i: number, b: number) => setBeats((bs) => bs.map((x, k) => (k === i ? b : x))), []);

  /* Reduced motion: the finished picture, at once. */
  useEffect(() => {
    if (!still()) return;
    const raf = requestAnimationFrame(() => {
      setResting(true);
      setBeats(acts.map((a) => a.beats));
    });
    return () => cancelAnimationFrame(raf);
  }, [acts]);

  /* Starts once, when it fills enough of the screen to be watched; holds when it leaves. */
  useEffect(() => {
    const el = root.current;
    if (!el || still()) return;
    let first = true;
    const io = new IntersectionObserver(
      ([e]) => {
        const room = Math.min(e.boundingClientRect.height, window.innerHeight) || 1;
        const seen = e.intersectionRect.height / room;
        setAway(!e.isIntersecting);
        /* On screen when the script arrived, long after the page was painted: somebody is reading it. */
        if (first && opening === "finished" && served.current && seen >= starts && performance.now() - painted() > LATE) taken.current = true;
        first = false;
        if (seen < starts || taken.current) return;
        taken.current = true;
        if (opening === "finished") put(0, 0);
        setPlaying(true);
      },
      { threshold: [0, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [opening, put, starts]);

  /* One timer, for the next thing that happens. */
  useEffect(() => {
    if (!playing || away) return;
    const b = beats[act];
    const def = acts[act];
    if (until !== null && b >= until) {
      const t = window.setTimeout(() => {
        setPlaying(false);
        setUntil(null);
      }, 0);
      return () => window.clearTimeout(t);
    }
    const t =
      b < def.beats
        ? window.setTimeout(() => put(act, b + 1), def.delay(b))
        : queue.length
          ? window.setTimeout(() => {
              put(queue[0], 0);
              setAct(queue[0]);
              setQueue(queue.slice(1));
            }, between)
          : window.setTimeout(() => {
              setPlaying(false);
              setDone(true);
            }, 0);
    return () => window.clearTimeout(t);
  }, [act, acts, away, beats, between, playing, put, queue, until]);

  /** Play a stretch of an act, from one beat to another, and rest there. */
  const run = useCallback(
    (n: number, from: number, to: number) => {
      taken.current = true;
      setAct(n);
      setQueue([]);
      setDone(false);
      setUntil(to < acts[n].beats ? to : null);
      put(n, still() ? to : from);
      setPlaying(!still());
    },
    [acts, put],
  );

  /** Play one act and rest. */
  const choose = useCallback((n: number) => run(n, 0, acts[n].beats), [acts, run]);

  /** Hold the film at one beat of the current act: the visitor has touched a part of it. */
  const seek = useCallback(
    (b: number, n = act) => {
      taken.current = true;
      setPlaying(false);
      setQueue([]);
      setDone(false);
      setUntil(null);
      setAct(n);
      put(n, Math.max(0, Math.min(acts[n].beats, b)));
    },
    [act, acts, put],
  );

  /** The film stops driving; whatever is on screen stays. */
  const take = useCallback(() => {
    taken.current = true;
    setPlaying(false);
  }, []);

  const ended = !playing && done;
  const toggle = useCallback(() => {
    taken.current = true;
    if (playing) return setPlaying(false);
    setDone(false);
    if (ended) {
      setBeats(acts.map(() => 0));
      setAct(0);
      setQueue(after(0, last));
    } else if (beats[act] >= acts[act].beats && !queue.length) {
      if (act < last) setQueue(after(act, last));
      else put(act, 0);
    }
    setPlaying(true);
  }, [act, acts, beats, ended, last, playing, put, queue.length]);

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLElement>) => {
      const to = { ArrowRight: act + 1, ArrowDown: act + 1, ArrowLeft: act - 1, ArrowUp: act - 1, Home: 0, End: last }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      const n = (to + acts.length) % acts.length;
      tabs.current[n]?.focus();
      choose(n);
    },
    [act, acts.length, choose, last],
  );

  const rootProps = {
    ref: root as RefObject<HTMLDivElement | null>,
    id,
    role: "region" as const,
    "data-act": acts[act].key,
    "data-beat": beats[act],
    "data-playing": playing ? "" : undefined,
    "data-still": resting ? "" : undefined,
  };
  const listProps = { role: "tablist" as const, onKeyDown };
  const tabProps = (i: number) => ({
    ref: (el: HTMLButtonElement | null) => {
      tabs.current[i] = el;
    },
    type: "button" as const,
    role: "tab" as const,
    id: `${id}-tab-${acts[i].key}`,
    "aria-selected": act === i,
    "aria-controls": `${id}-${acts[i].key}`,
    tabIndex: act === i ? 0 : -1,
    onClick: () => choose(i),
  });
  const panelProps = (i: number) => ({
    id: `${id}-${acts[i].key}`,
    role: "tabpanel" as const,
    "aria-labelledby": `${id}-tab-${acts[i].key}`,
    "data-on": act === i ? "" : undefined,
    "aria-hidden": act === i ? undefined : true,
    inert: act !== i,
    /* An act never leaves from under the control somebody is on. */
    onFocusCapture: take,
  });
  /** 0–1 through act i, for a tab's own progress. */
  const progress = (i: number) => (i === act ? beats[i] / Math.max(1, acts[i].beats) : beats[i] >= acts[i].beats && (done || i < act) ? 1 : 0);

  return { act, beat: beats[act], beats, playing, ended, still: resting, choose, run, seek, take, toggle, progress, rootProps, listProps, tabProps, panelProps };
}

/** Pause, play or replay. Absent under reduced motion, when there is nothing to pause. */
export function Transport({ film, className }: { film: Pick<Film, "playing" | "ended" | "still" | "toggle">; className?: string }) {
  const d = useMemo(() => (film.playing ? "M4.5 2.5v9M9.5 2.5v9" : film.ended ? "M2.6 7a4.4 4.4 0 1 0 1.4-3.2M3.4 1.6v2.6H6" : "M4.4 2.4 11 7l-6.6 4.6z"), [film.playing, film.ended]);
  if (film.still) return null;
  const solid = !film.playing && !film.ended;
  return (
    <button type="button" className={[o.transport, className].filter(Boolean).join(" ")} onClick={film.toggle} aria-label={film.playing ? "Pause" : film.ended ? "Replay" : "Play"}>
      <svg viewBox="0 0 14 14" aria-hidden="true">
        <path d={d} fill={solid ? "currentColor" : "none"} stroke="currentColor" strokeWidth={solid ? 1 : 1.6} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
