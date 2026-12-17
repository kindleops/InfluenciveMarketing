"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { reduced } from "@/components/bench/seo/motion";
import s from "./workspace.module.css";

/*
 * The shell every growth-service hero product sits in: a light product
 * under its own chrome, played as a short film in three acts that the
 * visitor can take over at any point (the pattern of the /services/seo
 * workspace, docs/creative/VISUAL-SYSTEM.md).
 *
 * Each act is a run of beats. The film plays once when most of the product
 * is on screen, then rests on the last beat of the last act; the button in
 * the chrome pauses, resumes and replays it. Choosing an act plays that act
 * and rests. Server-rendered on the first act's opening beat, which is a
 * complete frame. Under reduced motion nothing plays: each act rests on its
 * last beat, and the tabs (and any control inside an act) still work.
 *
 * What is inside each act belongs to the page; this file knows only the
 * timing, the tabs and the slide between acts.
 */

export type ActDef = {
  key: string;
  label: string;
  caption: string;
  /** Milliseconds before each beat after the first: the act has delays.length + 1 beats. */
  delays: number[];
};

export type Film = { act: number; beat: number };

export type FilmApi = {
  /** Jump to a beat of an act, as the visitor: the film stops. */
  set: (act: number, beat: number) => void;
  /** True while the film is playing on its own. */
  playing: boolean;
  /** True under reduced motion. */
  still: boolean;
};

const beatsOf = (a: ActDef) => a.delays.length + 1;
const SLIDE = { duration: 520, easing: "cubic-bezier(0.65, 0, 0.35, 1)" };
/** Between acts, the rest on an act's last beat. */
const BETWEEN = 1500;
/** Before an act's first beat, the slide's own time. */
const LAND = 600;

