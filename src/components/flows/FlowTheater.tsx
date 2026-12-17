"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { LOGOS } from "@/content/logos";
import type { Flow, FlowStep, FlowSystem } from "@/content/flows";
import { SCREENS } from "@/content/flow-screens";
import { ScreenWindow } from "./Screens";
import { Director, scriptMs } from "./Director";
import { PLAY_FLOW_EVENT } from "./play";
import { SlackMark } from "./SlackMark";
import { useScrollEdges } from "@/components/home/useScrollEdges";
import s from "./theater.module.css";

/*
 * The automation theater: one flow at a time, played across the real tools
 * it touches. A camera follows the work from system to system, a packet of
 * light carries the event along the wire, each card shows the payload as it
 * lands and the log underneath records it, line by line. Then the next flow.
 *
 * Every value is an example (fictional companies and amounts). Plays only while visible,
 * pauses on request, and with reduced motion shows each flow complete and
 * still, chosen by hand.
 */

const STEP_MS = 1500;
const HUMAN_MS = 2300;
const END_MS = 2800;

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function brandOf(sys: FlowSystem) {
  if (!sys.logo) return sys.mono === "AI" ? "#a9b2ff" : "#f4f5f7";
  const hex = LOGOS[sys.logo].hex;
  const lum = (0.299 * parseInt(hex.slice(0, 2), 16) + 0.587 * parseInt(hex.slice(2, 4), 16) + 0.114 * parseInt(hex.slice(4, 6), 16)) / 255;
  return lum < 0.28 ? "#f4f5f7" : `#${hex}`;
}

function Mark({ sys, size = 22 }: { sys: FlowSystem; size?: number }) {
  if (sys.name === "Slack") return <SlackMark size={size} />;
  if (sys.logo) return <BrandLogo slug={sys.logo} size={size} />;
  return (
    <span className={s.mono} data-ai={sys.mono === "AI" || undefined}>
      {sys.mono}
    </span>
  );
}

const KIND: Record<FlowStep["kind"], string> = { trigger: "Trigger", ai: "AI step", check: "Lookup", human: "Person", action: "Action" };

