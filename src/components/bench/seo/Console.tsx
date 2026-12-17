"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { CrawlAct } from "./CrawlAct";
import { GrowAct } from "./GrowAct";
import { SearchAct } from "./SearchAct";
import { ISSUES, NODES, SITE, URLS_CRAWLED } from "./model";
import { ACT_EVENT, reduced } from "./motion";
import s from "./console.module.css";

/*
 * The /services/seo hero: a search console for one business, played as a
 * short film in three acts, which the visitor can take over at any point.
 *
 *   Crawl   the crawler reads the site map page by page; problems light up
 *           as it reaches them, then ship as fixes, biggest first.
 *   Search  the camera moves to the results page for the query the business
 *           wants: it climbs from page two into the top three, then the AI
 *           Overview cites it.
 *   Growth  the camera pulls back to twelve months of a tracked keyword set,
 *           organic visits and leads; the months play, then the visitor can
 *           scrub them.
 *
 * Server-rendered at the start of the crawl (the site map, not yet read). It
 * plays once when seen, a few seconds an act, and stops at the end; there is
 * a pause button throughout. Choosing an act plays that act and rests.
 * Under reduced motion nothing plays: each act shows its finished state and
 * the tabs and the month scrubber still work.
 */

export type Act = 0 | 1 | 2;
export type Film = { act: Act; crawl: number; fixed: number; serp: 0 | 1 | 2; month: number };

const N = NODES.length;
const F = ISSUES.length;
const START: Film = { act: 0, crawl: 0, fixed: 0, serp: 0, month: 0 };
const ACTS = [
  { key: "crawl", label: "Crawl", caption: "Find and fix what blocks search" },
  { key: "search", label: "Search", caption: "From page two into the answer" },
  { key: "growth", label: "Growth", caption: "Twelve months, month by month" },
] as const;

const startOf = (act: Act, f: Film): Film => ({ ...f, act, ...(act === 0 ? { crawl: 0, fixed: 0 } : act === 1 ? { serp: 0 } : { month: 0 }) });
const endOf = (act: Act, f: Film): Film => ({ ...f, act, ...(act === 0 ? { crawl: N, fixed: F } : act === 1 ? { serp: 2 } : { month: 11 }) });

/** The next beat of the film from `f`, playing no further than act `until`. */
function next(f: Film, until: Act): { delay: number; film: Film } | null {
  if (f.act === 0) {
    if (f.crawl < N) return { delay: f.crawl === 0 ? 500 : 120, film: { ...f, crawl: f.crawl + 1 } };
    if (f.fixed < F) return { delay: f.fixed === 0 ? 700 : 340, film: { ...f, fixed: f.fixed + 1 } };
    return until > 0 ? { delay: 1100, film: startOf(1, f) } : null;
  }
  if (f.act === 1) {
    if (f.serp < 2) return { delay: f.serp === 0 ? 1500 : 1800, film: { ...f, serp: (f.serp + 1) as 1 | 2 } };
    return until > 1 ? { delay: 2000, film: startOf(2, f) } : null;
  }
  if (f.month < 11) return { delay: f.month === 0 ? 1000 : 330, film: { ...f, month: f.month + 1 } };
  return null;
}

/** How far through its own act the film is, 0 to 1. */
function progress(f: Film, act: Act) {
  if (act !== f.act) return act < f.act ? 1 : 0;
  if (act === 0) return (f.crawl + f.fixed) / (N + F);
  if (act === 1) return f.serp / 2;
  return f.month / 11;
}

/*
 * The camera between acts: into the cost guide's node on the map (the page
 * that ranks), then back out of the results page to the year. Going back an
 * act is a plain dissolve.
 */
const CAMERA = "cubic-bezier(0.65, 0, 0.35, 1)";
const MOVES: Record<string, { out: Keyframe[]; origin: string; in: Keyframe[] }> = {
  "0>1": { out: [{ transform: "none", opacity: 1 }, { transform: "scale(1.7)", opacity: 0 }], origin: "40% 10%", in: [{ transform: "translateY(28px) scale(0.94) rotateX(7deg)", opacity: 0 }, { transform: "none", opacity: 1 }] },
  "1>2": { out: [{ transform: "none", opacity: 1 }, { transform: "scale(0.84) translateY(-8px)", opacity: 0 }], origin: "34% 58%", in: [{ transform: "scale(1.1)", opacity: 0 }, { transform: "none", opacity: 1 }] },
  "0>2": { out: [{ transform: "none", opacity: 1 }, { transform: "scale(1.3)", opacity: 0 }], origin: "50% 50%", in: [{ transform: "scale(0.95)", opacity: 0 }, { transform: "none", opacity: 1 }] },
  back: { out: [{ opacity: 1 }, { opacity: 0 }], origin: "50% 50%", in: [{ transform: "scale(1.03)", opacity: 0 }, { transform: "none", opacity: 1 }] },
};

