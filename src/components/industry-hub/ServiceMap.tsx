"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { GlowFrame } from "@/components/premium/Premium";
import pm from "@/components/premium/premium.module.css";
import hp from "./premium.module.css";
import s from "./map.module.css";
import { HUB_SHOW } from "./OfferCard";

/*
 * The service map: a chooser of services down the side and a stage that
 * shows the chosen service applied to a business in the industry, as a
 * product moment in motion.
 *
 * Every moment is rendered on the server (the words, the product surface and
 * the links to its services are in the HTML); the inactive ones are hidden.
 * A moment's motion is CSS, timed by --at delays, and waits paused on its
 * first frame until the map is on screen and hydrated (data-run). The map
 * then plays on its own, moment after moment, pausing while a pointer or
 * focus is on it, off screen or in a background tab; choosing a service or
 * pressing Pause hands it to the visitor, as does the offer card's link
 * back to a moment (a "hub:show" event). A cursor walks each moment's
 * cues (data-cue, data-at) so the clicking and dragging is visible.
 * With reduced motion nothing plays: each moment shows its finished state.
 */

export interface MapMoment {
  id: string;
  label: string;
  setting: string;
  duration: number;
  links: { href: string; name: string }[];
  view: ReactNode;
}

type Stage = { active: string; run: boolean; still: boolean; token: number };
const StageContext = createContext<Stage>({ active: "", run: false, still: true, token: 0 });
export const useStage = () => useContext(StageContext);

/** How long a leaving moment stays mounted: its 150ms fade, with room to spare. */
const FADE = 240;

