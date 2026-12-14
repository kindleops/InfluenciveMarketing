"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { useFrame, type Beat } from "../live/hooks";

/*
 * The shared useTimeline, plus seek(t): a demo that offers a scrubber (or
 * lets the visitor jump to an event) needs to set the playhead anywhere, not
 * only at beat ends. Same contract otherwise: it advances only while active
 * on the shared clock, rests on the still beat under reduced motion (and on
 * the server), and the demo renders purely from the playhead.
 */
export function useScrub(beats: readonly Beat[], o: { active: boolean; reduced: boolean; loop?: boolean; still?: number; hold?: number; fps?: number }) {
  const { active, reduced, loop = true, hold = 3, fps = 30 } = o;
  const still = o.still ?? beats.length - 1;
  const starts = useMemo(() => {
    const out: number[] = [];
    let a = 0;
    for (const b of beats) {
      out.push(a);
      a += b.dur;
    }
    return out;
  }, [beats]);
  const total = starts.length ? starts[starts.length - 1] + beats[beats.length - 1].dur : 0;
  const end = total - 0.0001;
  const [pos, setPos] = useState(() => (starts[still] ?? 0) + (beats[still]?.dur ?? 0) - 0.0001);
  const [playing, setPlaying] = useState(true);
  const started = useRef(false);
  const posRef = useRef(pos);

  useFrame(active && playing && !reduced, (dt) => {
    // The first frame of motion starts the story from the top.
    if (!started.current) {
      started.current = true;
      posRef.current = 0;
      setPos(0);
      return;
    }
    let n = posRef.current + dt;
    if (n >= total + hold) {
      if (loop) n = 0;
      else {
        n = end;
        setPlaying(false);
      }
    }
    posRef.current = n;
    setPos(n);
  }, fps);

  const seek = useCallback((t: number, play = false) => {
    const n = Math.max(0, Math.min(end, t));
    started.current = true;
    posRef.current = n;
    setPos(n);
    setPlaying(play);
  }, [end]);

  const t = Math.min(pos, end);
  let i = 0;
  while (i < beats.length - 1 && t >= starts[i + 1]) i++;
  const p = beats.length ? Math.min(1, Math.max(0, (t - starts[i]) / beats[i].dur)) : 0;

  const go = useCallback((k: number) => {
    const j = (k + beats.length) % beats.length;
    seek(starts[j] + beats[j].dur - 0.0001);
  }, [beats, starts, seek]);
  const replay = useCallback(() => {
    started.current = true;
    posRef.current = 0;
    setPos(0);
    setPlaying(true);
  }, []);
  const toggle = useCallback(() => {
    // Playing again from the very end starts over.
    if (!playing && posRef.current >= end) {
      posRef.current = 0;
      setPos(0);
    }
    started.current = true;
    setPlaying((v) => !v);
  }, [playing, end]);

  return { i, p, t, total, starts, playing: playing && !reduced, canPlay: !reduced, go, next: () => go(i + 1), prev: () => go(i - 1), replay, toggle, seek };
}

/** 0..1 progress of t through the window [a, b]. */
export const win = (t: number, a: number, b: number) => (t <= a ? 0 : t >= b ? 1 : (t - a) / (b - a));
/** Smooth in-out. */
export const smooth = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
/** Ease out cubic. */
export const out3 = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