function stamp(base: number, offset: number) {
  const d = new Date(base + offset);
  return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}:${String(d.getUTCSeconds()).padStart(2, "0")}.${String(d.getUTCMilliseconds()).padStart(3, "0")}`;
}

/**
 * `featured` is the homepage's stage: a larger window on the app, a pace
 * about 28 percent quicker than the library's, and no caption lines (the
 * page carries its own context). Off by default, so other pages are as they were.
 */
const FEATURED_PACE = 0.72;

/**
 * `openOnFirst` (opt-in, /automations): the server frame shows the first
 * flow's first screen, the one the run starts on, instead of its last, so
 * nothing changes under the visitor when the run begins. With reduced motion
 * it still rests on the finished flow.
 */
export function FlowTheater({
  flows,
  label = "Automation examples",
  featured = false,
  openOnFirst = false,
  legible = false,
}: {
  flows: Flow[];
  label?: string;
  featured?: boolean;
  openOnFirst?: boolean;
  /** Opt-in: no text under 12px in the theater's chrome and the screens' small meta. */
  legible?: boolean;
}) {
  const pace = featured ? FEATURED_PACE : 1;
  // A step chosen by hand while the theater is still (reduced motion).
  const [pick, setPick] = useState<number | null>(openOnFirst ? 0 : null);
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  useScrollEdges(bar);
  const [f, setF] = useState(0);
  // SSR and reduced motion: the whole flow, complete.
  const [step, setStep] = useState(flows[0].steps.length);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [still, setStill] = useState(true);
  const flow = flows[f];
  const n = flow.steps.length;
  const done = step >= n;

  useEffect(() => {
    if (reduced()) {
      if (openOnFirst) setPick(null);
      return;
    }
    setStill(false);
    setStep(0);
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [openOnFirst]);

  // The clock: advance a step, hold on people and on the finish, then move on.
  useEffect(() => {
    if (still || !playing || !visible) return;
    const current = flow.steps[Math.min(step, n - 1)];
    const sc = SCREENS[flow.id]?.[step - 1];
    const base = current.kind === "human" ? HUMAN_MS : STEP_MS;
    const wait = Math.round((step >= n ? END_MS : step === 0 ? 700 : Math.max(base, sc ? scriptMs(sc) : 0)) * pace);
    const t = setTimeout(() => {
      if (step >= n) {
        setF((x) => (x + 1) % flows.length);
        setStep(0);
      } else setStep(step + 1);
    }, wait);
    return () => clearTimeout(t);
  }, [step, playing, visible, still, flow, n, flows.length, pace]);

  const choose = useCallback(
    (i: number) => {
      setF(i);
      setPick(null);
      setStep(still ? flows[i].steps.length : 0);
    },
    [still, flows],
  );

  // Another part of the page can ask for a flow by id (the library's "Watch it run").
  useEffect(() => {
    const onPlay = (e: Event) => {
      const i = flows.findIndex((x) => x.id === (e as CustomEvent<string>).detail);
      if (i < 0) return;
      choose(i);
      setPlaying(true);
    };
    window.addEventListener(PLAY_FLOW_EVENT, onPlay);
    return () => window.removeEventListener(PLAY_FLOW_EVENT, onPlay);
  }, [flows, choose]);

  // Keep the active scene in view when the scene bar scrolls sideways.
  useEffect(() => {
    const el = bar.current;
    const btn = el?.children[f] as HTMLElement | undefined;
    if (!el || !btn) return;
    const b = el.getBoundingClientRect();
    const r = btn.getBoundingClientRect();
    if (r.left >= b.left - 1 && r.right <= b.right + 1) return;
    el.scrollTo({ left: el.scrollLeft + r.left - b.left - (b.width - r.width) / 2, behavior: reduced() ? "auto" : "smooth" });
  }, [f]);

  const active = Math.min(Math.max(step - 1, 0), n - 1);
  // The window shows the tool the work is in; the one before recedes.
  const screens = SCREENS[flow.id] ?? [];
  const shownIdx = still ? (pick ?? n - 1) : active;
  // A step card brings its tool back on screen; while playing, the run
  // carries on from there.
  const jump = (i: number) => {
    if (still) setPick(i);
    else setStep(i + 1);
  };
  const curKey = `${flow.id}:${shownIdx}`;
  // Updated during render, not in an effect, so the screen that is leaving
  // never drops out for a frame: it is the same element, still finished on
  // its last state, that turns into the outgoing layer as the next comes in.
  const [layers, setLayers] = useState<{ cur: string; prev: string | null }>({ cur: curKey, prev: null });
  if (layers.cur !== curKey) setLayers({ cur: curKey, prev: layers.cur });
  const layerOf = (key: string) => {
    const [fid, i] = key.split(":");
    const fl = flows.find((x) => x.id === fid);
    const sc = SCREENS[fid]?.[Number(i)];
    return fl && sc ? { sys: fl.steps[Number(i)].sys, sc } : null;
  };
  const base = Date.UTC(2026, 0, 1, 14, 2, 31, 218);
  const timesOf = (fl: Flow) => {
    let t = 0;
    return fl.steps.map((st) => (t += st.ms + 40));
  };
  const times = timesOf(flow);
  // The log carries the previous run above this one (the loop's last flow,
  // the first time), so it is never an empty box.
  const prevFlow = flows[(f - 1 + flows.length) % flows.length];
  const prevTimes = timesOf(prevFlow);
  const logLines = [
    ...(still || flows.length < 2 ? [] : prevFlow.steps.map((st, i) => ({ st, key: `${prevFlow.id}-${i}`, at: base - 60_000 + prevTimes[i] }))),
    ...flow.steps.slice(0, still ? n : step).map((st, i) => ({ st, key: `${flow.id}-${i}`, at: base + times[i] })),
  ].slice(-9);
  const canPrev = !still && active > 0;
  const canNext = !still && active < n - 1;
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const total = flow.steps.reduce((a, st) => a + st.ms, 0);
  const people = flow.steps.filter((st) => st.kind === "human").length;

  return (
    <div ref={root} className={s.theater} data-still={still || undefined} data-done={done || undefined} data-featured={featured || undefined} data-legible={legible || undefined}>
      {/* Scenes */}
      <div className={s.top}>
        <div ref={bar} className={s.scenes} role="group" aria-label={label}>
          {flows.map((x, i) => (
            <button key={x.id} type="button" className={s.scene} aria-pressed={i === f} onClick={() => choose(i)}>
              <span className={s.sceneTeam}>{x.team}</span>
              <span className={s.sceneTitle}>{x.title}</span>
              <span className={s.sceneBar} aria-hidden="true">
                <i
                  key={`${x.id}-${i === f ? f : "x"}`}
                  style={{ "--p": i === f ? (still ? 1 : step / n) : 0 } as CSSProperties}
                />
              </span>
            </button>
          ))}
        </div>
        {!still && (
          <button type="button" className={s.play} onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause the examples" : "Play the examples"}>
            {playing ? (
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                <rect x="2" y="1.5" width="3" height="9" rx="1" fill="currentColor" />
                <rect x="7" y="1.5" width="3" height="9" rx="1" fill="currentColor" />
              </svg>
            ) : (
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                <path d="M3 1.8v8.4a.6.6 0 0 0 .9.5l6.6-4.2a.6.6 0 0 0 0-1L3.9 1.3a.6.6 0 0 0-.9.5Z" fill="currentColor" />
              </svg>
            )}
          </button>
        )}
      </div>

      {/* For assistive tech: the flow as a list. */}
      <div className="sr-only">
        <p>
          {flow.title}: {flow.summary}
        </p>
        <ol>
          {flow.steps.map((st, i) => (
            <li key={i}>
              {st.sys.name}: {st.says}
            </li>
          ))}
        </ol>
        <p>{flow.person}</p>
      </div>

      {/* Stage: the camera follows the active system. */}
      <div className={s.stage}>
        <div className={s.floor} aria-hidden="true" />
        <div className={s.headline} aria-hidden="true">
          <span className={s.flowTitle}>{flow.title}</span>
          <span className={s.flowSummary}>{flow.summary}</span>
        </div>
        <div className={s.screens} aria-hidden="true">
          {[layers.prev, layers.cur].map((key) => {
            const L = key && (key !== layers.cur || screens[shownIdx]) ? layerOf(key) : null;
            if (!key || !L || (key === layers.prev && key === layers.cur)) return null;
            const out = key !== layers.cur;
            return (
              <div className={s.layer} data-role={out ? "out" : "in"} key={key}>
                <Director screen={L.sc} still={out || still || !playing} pace={pace}>
                  <ScreenWindow sys={L.sys} screen={L.sc} />
                </Director>
              </div>
            );
          })}
          {!featured && <span className={s.screenNote}>Illustrative recreation · not a screenshot</span>}
        </div>
        {!still && (
          <div className={s.stepNav}>
            <button type="button" onClick={() => jump(active - 1)} disabled={!canPrev} aria-label="Previous step">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 6 9 12l6 6" />
              </svg>
            </button>
            <button type="button" onClick={() => jump(active + 1)} disabled={!canNext} aria-label="Next step">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m9 6 6 6-6 6" />
              </svg>
            </button>
          </div>
        )}
        <div
          className={s.track}
          style={{ "--i": still ? (n - 1) / 2 : active, "--n": n } as CSSProperties}
          key={flow.id}
          role="group"
          aria-label={`Steps of ${flow.title}`}
          onPointerDown={(e) => {
            if (e.pointerType !== "mouse") swipe.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerUp={(e) => {
            const from = swipe.current;
            swipe.current = null;
            if (!from || still) return;
            const dx = e.clientX - from.x;
            if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(e.clientY - from.y)) return;
            if (dx < 0 && canNext) jump(active + 1);
            if (dx > 0 && canPrev) jump(active - 1);
          }}
          onPointerCancel={() => {
            swipe.current = null;
          }}
        >
          {flow.steps.map((st, i) => {
            const state = still || i < active || (done && i === active) ? "done" : i === active && step > 0 ? "active" : "idle";
            return (
              <div key={st.action + i} className={s.node} data-state={state} data-kind={st.kind} style={{ "--brand": brandOf(st.sys), "--k": i } as CSSProperties}>
                {i > 0 && (
                  <span className={s.wire} data-lit={i <= active || still || undefined}>
                    {i === active && !still && step > 0 && <i className={s.packet} key={`${flow.id}-${i}`} />}
                  </span>
                )}
                <button
                  type="button"
                  className={s.card}
                  onClick={() => jump(i)}
                  aria-label={`Step ${i + 1}, ${st.sys.name}: ${st.says}`}
                  aria-pressed={i === shownIdx}
                >
                  <span className={s.cardHead} aria-hidden="true">
                    <span className={s.logo}>
                      <Mark sys={st.sys} />
                    </span>
                    <span className={s.sys}>
                      {st.sys.name}
                      <small>{KIND[st.kind]}</small>
                    </span>
                    <span className={s.tick} />
                  </span>
                  <code className={s.action} aria-hidden="true">
                    {st.action}
                  </code>
                  <span className={s.says} aria-hidden="true">
                    {st.says}
                  </span>
                  {st.kind === "human" && (
                    <span className={s.approve} aria-hidden="true">
                      {state === "active" ? "Waiting for approval" : "Approved"}
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
        <div className={s.result} data-on={done || undefined} aria-hidden="true">
          <span className={s.resultDot} />
          <b>{flow.outcome}</b>
          {!featured && (
            <span>
              {n} steps · {people ? `${people} approval${people > 1 ? "s" : ""} · ` : ""}
              {(total / 1000).toFixed(1)} s machine time
            </span>
          )}
        </div>
      </div>

      {/* The log: what the system recorded. */}
      <div className={s.log} aria-hidden="true">
        <div className={s.logHead}>
          <span>Run log</span>
          {!featured && <span>Illustrative · every value is an example</span>}
        </div>
        <ol>
          {logLines.map(({ st, key, at }) => (
            <li key={key} data-kind={st.kind}>
              <span className={s.ts}>{stamp(at, 0)}</span>
              <span className={s.lsys} style={{ "--brand": brandOf(st.sys) } as CSSProperties}>
                <Mark sys={st.sys} size={12} />
                {st.sys.name.toLowerCase()}
              </span>
              <span className={s.lact}>{st.action}</span>
              <span className={s.lsays}>{st.says}</span>
            </li>
          ))}
        </ol>
      </div>

      <p className={s.person}>
        <i aria-hidden="true" />
        {flow.person}
      </p>
    </div>
  );
}