export function Workspace({
  id,
  label,
  acts,
  bar,
  theme,
  chrome = "dark",
  height,
  children,
}: {
  id: string;
  label: string;
  acts: ActDef[];
  /** The chrome's left side: the product and what it is open on. */
  bar: ReactNode;
  /** A class on the root that sets the product's palette (see workspace.module.css). */
  theme?: string;
  /** The product's own chrome: a dark app bar, a light design-tool bar, a printed guidelines header, a CRM's app bar or a scheduler's header. */
  chrome?: "dark" | "light" | "paper" | "hub" | "scheduler";
  /** Optional per-product heights, desktop then phone. */
  height?: [number, number];
  children: (film: Film, api: FilmApi) => ReactNode;
}) {
  const last = acts.length - 1;
  const [film, setFilm] = useState<Film>({ act: 0, beat: 0 });
  const [playing, setPlaying] = useState(false);
  const [until, setUntil] = useState(last);
  const [still, setStill] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const touched = useRef(false);

  const endOf = useCallback((act: number): Film => ({ act, beat: beatsOf(acts[act]) - 1 }), [acts]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (reduced()) {
      const raf = requestAnimationFrame(() => {
        setStill(true);
        if (!touched.current) setFilm((f) => endOf(f.act));
      });
      return () => cancelAnimationFrame(raf);
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        if (!touched.current) setPlaying(true);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [endOf]);

  useEffect(() => {
    if (!playing) return;
    const a = acts[film.act];
    let delay: number;
    let nextFilm: Film | null;
    if (film.beat < beatsOf(a) - 1) {
      delay = a.delays[film.beat];
      if (film.beat === 0) delay = Math.max(delay, film.act === 0 ? delay : LAND);
      nextFilm = { act: film.act, beat: film.beat + 1 };
    } else if (film.act < until) {
      delay = BETWEEN;
      nextFilm = { act: film.act + 1, beat: 0 };
    } else {
      delay = 0;
      nextFilm = null;
    }
    const t = window.setTimeout(() => (nextFilm ? setFilm(nextFilm) : setPlaying(false)), delay);
    return () => window.clearTimeout(t);
  }, [film, playing, until, acts]);

  const shown = useRef(0);
  useLayoutEffect(() => {
    const from = shown.current;
    const to = film.act;
    if (from === to) return;
    shown.current = to;
    if (reduced()) return;
    const dir = to > from ? 1 : -1;
    layers.current[from]?.animate(
      [
        { transform: "none", opacity: 1, visibility: "visible" },
        { transform: `translateX(${-dir * 100}%)`, opacity: 1, visibility: "visible" },
      ],
      SLIDE,
    );
    layers.current[to]?.animate([{ transform: `translateX(${dir * 100}%)` }, { transform: "none" }], SLIDE);
  }, [film.act]);

  const choose = useCallback(
    (act: number) => {
      touched.current = true;
      if (reduced()) {
        setPlaying(false);
        setFilm(endOf(act));
        return;
      }
      setFilm({ act, beat: 0 });
      setUntil(act);
      setPlaying(true);
    },
    [endOf],
  );

  const set = useCallback((act: number, beat: number) => {
    touched.current = true;
    setPlaying(false);
    setFilm({ act, beat });
  }, []);

  const onKey = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      const n = acts.length;
      let to: number | null = null;
      if (e.key === "ArrowRight") to = (film.act + 1) % n;
      if (e.key === "ArrowLeft") to = (film.act - 1 + n) % n;
      if (e.key === "Home") to = 0;
      if (e.key === "End") to = n - 1;
      if (to === null) return;
      e.preventDefault();
      tabs.current[to]?.focus();
      choose(to);
    },
    [film.act, acts.length, choose],
  );

  const progress = (i: number) => (i < film.act ? 1 : i > film.act ? 0 : film.beat / Math.max(1, beatsOf(acts[i]) - 1));
  const ended = !playing && film.act === last && film.beat === beatsOf(acts[last]) - 1;
  const toggle = () => {
    touched.current = true;
    if (playing) return setPlaying(false);
    if (ended) setFilm({ act: 0, beat: 0 });
    setUntil(last);
    setPlaying(true);
  };

  const api: FilmApi = { set, playing, still };
  const style = height ? ({ "--w-h": `${height[0]}px`, "--w-h-phone": `${height[1]}px` } as React.CSSProperties) : undefined;

  return (
    <div className={s.stage}>
      <div
        ref={root}
        id={id}
        className={[s.ws, theme].filter(Boolean).join(" ")}
        style={style}
        data-act={acts[film.act].key}
        data-beat={film.beat}
        data-playing={playing ? "" : undefined}
        data-still={still ? "" : undefined}
        data-chrome={chrome}
        aria-label={label}
        role="region"
      >
        <div className={s.bar}>
          <div className={s.lead}>{bar}</div>
          <div className={s.tabs} role="tablist" aria-label="Views" onKeyDown={onKey}>
            {acts.map((a, i) => (
              <button
                key={a.key}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${id}-tab-${a.key}`}
                aria-selected={film.act === i}
                aria-controls={`${id}-${a.key}`}
                tabIndex={film.act === i ? 0 : -1}
                className={s.tab}
                onClick={() => choose(i)}
              >
                <span className={s.tabLabel}>{a.label}</span>
                <span className={s.tabCaption} aria-hidden="true">
                  {a.caption}
                </span>
                <span className={s.tabTrack} aria-hidden="true">
                  <span style={{ transform: `scaleX(${progress(i)})` }} />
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
            const on = film.act === i;
            return (
              <div
                key={a.key}
                ref={(el) => {
                  layers.current[i] = el;
                }}
                id={`${id}-${a.key}`}
                role="tabpanel"
                aria-labelledby={`${id}-tab-${a.key}`}
                className={s.layer}
                data-on={on ? "" : undefined}
                aria-hidden={on ? undefined : true}
                inert={!on}
              >
                {children({ act: i, beat: on ? film.beat : i < film.act ? beatsOf(a) - 1 : still ? beatsOf(a) - 1 : 0 }, api)}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** The chrome's left side: the product's name, then what it is open on. */
export function BarLead({ product, initial, name, host, tint, ink }: { product: string; initial: string; name: ReactNode; host: ReactNode; tint: string; ink?: string }) {
  return (
    <>
      <span className={s.product}>{product}</span>
      <span className={s.favicon} style={{ background: tint, color: ink }} aria-hidden="true">
        {initial}
      </span>
      <span className={s.siteText}>
        <span className={s.siteName}>{name}</span>
        <span className={s.siteHost}>{host}</span>
      </span>
    </>
  );
}