export function ServiceMap({ moments, label }: { moments: MapMoment[]; label: string }) {
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [playing, setPlaying] = useState(true);
  // Paused with the control (not by choosing a service): the bar holds where it was.
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);
  const [seen, setSeen] = useState(false);
  // Set once the map has hydrated and read the visitor's motion setting.
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState(0);
  // How many times each moment has come on: its view remounts each time, so its sequence starts again.
  const [shows, setShows] = useState(() => moments.map(() => 0));
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement | null>(null);
  const held = useRef({ hover: false, focus: false, hidden: false });
  const elapsed = useRef(0);
  const id = useId();

  // Reduced motion: nothing plays on its own and every moment is at rest.
  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => {
      setStill(q.matches);
      if (q.matches) setPlaying(false);
      setReady(true);
    };
    set();
    q.addEventListener("change", set);
    return () => q.removeEventListener("change", set);
  }, []);

  // Runs once the map is on screen; holds while it is off screen or the tab is in the background.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      held.current.hidden = !e.isIntersecting;
      if (e.isIntersecting) setSeen(true);
    }, { threshold: 0.25 });
    io.observe(el);
    const vis = () => {
      if (document.hidden) held.current.hidden = true;
    };
    document.addEventListener("visibilitychange", vis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  const go = useCallback(
    (next: number) => {
      setIndex((now) => {
        if (now === next) return now;
        setLeaving(now);
        return next;
      });
      elapsed.current = 0;
      setToken((t) => t + 1);
      setShows((all) => all.map((n, i) => (i === next ? n + 1 : n)));
    },
    [],
  );

  useEffect(() => {
    if (leaving === null) return;
    const t = window.setTimeout(() => setLeaving(null), FADE);
    return () => window.clearTimeout(t);
  }, [leaving]);

  // The clock: while playing and not held, the active moment's time runs; at its end the next one comes on.
  useEffect(() => {
    if (still || !seen) {
      bar.current?.style.setProperty("--p", "0");
      return;
    }
    // Paused: the bar keeps how far the moment had run ; a chosen moment shows its bar whole, as the choice).
    if (!playing) {
      bar.current?.style.setProperty("--p", String(Math.min(1, elapsed.current / moments[index].duration)));
      return;
    }
    let frame = 0;
    let last = performance.now();
    const duration = moments[index].duration;
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      const h = held.current;
      if (!h.hover && !h.focus && !h.hidden && !document.hidden) elapsed.current += dt;
      bar.current?.style.setProperty("--p", String(Math.min(1, elapsed.current / duration)));
      if (elapsed.current >= duration) {
        go((index + 1) % moments.length);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, still, seen, index, moments, go]);

  // On a phone the chooser is a row: the chosen service scrolls into it, without moving the page.
  useLayoutEffect(() => {
    const row = list.current;
    const tab = row?.querySelector<HTMLElement>(`[data-index="${index}"]`);
    if (!row || !tab || row.scrollWidth <= row.clientWidth) return;
    const left = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
    row.scrollTo({ left, behavior: still ? "auto" : "smooth" });
  }, [index, still]);

  const choose = (i: number) => {
    setPlaying(false);
    setPaused(false);
    go(i);
  };

  // The offer card's way back: show the named moment (or just the map) and bring the map into view.
  useEffect(() => {
    const show = (e: Event) => {
      const want = (e as CustomEvent<{ id?: string }>).detail?.id;
      const i = want ? moments.findIndex((m) => m.id === want) : -1;
      if (i >= 0) {
        setPlaying(false);
        setPaused(false);
        go(i);
      }
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      root.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      list.current?.querySelector<HTMLElement>(`[data-index="${i >= 0 ? i : index}"]`)?.focus({ preventScroll: true });
    };
    window.addEventListener(HUB_SHOW, show);
    return () => window.removeEventListener(HUB_SHOW, show);
  }, [moments, go, index]);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = moments.length;
    const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = (to + n) % n;
    choose(next);
    list.current?.querySelector<HTMLElement>(`[data-index="${next}"]`)?.focus();
  };

  const run = seen && !still;
  const ctx: Stage = { active: moments[index].id, run, still, token };

  return (
    <StageContext.Provider value={ctx}>
      <div
        ref={root}
        className={s.map}
        data-map=""
        data-ready={ready ? "" : undefined}
        data-playing={playing && !still ? "" : undefined}
        data-paused={paused && !playing && !still ? "" : undefined}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") held.current.hover = true;
        }}
        onPointerLeave={() => (held.current.hover = false)}
        onFocus={(e) => {
          // Focus held by the chooser itself does not stop the tour; focus inside a moment's links does.
          held.current.focus = !(e.target as HTMLElement).closest("[role=tab], [data-toggle]");
        }}
        onBlur={() => (held.current.focus = false)}
      >
        <div className={s.side}>
          <div ref={list} className={s.list} role="tablist" aria-label={label} aria-orientation="vertical">
            {moments.map((m, i) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                id={`${id}-tab-${m.id}`}
                aria-controls={`${id}-panel-${m.id}`}
                aria-selected={i === index}
                tabIndex={i === index ? 0 : -1}
                data-index={i}
                className={s.tab}
                onClick={() => choose(i)}
                onKeyDown={(e) => onKey(e, i)}
              >
                <span className={s.tabLabel}>{m.label}</span>
                <span className={s.track} aria-hidden="true">
                  <span ref={i === index ? bar : undefined} className={s.progress} />
                </span>
              </button>
            ))}
          </div>
          {!still && (
            <button
              type="button"
              className={s.toggle}
              data-toggle=""
              onClick={() => {
                setPaused(playing);
                setPlaying(!playing);
              }}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                {playing ? <path d="M4 2.5v9M10 2.5v9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /> : <path d="M4 2.2v9.6L11.6 7z" fill="currentColor" />}
              </svg>
              {playing ? "Pause the tour" : "Play the tour"}
            </button>
          )}
        </div>

        <div ref={stage} className={s.stage}>
          {/*
           * The premium frame (src/components/premium) around the stage's
           * product window: one frame for every moment, so its edge light and
           * bloom hold steady while the moments change inside it.
           */}
          <GlowFrame className={hp.stageFrame}>
            <div className={hp.stageGlass} />
          </GlowFrame>
          {/* The frame's lit top edge, over the moments so it reads on a light product too. */}
          <span aria-hidden="true" className={`${pm.edge} ${hp.stageEdge}`} />
          {moments.map((m, i) => {
            const on = i === index;
            const out = i === leaving;
            return (
              <div
                key={m.id}
                role="tabpanel"
                id={`${id}-panel-${m.id}`}
                aria-labelledby={`${id}-tab-${m.id}`}
                className={s.panel}
                data-moment={m.id}
                data-on={on ? "" : undefined}
                data-leaving={out ? "" : undefined}
                data-run={on && run ? "" : undefined}
                data-off={!on && !out ? "" : undefined}
                aria-hidden={!on || undefined}
                inert={!on || undefined}
              >
                <div className={s.frame} data-frame="">
                  {/* A fresh mount per showing, so the moment's sequence starts from its first frame. */}
                  <div key={`view-${shows[i]}`} className={s.view}>
                    {m.view}
                  </div>
                  {on && run && <Cursor key={`cursor-${token}`} />}
                </div>
                <div className={s.caption}>
                  <p className={s.setting}>{m.setting}</p>
                  <ul className={s.links} role="list">
                    {m.links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href}>
                          {l.name}
                          <span aria-hidden="true">→</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </StageContext.Provider>
  );
}

/**
 * The visible pointer: it walks the active moment's cues in time with the
 * CSS sequence. Each cue is an element with data-cue and data-at (ms from
 * the start); data-hold keeps the pointer pressed on it while it moves (a
 * drag). Positions are read live, so it follows an element that moves and
 * fits any layout the moment takes, phone or desktop.
 */
function Cursor() {
  const el = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const me = el.current;
    const frame = me?.parentElement;
    if (!me || !frame) return;
    const cues = [...frame.querySelectorAll<HTMLElement>("[data-cue]")]
      .map((c) => ({ el: c, at: Number(c.dataset.at ?? 0), hold: Number(c.dataset.hold ?? 0) }))
      .sort((a, b) => a.at - b.at);
    if (!cues.length) return;
    const box = frame.getBoundingClientRect();
    let x = box.width * 0.92;
    let y = box.height * 1.02;
    const start = performance.now();
    let last = start;
    let raf = 0;
    const end = cues[cues.length - 1].at + cues[cues.length - 1].hold + 900;

    const step = (now: number) => {
      const t = now - start;
      const dt = Math.min(64, now - last);
      last = now;
      const f = frame.getBoundingClientRect();
      // The cue being aimed at: the first whose press (and hold) has not finished.
      const cue = cues.find((c) => t < c.at + c.hold + 220) ?? cues[cues.length - 1];
      const r = cue.el.getBoundingClientRect();
      const tx = r.left - f.left + r.width * 0.5;
      const ty = r.top - f.top + r.height * 0.58;
      const pressed = t >= cue.at && t < cue.at + Math.max(160, cue.hold);
      // Eased towards the target; a held cue is followed closely, like a hand on a card.
      const k = 1 - Math.exp(-dt / (pressed && cue.hold ? 40 : 110));
      x += (tx - x) * k;
      y += (ty - y) * k;
      const visible = t > 80 && t < end;
      me.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${pressed ? 0.86 : 1})`;
      me.style.opacity = visible ? "1" : "0";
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
 * A figure that counts up to its value when its moment plays. The server
 * renders the value itself, so it is right before and without script and
 * with reduced motion.
 */
export function Tally({ moment, value, from = 0, at = 0, length = 900, format = "int", prefix = "", suffix = "" }: { moment: string; value: number; from?: number; at?: number; length?: number; format?: "int" | "money" | "dec1" | "dec2"; prefix?: string; suffix?: string }) {
  const { active, run, still, token } = useStage();
  // The figure while it counts, tagged with the showing it belongs to, so a
  // new showing starts from `from` without resetting state in the effect.
  const [tick, setTick] = useState<{ token: number; v: number } | null>(null);
  const playing = !still && active === moment && run;
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const t0 = performance.now() + at;
    const step = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - t0) / length));
      setTick({ token, v: from + (value - from) * (1 - Math.pow(1 - k, 3)) });
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, token, value, from, at, length]);
  // At rest, or for another moment: the value itself. On its first frame,
  // waiting to play: the figure it starts from.
  const shown =
    still || active !== moment ? value : !run ? from : tick && tick.token === token ? tick.v : from;
  const text =
    format === "dec1" ? shown.toFixed(1) : format === "dec2" ? shown.toFixed(2) : Math.round(shown).toLocaleString("en-US");
  return (
    <span className={s.tally}>
      {prefix}
      {format === "money" ? Math.round(shown).toLocaleString("en-US") : text}
      {suffix}
    </span>
  );
}
