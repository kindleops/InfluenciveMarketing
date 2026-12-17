"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { reduced } from "@/components/bench/seo/motion";
import s from "./film.module.css";

/*
 * The shell every AI and engineering service page plays its work in: one
 * product frame, its chrome carrying the project and the acts, and a canvas
 * where each act is a different screen of the real work (an inbox, a trace,
 * a pull request). Built on the SEO workspace's rules:
 *
 *   - server-rendered on a complete first frame (the first act at its
 *     opening beat, every act present). An act whose opening beat is
 *     still empty opens on its finished state instead (opening="finished"):
 *     the film then holds it, plays the other acts, and comes back to play
 *     that one last, so it rests where it began;
 *   - plays once when most of it is on screen, act after act, then rests;
 *     a pause button throughout, replay at the end;
 *   - choosing an act plays that act and rests; the arrow keys move
 *     between acts; an act may seek its own beats (a span, a row);
 *   - under reduced motion nothing plays: each act shows its finished
 *     state, and the tabs and every in-act control still work.
 *
 * Each page supplies its acts (label, caption, how many beats and how long
 * each takes) and draws them; the shell only keeps time.
 */

export type ActDef = {
  key: string;
  label: string;
  caption: string;
  /** Beats in the act; the act's end state is beat === beats. */
  beats: number;
  /** Milliseconds before beat b + 1, given b. */
  delay: (b: number) => number;
};

export type Seek = (beat: number) => void;

type Props = {
  id: string;
  /** Accessible name of the region. */
  label: string;
  acts: ActDef[];
  /** The project the frame is open on. */
  project: { mark: ReactNode; name: string; sub: string };
  /** The product's own name at the chrome's left (wide screens only). */
  product?: string;
  /** Palette: the chrome's tint and the canvas ground. */
  tone?: CSSProperties;
  ground?: "paper" | "cool";
  /** "finished": the first act opens (and is server-rendered) on its end state. */
  opening?: "start" | "finished";
  /** The frame's height on phones, sized to the page's tallest act. */
  phoneHeight?: number;
  render: (act: number, beat: number, seek: Seek, active: boolean) => ReactNode;
};

/* Between acts: the outgoing screen fades back, the incoming one fades up a few pixels later. */
const OUT = { duration: 240, easing: "cubic-bezier(0.4, 0, 1, 1)" };
const IN = { duration: 420, delay: 120, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "backwards" as const };
const BETWEEN = 1000;
/* How long a first act that opens finished is held before the film moves on. */
const HOLD = 2600;

const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

