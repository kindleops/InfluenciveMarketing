"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { Held, reduced, showWhole } from "@/components/bench/seo/motion";
import { Mark, type MarkName } from "../Mark";
import s from "./film.module.css";

/*
 * The growth pages' hero demonstration: one client's accounts, open in the
 * real tools the work happens in, played as a short film in three acts the
 * visitor can take over at any point (the same contract as the SEO
 * benchmark's workspace).
 *
 * Each act is one product (Google Ads, Ads Manager, GA4, Klaviyo and so
 * on), drawn as that product draws itself, and advances in beats: a budget
 * saved, an ad switched off, a review answered. A pointer moves to each
 * beat's control a moment before it happens, so the work reads as done by
 * a person, not by the page.
 *
 * Server-rendered on a complete first frame. It plays once when most of it
 * is on screen, act by act, and stops at the end; pause, play and replay
 * sit in the chrome. Choosing an act plays that act and rests. Under
 * reduced motion nothing plays: each act shows its finished state, and the
 * tabs (and any act's own controls) still work.
 */

export type FilmAct = {
  key: string;
  label: string;
  /** The label on a phone, where three tools share one row. */
  short?: string;
  caption: string;
  mark: MarkName;
  /** The pause before each beat after the first: beats.length + 1 states. */
  beats: number[];
  /** For each state, the control the pointer presses to reach it (data-cue in the act), or null. */
  cues?: (string | null)[];
};

export type Account = { name: string; host: string; initial: string; tint: string };
export type Stage = { beat: number; on: boolean; still: boolean; playing: boolean; setBeat: (n: number) => void };

type State = { act: number; beat: number };
const OUT = { duration: 380, easing: "cubic-bezier(0.4, 0, 1, 1)" };
const IN = { duration: 520, delay: 90, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "backwards" as const };
const GAP = 1100;

