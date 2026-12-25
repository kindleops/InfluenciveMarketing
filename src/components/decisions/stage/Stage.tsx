"use client";

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import type { Fit } from "./heights";
import s from "./stage.module.css";

/*
 * The stage for the decision pages' demonstrations (service-by-industry,
 * solutions, use cases, comparisons and alternatives): a short film of two
 * or three scenes, each a real kind of software at work on the page's own
 * scenario. The software has no frame around it. It stands at the page's
 * full width, drawn larger than life (--z in stage.module.css), under one
 * line of words: whose account it is, the scenes, and pause or replay.
 *
 * Every scene is rendered on the server (its words are in the HTML); the
 * inactive ones are hidden. A scene's motion is CSS timed by --at delays
 * (industry-hub/motion.module.css), paused on its first frame until the
 * software is on screen (data-run). The film plays once, scene after scene,
 * then rests on its last scene with a replay control; choosing a scene
 * plays that scene and rests, and choosing one already played brings it
 * back as it ended rather than rebuilding it. A cursor walks each scene's
 * cues (data-cue, data-at) so the clicking is visible. With reduced motion
 * nothing plays: each scene shows its finished state.
 */

export interface StageScene {
  key: string;
  label: string;
  /** One short line under the label: what happens in the scene. */
  caption: string;
  /** How long the scene holds while the film plays, in ms (its sequence plus a rest). */
  duration: number;
  view: ReactNode;
  /**
   * A second app layered over the first, from another product in the same
   * workflow (a phone, a message, a calendar, a record): it comes forward
   * while the main window works, so two things move at once.
   */
  aside?: ReactNode;
  /** When the layered app comes forward, in ms from the scene's start. */
  asideAt?: number;
}

/**
 * The film's pace. Every scene is written in its own time (durations, data-at
 * cues, --at delays); the stage plays it faster: cue times and scene lengths
 * scale by PACE, the length of each motion by PACE_D, so the film moves
 * quicker without any single motion turning abrupt. Kept in step with
 * --pace and --pace-d in stage.module.css.
 */
export const PACE = 0.62;
export const PACE_D = 0.8;

/**
 * How much of the software is in view, as a share of what the screen could
 * show of it: enough for the film to begin by itself (a phone's first screen
 * holds only the window's top, so there it waits for the reader), and enough
 * for a film that has begun to go on.
 */
const BEGIN = 0.45;
const GO_ON = 0.2;
const STEPS = Array.from({ length: 21 }, (_, i) => i / 20);

/**
 * Brings the running scene to its end. Not only what still moves: the site
 * pauses every section far off screen (styles/motion.css), which would hold
 * half of a scene faded. A spinner has no end and is left alone.
 */
function settle(stage: Element) {
  const scene = stage.querySelector("[role=tabpanel][data-run]");
  for (const a of scene?.getAnimations({ subtree: true }) ?? []) {
    if (Number.isFinite(Number(a.effect?.getComputedTiming().endTime))) a.finish();
  }
}

const FITS = ["wide", "small", "tablet", "hand", "narrow"] as const;

type Ctx = { active: string; run: boolean; still: boolean; token: number; rest: boolean };
const StageContext = createContext<Ctx>({ active: "", run: false, still: true, token: 0, rest: false });
export const useStage = () => useContext(StageContext);