export function Film({ id, label, acts, project, product, tone, ground = "paper", opening = "start", phoneHeight, render }: Props) {
  const last = acts.length - 1;
  const finished = opening === "finished";
  const [act, setAct] = useState(0);
  const [beats, setBeats] = useState<number[]>(() => acts.map((a, i) => (finished && i === 0 ? a.beats : 0)));
  const [playing, setPlaying] = useState(false);
  /* The acts still to play, in order, after the current one. */
  const [queue, setQueue] = useState<number[]>(() => (finished ? [...range(1, last), 0] : range(1, last)));
  const [done, setDone] = useState(false);
  const [still, setStill] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  /* Once someone picks an act, seeks or pauses, the film stops driving itself. */
  const [touched, setTouched] = useState(false);

  const endAll = useCallback(() => setBeats(acts.map((a) => a.beats)), [acts]);

  /* Plays once, when most of it is on screen. Under reduced motion every act rests on its end. */
  useEffect(() => {
    if (!reduced()) return;
    const raf = requestAnimationFrame(() => {
      setStill(true);
      endAll();
    });
    return () => cancelAnimationFrame(raf);
  }, [endAll]);

  useEffect(() => {
    const el = root.current;
    if (!el || touched || reduced()) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        setPlaying(true);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [touched]);

  /* One timer for the next beat. */
  useEffect(() => {
    if (!playing) return;
    const b = beats[act];
    const def = acts[act];
    let t: number;
    if (b < def.beats) {
      t = window.setTimeout(() => setBeats((bs) => bs.map((x, i) => (i === act ? b + 1 : x))), def.delay(b));
    } else if (queue.length) {
      const next = queue[0];
      const wait = finished && act === 0 && next === 1 ? HOLD : BETWEEN;
      t = window.setTimeout(() => {
        setBeats((bs) => bs.map((x, i) => (i === next ? 0 : x)));
        setAct(next);
        setQueue(queue.slice(1));
      }, wait);
    } else {
      t = window.setTimeout(() => {
        setPlaying(false);
        setDone(true);
      }, 0);
    }
    return () => window.clearTimeout(t);
  }, [act, beats, playing, queue, finished, acts]);

  /* Between acts the screens cross-fade in place, so no panel is sheared mid-move. */
  const shown = useRef(0);
  useLayoutEffect(() => {
    const from = shown.current;
    if (from === act) return;
    shown.current = act;
    if (reduced()) return;
    const layers = root.current?.querySelectorAll<HTMLElement>('[role="tabpanel"]') ?? [];
    layers[from]?.animate(
      [
        { opacity: 1, transform: "none", visibility: "visible" },
        { opacity: 0, transform: "scale(0.985)", visibility: "visible" },
      ],
      OUT,
    );
    layers[act]?.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], IN);
  }, [act]);

  const choose = useCallback(
    (n: number) => {
      setTouched(true);
      setAct(n);
      setQueue([]);
      setDone(false);
      if (reduced()) {
        setPlaying(false);
        setBeats((bs) => bs.map((x, i) => (i === n ? acts[n].beats : x)));
        return;
      }
      setBeats((bs) => bs.map((x, i) => (i === n ? 0 : x)));
      setPlaying(true);
    },
    [acts],
  );

  const onKey = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      const go: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };
      let n: number | null = null;
      if (e.key in go) n = (act + go[e.key] + acts.length) % acts.length;
      if (e.key === "Home") n = 0;
      if (e.key === "End") n = last;
      if (n === null) return;
      e.preventDefault();
      tabs.current[n]?.focus();
      choose(n);
    },
    [act, acts.length, last, choose],
  );

  const seek = useCallback(
    (n: number, beat: number) => {
      setTouched(true);
      setPlaying(false);
      setQueue([]);
      setDone(false);
      setAct(n);
      setBeats((bs) => bs.map((x, i) => (i === n ? Math.max(0, Math.min(acts[n].beats, beat)) : x)));
    },
    [acts],
  );

  const ended = !playing && done;
  const toggle = () => {
    setTouched(true);
    if (playing) return setPlaying(false);
    setDone(false);
    if (ended) {
      setBeats(acts.map(() => 0));
      setAct(0);
      setQueue(range(1, last));
    } else if (!queue.length) {
      setQueue(range(act + 1, last));
    }
    setPlaying(true);
  };

  return (
    <div className={s.stage}>
      <div
        ref={root}
        id={id}
        className={s.frame}
        style={phoneHeight ? ({ ...tone, "--film-phone": `${phoneHeight}px` } as CSSProperties) : tone}
        data-ground={ground}
        data-act={acts[act].key}
        data-beat={beats[act]}
        data-playing={playing ? "" : undefined}
        data-still={still ? "" : undefined}
        aria-label={label}
        role="region"
      >
        <div className={s.bar}>
          <div className={s.site}>
            {product && <span className={s.product}>{product}</span>}
            <span className={s.favicon} aria-hidden="true">
              {project.mark}
            </span>
            <span className={s.siteText}>
              <span className={s.siteName}>{project.name}</span>
              <span className={s.siteHost}>{project.sub}</span>
            </span>
          </div>
          <div className={s.tabs} role="tablist" aria-label="Acts" onKeyDown={onKey} data-count={acts.length}>
            {acts.map((a, i) => (
              <button
                key={a.key}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${id}-tab-${a.key}`}
                aria-selected={act === i}
                aria-controls={`${id}-${a.key}`}
                tabIndex={act === i ? 0 : -1}
                className={s.tab}
                onClick={() => choose(i)}
              >
                <span className={s.tabLabel}>{a.label}</span>
                <span className={s.tabCaption} aria-hidden="true">
                  {a.caption}
                </span>
                <span className={s.tabTrack} aria-hidden="true">
                  <span style={{ transform: `scaleX(${i < act ? 1 : i > act ? 0 : beats[i] / a.beats})` }} />
                </span>
              </button>
            ))}
          </div>
          <div className={s.controls}>
            {!still && (
              <button type="button" className={s.play} onClick={toggle} aria-label={playing ? "Pause" : ended ? "Replay" : "Play"}>
                {playing ? (
                  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M3.5 2.5v7M8.5 2.5v7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                ) : ended ? (
                  <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true">
                    <path d="M2.6 6.5a3.9 3.9 0 1 0 1.2-2.8M2.4 1.8v2.3h2.3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M3.5 2.2v7.6L9.8 6z" fill="currentColor" />
                  </svg>
                )}
              </button>
            )}
          </div>
        </div>

        <div className={s.canvas}>
          {acts.map((a, i) => {
            const on = act === i;
            return (
              <div
                key={a.key}
                id={`${id}-${a.key}`}
                role="tabpanel"
                aria-labelledby={`${id}-tab-${a.key}`}
                className={s.layer}
                data-on={on ? "" : undefined}
                aria-hidden={on ? undefined : true}
                inert={!on}
              >
                {render(i, beats[i], (b) => seek(i, b), on)}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