export function Film({ id, label, account, acts, tall, children }: { id: string; label: string; account: Account; acts: FilmAct[]; /** Its fullest scene needs more room on a phone. */ tall?: boolean; children: (act: number, stage: Stage) => ReactNode }) {
  const last = (a: number) => acts[a].beats.length;
  const [film, setFilm] = useState<State>({ act: 0, beat: 0 });
  const [playing, setPlaying] = useState(false);
  /* Not seen and not touched yet: it will start by itself, so its button offers to hold it. */
  const [waiting, setWaiting] = useState(true);
  /* Stopped by the visitor, not at rest: figures under way stop too. */
  const [paused, setPaused] = useState(false);
  const [until, setUntil] = useState(acts.length - 1);
  const [still, setStill] = useState(false);
  const [click, setClick] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLSpanElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const touched = useRef(false);
  const n = acts.length;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (reduced()) {
      const raf = requestAnimationFrame(() => {
        setStill(true);
        setWaiting(false);
        if (!touched.current) setFilm((f) => ({ ...f, beat: acts[f.act].beats.length }));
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
  }, [acts]);

  /* One timer for the next beat. */
  useEffect(() => {
    if (!playing) return;
    const end = film.beat >= last(film.act);
    if (end && film.act >= until) {
      const t = window.setTimeout(() => setPlaying(false), 0);
      return () => window.clearTimeout(t);
    }
    const delay = end ? GAP : acts[film.act].beats[film.beat];
    const t = window.setTimeout(() => setFilm((f) => (end ? { act: f.act + 1, beat: 0 } : { ...f, beat: f.beat + 1 })), delay);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [film, playing, until]);

  /* The change between acts, staged: the tool going out steps back and
     fades, the next one comes forward over it from the side it sits on. */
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
        { opacity: 1, transform: "none", visibility: "visible" },
        { opacity: 0, transform: `translateX(${-dir * 24}px) scale(0.965)`, visibility: "visible" },
      ],
      OUT,
    );
    layers.current[to]?.animate(
      [
        { opacity: 0, transform: `translateX(${dir * 56}px) scale(1.01)`, zIndex: 1 },
        { opacity: 1, transform: "none", zIndex: 1 },
      ],
      IN,
    );
  }, [film.act]);

  /* The pointer: on its way to the next control while this beat shows; a press as a beat lands on its control. */
  const cues = acts[film.act].cues;
  const target = playing && !still ? (cues?.[film.beat + 1] ?? cues?.[film.beat] ?? null) : null;
  useLayoutEffect(() => {
    const c = cursor.current;
    const box = canvas.current;
    if (!c || !box) return;
    if (!target) {
      c.style.opacity = "0";
      return;
    }
    const place = () => {
      const el = layers.current[film.act]?.querySelector<HTMLElement>(`[data-cue="${target}"]`);
      if (!el || !el.getClientRects().length) {
        c.style.opacity = "0";
        return;
      }
      const b = box.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      const x = r.left - b.left + Math.min(r.width * 0.5, 28);
      const y = r.top - b.top + r.height * 0.62;
      c.style.opacity = "1";
      c.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    };
    // After the act's slide has landed, the layout is where the pointer should go.
    const t = window.setTimeout(place, film.beat === 0 ? 560 : 60);
    return () => window.clearTimeout(t);
  }, [target, film.act, film.beat]);
  useEffect(() => {
    if (!playing || !cues?.[film.beat]) return;
    const t = window.setTimeout(() => setClick((k) => k + 1), 0);
    return () => window.clearTimeout(t);
  }, [film.beat, film.act, playing, cues]);

  const choose = useCallback(
    (act: number) => {
      touched.current = true;
      showWhole(root.current);
      setWaiting(false);
      setPaused(false);
      if (reduced()) {
        setPlaying(false);
        setFilm({ act, beat: acts[act].beats.length });
        return;
      }
      setFilm({ act, beat: 0 });
      setUntil(act);
      setPlaying(true);
    },
    [acts],
  );

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const go: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };
    let to: number | null = null;
    if (e.key in go) to = (film.act + go[e.key] + n) % n;
    if (e.key === "Home") to = 0;
    if (e.key === "End") to = n - 1;
    if (to === null) return;
    e.preventDefault();
    tabs.current[to]?.focus();
    choose(to);
  };

  /* An act's own control (a scrubber, a choice) takes over the film; it holds no ref, so acts can call it while rendering props. */
  const [taken, setTaken] = useState(false);
  useEffect(() => {
    if (taken) touched.current = true;
  }, [taken]);
  const setBeat = useCallback((beat: number) => {
    setTaken(true);
    setWaiting(false);
    setPaused(false);
    setPlaying(false);
    setFilm((f) => ({ ...f, beat }));
  }, []);

  const ended = !playing && film.act === n - 1 && film.beat >= last(n - 1);
  const toggle = () => {
    touched.current = true;
    setWaiting(false);
    setPaused(playing || waiting);
    if (playing || waiting) return setPlaying(false);
    if (ended) setFilm({ act: 0, beat: 0 });
    setUntil(n - 1);
    setPlaying(true);
  };
  const beatOf = (i: number) => (film.act === i ? film.beat : i < film.act ? last(i) : 0);
  const panels = acts.map((_, i) => children(i, { beat: beatOf(i), on: film.act === i, still, playing: film.act === i && playing, setBeat }));
  const progress = (a: number) => (a < film.act ? 1 : a > film.act ? 0 : film.beat / Math.max(1, last(a)));

  return (
    <div className={s.stage}>
      <div
        ref={root}
        id={id}
        className={s.film}
        data-act={acts[film.act].key}
        data-playing={playing ? "" : undefined}
        data-still={still ? "" : undefined}
        data-tall={tall ? "" : undefined}
        role="region"
        aria-label={label}
      >
        <div className={s.bar}>
          <div className={s.account}>
            <span className={s.favicon} style={{ "--tint": account.tint } as CSSProperties} aria-hidden="true">
              {account.initial}
            </span>
            <span className={s.accountText}>
              <span className={s.accountName}>{account.name}</span>
              <span className={s.accountHost}>{account.host}</span>
            </span>
          </div>
          <div className={s.tabs} role="tablist" aria-label="Tools" onKeyDown={onKey}>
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
                <span className={s.tabMark} aria-hidden="true">
                  <Mark name={a.mark} size={16} />
                </span>
                <span className={s.tabText}>
                  <span className={s.tabLabel}>
                    {a.short ? (
                      <>
                        <span className={s.long}>{a.label}</span>
                        <span className={s.short}>{a.short}</span>
                      </>
                    ) : (
                      a.label
                    )}
                  </span>
                  <span className={s.tabCaption} aria-hidden="true">
                    {a.caption}
                  </span>
                </span>
                <span className={s.tabTrack} aria-hidden="true">
                  <span style={{ transform: `scaleX(${progress(i)})` }} />
                </span>
              </button>
            ))}
          </div>
          <div className={s.controls}>
            {!still && (
              <button type="button" className={s.play} onClick={toggle} aria-label={playing || waiting ? "Pause" : ended ? "Replay" : "Play"}>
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

        <div ref={canvas} className={s.canvas}>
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
                <Held value={paused && on}>{panels[i]}</Held>
              </div>
            );
          })}
          <span ref={cursor} className={s.cursor} aria-hidden="true">
            <svg key={click} className={s.cursorArrow} width="18" height="20" viewBox="0 0 18 20" data-press={click ? "" : undefined}>
              <path d="M2 1.6v14.8l3.9-3.6 2.6 5.6 2.6-1.2-2.6-5.5h5.4z" fill="#15161a" stroke="#fff" strokeWidth="1.3" strokeLinejoin="round" />
            </svg>
          </span>
        </div>
      </div>
    </div>
  );
}
