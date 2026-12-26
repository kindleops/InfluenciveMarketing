"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { brand } from "@/config/brand";
import { CrawlAct } from "./CrawlAct";
import { SearchAct } from "./SearchAct";
import { TrackAct } from "./TrackAct";
import { ISSUES, SITE } from "./model";
import { Held, reduced, showWhole } from "./motion";
import f from "@/components/growth/film/film.module.css";
import s from "./console.module.css";

/*
 * The /services/seo opening: our search workspace, open on one site, from one
 * edge of the screen to the other, played as a short film in three acts that
 * the visitor can take over at any point.
 *
 *   Crawl     the crawl is done: the site map with its problems flagged and
 *             the health score. The fixes ship, biggest first.
 *   Search    the results page for the query the site wants: it climbs from
 *             page two into the top three, then an AI answer cites it.
 *   Tracking  a year of positions across the tracked keyword set, played
 *             month by month; then the visitor can scrub it.
 *
 * Server-rendered on a complete first frame (the finished crawl, problems
 * flagged). It plays once when seen, in about ten seconds, and stops at
 * the end; there is a pause button throughout. Choosing an act plays that
 * act and rests. Under reduced motion nothing plays: each act shows its
 * finished state, and the tabs and the month scrubber still work.
 */

export type Act = 0 | 1 | 2;
export type Film = { act: Act; fixed: number; serp: 0 | 1 | 2; month: number };

const F = ISSUES.length;
const START: Film = { act: 0, fixed: 0, serp: 0, month: 0 };
const ACTS = [
  { key: "crawl", label: "Crawl", caption: "Fix what blocks search" },
  { key: "search", label: "Search", caption: "Page two to the answer" },
  { key: "tracking", label: "Tracking", caption: "A year of rankings" },
] as const;

const startOf = (act: Act, f: Film): Film => ({ ...f, act, ...(act === 0 ? { fixed: 0 } : act === 1 ? { serp: 0 } : { month: 0 }) });
const endOf = (act: Act, f: Film): Film => ({ ...f, act, ...(act === 0 ? { fixed: F } : act === 1 ? { serp: 2 } : { month: 11 }) });

/** The next beat of the film from `f`, playing no further than act `until`. */
function next(f: Film, until: Act): { delay: number; film: Film } | null {
  if (f.act === 0) {
    if (f.fixed < F) return { delay: f.fixed === 0 ? 700 : 230, film: { ...f, fixed: f.fixed + 1 } };
    return until > 0 ? { delay: 900, film: startOf(1, f) } : null;
  }
  if (f.act === 1) {
    if (f.serp < 2) return { delay: f.serp === 0 ? 350 : 1200, film: { ...f, serp: (f.serp + 1) as 1 | 2 } };
    return until > 1 ? { delay: 1400, film: startOf(2, f) } : null;
  }
  // The months start once the act's slide (SLIDE, 520ms) has landed.
  if (f.month < 11) return { delay: f.month === 0 ? 640 : 170, film: { ...f, month: f.month + 1 } };
  return null;
}

/** How far through its own act the film is, 0 to 1. */
function progress(f: Film, act: Act) {
  if (act !== f.act) return act < f.act ? 1 : 0;
  if (act === 0) return f.fixed / F;
  if (act === 1) return f.serp / 2;
  return f.month / 11;
}

/* Between acts the canvas slides, inside its own edges: forward to the left, back to the right. */
const SLIDE = { duration: 520, easing: "cubic-bezier(0.65, 0, 0.35, 1)" };