export function Console({ id }: { id: string }) {
  const [film, setFilm] = useState<Film>(START);
  const [playing, setPlaying] = useState(false);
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
        if (!touched.current) setFilm((f) => endOf(f.act, f));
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
  }, []);

  /* The film itself: one timer for the next beat. */
  useEffect(() => {
    if (!playing) return;
    const n = next(film, until);
    const t = window.setTimeout(() => (n ? setFilm(n.film) : setPlaying(false)), n ? n.delay : 0);
    return () => window.clearTimeout(t);
  }, [film, playing, until]);

  /* The camera move when the act changes. */
  const shown = useRef<Act>(0);
  useLayoutEffect(() => {
    const from = shown.current;
    const to = film.act;
    if (from === to) return;
    shown.current = to;
    if (reduced()) return;
    const move = MOVES[`${from}>${to}`] ?? MOVES.back;
    const a = layers.current[from];
    const b = layers.current[to];
    if (a) {
      a.style.transformOrigin = move.origin;
      a.animate(move.out, { duration: 640, easing: CAMERA });
    }
    b?.animate(move.in, { duration: 700, delay: 120, easing: CAMERA, fill: "backwards" });
  }, [film.act]);

  const choose = useCallback((act: Act) => {
    touched.current = true;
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

  /* The close, further down, can open an act. */
  useEffect(() => {
    const on = (e: Event) => {
      const n = Number((e as CustomEvent<number>).detail);
      if (n === 0 || n === 1 || n === 2) choose(n);
    };
    window.addEventListener(ACT_EVENT, on);
    return () => window.removeEventListener(ACT_EVENT, on);
  }, [choose]);

  const scrub = useCallback((month: number) => {
    touched.current = true;
    setPlaying(false);
    setFilm((f) => ({ ...f, act: 2, month }));
  }, []);

  const ended = !playing && film.act === 2 && film.month === 11;
  const toggle = () => {
    touched.current = true;
    if (playing) return setPlaying(false);
    if (ended) setFilm(START);
    setUntil(2);
    setPlaying(true);
  };

  const status =
    film.act === 0
      ? film.crawl < N
        ? `Crawling · ${Math.round((film.crawl / N) * URLS_CRAWLED)} URLs`
        : film.fixed < F
          ? `Fixing · ${film.fixed} of ${F}`
          : `${F} of ${F} fixed`
      : film.act === 1
        ? ["Tracking 1 query", "Moved to position 3", "Cited in AI Overview"][film.serp]
        : `Tracking ${40} keywords`;

  return (
    <div
      ref={root}
      id={id}
      className={s.console}
      data-act={ACTS[film.act].key}
      data-playing={playing ? "" : undefined}
      data-still={still ? "" : undefined}
      aria-label={`Search console demonstration: ${SITE.name}, ${SITE.city}`}
      role="region"
    >
      <div className={s.bar}>
        <div className={s.site}>
          <span className={s.favicon} aria-hidden="true">
            {SITE.initial}
          </span>
          <span className={s.siteText}>
            <span className={s.siteName}>{SITE.name}</span>
            <span className={s.siteHost}>{SITE.host}</span>
          </span>
        </div>
        <div className={s.tabs} role="tablist" aria-label="Acts" onKeyDown={onKey}>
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
              className={s.tab}
              onClick={() => choose(i as Act)}
            >
              <span className={s.tabLabel}>{a.label}</span>
              <span className={s.tabCaption} aria-hidden="true">
                {a.caption}
              </span>
              <span className={s.tabTrack} aria-hidden="true">
                <span style={{ transform: `scaleX(${progress(film, i as Act)})` }} />
              </span>
            </button>
          ))}
        </div>
        <div className={s.controls}>
          <span className={s.status} aria-hidden="true">
            {status}
          </span>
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
              className={s.layer}
              data-on={on ? "" : undefined}
              aria-hidden={on ? undefined : true}
              inert={!on}
            >
              {i === 0 && <CrawlAct crawl={film.crawl} fixed={film.fixed} />}
              {i === 1 && <SearchAct serp={film.serp} />}
              {i === 2 && <GrowAct month={film.month} onMonth={scrub} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}