export function Stage({
  id,
  scenes,
  identity,
  label,
  fit,
}: {
  id: string;
  scenes: StageScene[];
  /** The account the film is set in: a mark, a name and a host or a line. */
  identity?: { mark: string; name: string; line?: string; color?: string };
  /** The region's name for assistive technology. */
  label: string;
  /** How tall the film is at five widths, measured on its own scenes (heights.ts). */
  fit?: Fit;
}) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [until, setUntil] = useState(scenes.length - 1);
  const [still, setStill] = useState(false);
  const [seen, setSeen] = useState(false);
  const [token, setToken] = useState(0);
  const [shows, setShows] = useState(() => scenes.map(() => 0));
  // Scenes that have played through once: chosen again, they come back as they ended instead of rebuilding.
  const [played, setPlayed] = useState<number[]>([]);
  const [rest, setRest] = useState(false);
  const screen = useRef<HTMLDivElement>(null);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const elapsed = useRef(0);
  const touched = useRef(false);
  const away = useRef(false);
  const uid = useId().replace(/:/g, "");

  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => {
      setStill(q.matches);
      if (q.matches) setPlaying(false);
    };
    const raf = requestAnimationFrame(set);
    q.addEventListener("change", set);
    return () => {
      cancelAnimationFrame(raf);
      q.removeEventListener("change", set);
    };
  }, []);

  // Plays once when the software can be seen: its own height counts, not the
  // names over it. Out of view its clock holds, and the scene it had begun
  // stands finished.
  useEffect(() => {
    const el = screen.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        const e = entries[entries.length - 1];
        const most = Math.min(e.boundingClientRect.height, e.rootBounds?.height ?? window.innerHeight);
        const share = most > 0 ? e.intersectionRect.height / most : 0;
        away.current = share < GO_ON;
        if (share >= BEGIN && !seen) {
          setSeen(true);
          if (!touched.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(true);
        }
        if (!e.isIntersecting) settle(el);
      },
      { threshold: STEPS },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);

  const show = useCallback((next: number) => {
    setRest(false);
    setIndex(next);
    elapsed.current = 0;
    setToken((t) => t + 1);
    setShows((all) => all.map((n, i) => (i === next ? n + 1 : n)));
  }, []);

  // The clock: the active scene's time runs; at its end the next scene comes on, up to `until`.
  useEffect(() => {
    const paint = () =>
      bars.current.forEach((b, i) => b?.style.setProperty("--p", String(i < index ? 1 : i > index ? 0 : Math.min(1, elapsed.current / (scenes[index].duration * PACE)))));
    if (!playing || still) {
      paint();
      return;
    }
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      if (!away.current && !document.hidden) elapsed.current += dt;
      paint();
      if (elapsed.current >= scenes[index].duration * PACE) {
        setPlayed((p) => (p.includes(index) ? p : [...p, index]));
        if (index < until) show(index + 1);
        else setPlaying(false);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, still, index, until, scenes, show]);

  // A visitor who asks for the film gets it at once, however much of it is in view.
  const act = () => {
    touched.current = true;
    setSeen(true);
  };

  const choose = (i: number) => {
    act();
    if (played.includes(i) && !still) {
      // Back to a scene already seen: it returns in its finished state, with its bar full.
      setPlaying(false);
      setIndex(i);
      setRest(true);
      elapsed.current = scenes[i].duration * PACE;
      return;
    }
    setUntil(i);
    show(i);
    if (!still) setPlaying(true);
  };

  const toggle = () => {
    act();
    if (playing) return setPlaying(false);
    if (index === scenes.length - 1) {
      setPlayed([]);
      setUntil(scenes.length - 1);
      show(index === scenes.length - 1 ? 0 : index);
      setPlaying(true);
      return;
    }
    setUntil(scenes.length - 1);
    setPlaying(true);
  };

  // As on any video, a press on the picture does what its button does (a keyboard has the button).
  const press = () => {
    // The press that ends a selection of text is not meant for the film.
    if (!window.getSelection()?.toString()) toggle();
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = scenes.length;
    const go: Record<string, number> = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: n - 1 };
    if (!(e.key in go)) return;
    e.preventDefault();
    const next = (go[e.key] + n) % n;
    tabs.current[next]?.focus();
    choose(next);
  };

  const run = seen && !still;
  const ctx: Ctx = { active: scenes[index].key, run, still, token, rest };
  // In a hand, scenes share the line evenly while every name fits its share.
  const byName = scenes.length > 3 || scenes.some((sc) => sc.label.length > 12);

  return (
    <StageContext.Provider value={ctx}>
      <div
        id={id}
        className={s.stage}
        role="region"
        aria-label={label}
        data-stage=""
        data-playing={playing && !still ? "" : undefined}
        data-still={still ? "" : undefined}
        data-started={seen ? "" : undefined}
        data-bare={identity ? undefined : ""}
        data-fit={fit ? "" : undefined}
        style={fit && (Object.fromEntries(FITS.map((k, i) => [`--fit-${k}`, `${fit[i] / 16}rem`])) as CSSProperties)}
      >
        <div className={s.bar}>
          {identity && (
            <p className={s.identity}>
              <span className={s.idName}>{identity.name}</span>
              {identity.line && <span className={s.idLine}>{identity.line}</span>}
            </p>
          )}
          <div className={s.tabs} role="tablist" aria-label="Scenes" onKeyDown={onKey} data-names={byName ? "" : undefined}>
            {scenes.map((sc, i) => (
              <button
                key={sc.key}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${uid}-tab-${sc.key}`}
                aria-selected={i === index}
                aria-controls={`${uid}-panel-${sc.key}`}
                tabIndex={i === index ? 0 : -1}
                className={s.tab}
                onClick={() => choose(i)}
              >
                <span className={s.tabLabel}>{sc.label}</span>
                <span className={s.tabCaption}>{sc.caption}</span>
                <span className={s.track} aria-hidden="true">
                  <span
                    ref={(el) => {
                      bars.current[i] = el;
                    }}
                  />
                </span>
              </button>
            ))}
          </div>
          {!still && (
            <button type="button" className={s.play} onClick={toggle} aria-label={playing ? "Pause" : index === scenes.length - 1 ? "Replay" : "Play"} data-control="">
              {playing ? (
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M3.5 2.5v7M8.5 2.5v7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              ) : index === scenes.length - 1 ? (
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

        <div ref={screen} className={s.screen} onClick={still ? undefined : press}>
          <div className={s.canvas}>
            {scenes.map((sc, i) => {
              const on = i === index;
              return (
                <div
                  key={sc.key}
                  role="tabpanel"
                  id={`${uid}-panel-${sc.key}`}
                  aria-labelledby={`${uid}-tab-${sc.key}`}
                  className={s.panel}
                  data-scene={sc.key}
                  data-on={on ? "" : undefined}
                  data-behind={i === index - 1 ? "" : undefined}
                  data-stacked={i > 0 ? "" : undefined}
                  data-run={on && run && playing ? "" : undefined}
                  data-rest={on && rest ? "" : undefined}
                  aria-hidden={!on || undefined}
                  inert={!on || undefined}
                >
                  {/* The first scene is standing there already; every later one arrives. */}
                  <div key={`v-${shows[i]}`} className={s.view} data-aside={sc.aside ? "" : undefined} data-arrives={shows[i] ? "" : undefined}>
                    <div className={s.main}>{sc.view}</div>
                    {sc.aside && (
                      <div className={s.aside} style={{ "--aside-at": `${sc.asideAt ?? 900}ms` } as CSSProperties}>
                        {sc.aside}
                      </div>
                    )}
                  </div>
                  {on && run && !rest && <Cursor key={`c-${token}`} />}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </StageContext.Provider>
  );
}

/**
 * The visible pointer: it walks the active scene's cues in time with the
 * CSS sequence. data-cue marks an element, data-at the ms it is pressed,
 * data-hold how long it stays pressed (a drag). Positions are read live.
 */
function Cursor() {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const me = el.current;
    const frame = me?.parentElement;
    if (!me || !frame) return;
    const cues = [...frame.querySelectorAll<HTMLElement>("[data-cue]")]
      .filter((c) => c.getClientRects().length > 0)
      .map((c) => ({ el: c, at: Number(c.dataset.at ?? 0) * PACE, hold: Number(c.dataset.hold ?? 0) * PACE }))
      .sort((a, b) => a.at - b.at);
    if (!cues.length) return;
    let x = frame.offsetWidth * 0.9;
    let y = frame.offsetHeight * 1.02;
    const start = performance.now();
    let last = start;
    let raf = 0;
    const end = cues[cues.length - 1].at + cues[cues.length - 1].hold + 900;
    const step = (now: number) => {
      const t = now - start;
      const dt = Math.min(64, now - last);
      last = now;
      const f = frame.getBoundingClientRect();
      // The scene is drawn larger than its own lengths; the pointer is placed in those.
      const z = f.width / frame.offsetWidth || 1;
      const cue = cues.find((c) => t < c.at + c.hold + 220) ?? cues[cues.length - 1];
      const r = cue.el.getBoundingClientRect();
      const tx = (r.left - f.left + r.width * 0.5) / z;
      const ty = (r.top - f.top + r.height * 0.58) / z;
      const pressed = t >= cue.at && t < cue.at + Math.max(160, cue.hold);
      const k = 1 - Math.exp(-dt / (pressed && cue.hold ? 36 : 90));
      x += (tx - x) * k;
      y += (ty - y) * k;
      me.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${pressed ? 0.86 : 1})`;
      me.style.opacity = t > 80 && t < end ? "1" : "0";
      if (pressed) me.dataset.pressed = "";
      else delete me.dataset.pressed;
      if (t < end + 400) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <span ref={el} className={s.cursor} aria-hidden="true">
      <svg width="20" height="22" viewBox="0 0 20 22">
        <path d="M2 1.5v16.2l4.3-3.9 2.9 6.6 3-1.3-2.9-6.5 5.9-.4z" fill="#fff" stroke="#111" strokeWidth="1.3" strokeLinejoin="round" />
      </svg>
      <span className={s.ring} />
    </span>
  );
}

/**
 * A figure that counts to its value when its scene plays. The server renders
 * the value itself, so it is right without script and with reduced motion.
 */
export function Tally({ scene, value, from = 0, at = 0, length = 800, decimals = 0, prefix = "", suffix = "" }: { scene: string; value: number; from?: number; at?: number; length?: number; decimals?: number; prefix?: string; suffix?: string }) {
  const { active, run, still, token, rest } = useStage();
  const [tick, setTick] = useState<{ token: number; v: number } | null>(null);
  const playing = !still && active === scene && run;
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const t0 = performance.now() + at * PACE;
    const step = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - t0) / (length * PACE_D)));
      setTick({ token, v: from + (value - from) * (1 - Math.pow(1 - k, 3)) });
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, token, value, from, at, length]);
  const shown = still || rest || active !== scene || !run ? value : tick && tick.token === token ? tick.v : from;
  const text = shown.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return (
    <span className={s.tally}>
      {prefix}
      {text}
      {suffix}
    </span>
  );
}