export function Console({ id }: { id: string }) {
  const [film, setFilm] = useState<Film>(START);
  const [playing, setPlaying] = useState(false);
  /* Not seen and not touched yet: it will start by itself, so its button offers to hold it. */
  const [waiting, setWaiting] = useState(true);
  /* Stopped by the visitor, not at rest: figures under way stop too. */
  const [paused, setPaused] = useState(false);
  const [until, setUntil] = useState<Act>(2);
  const [still, setStill] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const touched = useRef(false);

  /* Plays once, when most of it is on screen. Under reduced motion it rests on each act's end. */
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (reduced()) {
      const raf = requestAnimationFrame(() => {
        setStill(true);
        setWaiting(false);
        if (!touched.current) setFilm((f) => endOf(f.act, f));
      });
      return () => cancelAnimationFrame(raf);
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        setWaiting(false);
        if (!touched.current) setPlaying(true);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* The film itself: one timer for the next beat. */
  useEffect(() => {
    if (!playing) return;
    const n = next(film, until);
    const t = window.setTimeout(() => (n ? setFilm(n.film) : setPlaying(false)), n ? n.delay : 0);
    return () => window.clearTimeout(t);
  }, [film, playing, until]);

  /* The slide when the act changes. */
  const shown = useRef<Act>(0);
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

  const choose = useCallback((act: Act) => {
    touched.current = true;
    showWhole(root.current);
    setWaiting(false);
    setPaused(false);
    if (reduced()) {
      setPlaying(false);
      setFilm((f) => endOf(act, f));
      return;
    }
    setFilm((f) => startOf(act, f));
    setUntil(act);
    setPlaying(true);
  }, []);

  const onKey = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      const go: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };
      let n: number | null = null;
      if (e.key in go) n = (film.act + go[e.key] + 3) % 3;
      if (e.key === "Home") n = 0;
      if (e.key === "End") n = 2;
      if (n === null) return;
      e.preventDefault();
      tabs.current[n]?.focus();
      choose(n as Act);
    },
    [film.act, choose],
  );

  const scrub = useCallback((month: number) => {
    touched.current = true;
    setWaiting(false);
    setPaused(false);
    setPlaying(false);
    setFilm((f) => ({ ...f, act: 2, month }));
  }, []);

  const ended = !playing && film.act === 2 && film.month === 11;
  const toggle = () => {
    touched.current = true;
    setWaiting(false);
    setPaused(playing || waiting);
    if (playing || waiting) return setPlaying(false);
    if (ended) setFilm(START);
    setUntil(2);
    setPlaying(true);
  };

  return (
    <div className={s.stage}>
      <div
        ref={root}
        id={id}
        className={`${f.film} ${s.console}`}
        data-act={ACTS[film.act].key}
        data-playing={playing ? "" : undefined}
        data-still={still ? "" : undefined}
        aria-label={`${brand.name} search workspace, demonstration: ${SITE.name}, ${SITE.city}`}
        role="region"
      >
        <div className={f.bar}>
          <div className={f.account}>
            <span className={f.accountText}>
              <span className={f.accountName}>{SITE.name}</span>
              <span className={f.accountHost}>{SITE.host}</span>
            </span>
          </div>
          <div className={f.tabs} role="tablist" aria-label="Acts" onKeyDown={onKey}>
            {ACTS.map((a, i) => (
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
                className={f.tab}
                onClick={() => choose(i as Act)}
              >
                <span className={f.tabText}>
                  <span className={f.tabLabel}>{a.label}</span>
                  <span className={f.tabCaption} aria-hidden="true">
                    {a.caption}
                  </span>
                </span>
                <span className={f.tabTrack} aria-hidden="true">
                  <span style={{ transform: `scaleX(${progress(film, i as Act)})` }} />
                </span>
              </button>
            ))}
          </div>
          <div className={f.controls}>
            {!still && (
              <button type="button" className={f.play} onClick={toggle} aria-label={playing || waiting ? "Pause" : ended ? "Replay" : "Play"}>
                {playing || waiting ? (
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

        <div className={`${f.canvas} ${s.canvas}`}>
          {ACTS.map((a, i) => {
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
                className={`${f.layer} ${s.layer}`}
                data-on={on ? "" : undefined}
                aria-hidden={on ? undefined : true}
                inert={!on}
              >
                <Held value={paused && on}>
                  {i === 0 && <CrawlAct fixed={film.fixed} />}
                  {i === 1 && <SearchAct serp={film.serp} />}
                  {i === 2 && <TrackAct month={film.month} onMonth={scrub} />}
                </Held>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
