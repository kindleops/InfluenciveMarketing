"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type FocusEvent, type UIEvent } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { LOGOS } from "@/content/logos";
import type { Flow, FlowStep, FlowSystem } from "@/content/flows";
import { SCREENS } from "@/content/flow-screens";
import { ScreenWindow } from "./Screens";
import { Director, scriptMs } from "./Director";
import { useScrollEdges } from "@/components/home/useScrollEdges";
import { PLAY_FLOW_EVENT } from "./play";
import s from "./theater.module.css";

/*
 * The automation theater: one flow at a time, played across the real tools
 * it touches. A camera follows the work from system to system, a packet of
 * light carries the event along the wire, each card shows the payload as it
 * lands and the log underneath records it, line by line. Then the next flow.
 *
 * Every value is an example (labelled on screen). Plays only while visible,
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
 * `compact` is the homepage's shorter stage: the same theater without the run
 * log, on a lower stage. Each screen appears in its finished state (no cursor,
 * no typing) and holds long enough to be read (about three quarters of a
 * second; longer where a person signs off). The chosen flow plays once and
 * rests on its result, with the whole track drawn back into view, instead of
 * cycling through every flow. Each step card is a button that brings its
 * screen back. It defaults to off, so every other page is unchanged.
 */
const COMPACT_FIRST_MS = 450;
const COMPACT_STEP_MS = 720;
const COMPACT_HUMAN_MS = 1100;
export function FlowTheater({ flows, label = "Automation examples", compact = false }: { flows: Flow[]; label?: string; compact?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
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
  const resting = compact && done && !still;
  const running = playing && !resting;
  // Held on a step (a card chosen, or paused): the visitor is looking, not
  // watching. Like the rest, a held flow draws back to show every card (on
  // tablets and wider), so any step can be chosen directly.
  const held = compact && !still && !running && !done;
  const fit = resting || held;

  useEffect(() => {
    if (reduced()) return;
    setStill(false);
    setStep(0);
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The clock: advance a step, hold on people and on the finish, then move on.
  useEffect(() => {
    // Compact rests on a finished flow until one is chosen or replayed.
    if (still || !playing || !visible || (compact && step >= n)) return;
    const current = flow.steps[Math.min(step, n - 1)];
    const sc = SCREENS[flow.id]?.[step - 1];
    const base = current.kind === "human" ? HUMAN_MS : STEP_MS;
    const wait = compact
      ? step === 0
        ? COMPACT_FIRST_MS
        : current.kind === "human"
          ? COMPACT_HUMAN_MS
          : COMPACT_STEP_MS
      : step >= n
        ? END_MS
        : step === 0
          ? 700
          : Math.max(base, sc ? scriptMs(sc) : 0);
    const t = setTimeout(() => {
      if (step >= n) {
        setF((x) => (x + 1) % flows.length);
        setStep(0);
      } else setStep(step + 1);
    }, wait);
    return () => clearTimeout(t);
  }, [step, playing, visible, still, flow, n, flows.length, compact]);

  const choose = useCallback(
    (i: number) => {
      setF(i);
      setStep(still ? flows[i].steps.length : 0);
      if (compact) setPlaying(true);
    },
    [still, flows, compact],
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
  // Still (reduced motion) shows the last screen unless a step is chosen.
  const shownIdx = still ? Math.min(Math.max(step, 1), n) - 1 : active;
  // Compact: a step card brings its screen back and holds there.
  const revisit = (i: number) => {
    setPlaying(false);
    setStep(i + 1);
  };
  // Compact: a card reached with the keyboard holds the run (as a carousel
  // pauses on focus) and is brought into view, without changing the step.
  // Held, a wide frame shows every card; a phone pans to the focused one.
  const [look, setLook] = useState<{ key: string; i: number } | null>(null);
  const lookKey = `${flow.id}:${step}`;
  const lookAt = look && look.key === lookKey ? look.i : null;
  // The camera's position is always derived from the card it should show
  // (the step, or the card in keyboard focus), never from where it was.
  const camera = still ? (n - 1) / 2 : (lookAt ?? active);
  // The stage clips; it must never scroll. A browser asked to bring a
  // half-hidden card into view (focus, find in page, a test's click) would
  // otherwise scroll the stage itself, and that offset would outlive the
  // flow. The moving stage is `overflow: clip`; this resets any stray offset.
  const unscroll = (e: UIEvent<HTMLDivElement>) => {
    if (still) return;
    const el = e.currentTarget;
    if (el.scrollLeft || el.scrollTop) el.scrollTo(0, 0);
  };
  // Still (reduced motion), where the track scrolls by hand: bring the card
  // whose screen is shown to the middle, measured from the card itself, so
  // the track never rests on the first card under the last screen.
  useLayoutEffect(() => {
    const el = track.current;
    if (!still || !compact || !el || !reduced()) return;
    const node = el.querySelectorAll<HTMLElement>("[data-step]")[shownIdx];
    if (!node || el.scrollWidth <= el.clientWidth) return;
    el.scrollLeft = Math.max(0, node.offsetLeft + node.offsetWidth / 2 - el.clientWidth / 2);
  }, [still, compact, shownIdx, flow.id]);
  const curKey = `${flow.id}:${shownIdx}`;
  const [layers, setLayers] = useState<{ cur: string; prev: string | null }>({ cur: curKey, prev: null });
  useEffect(() => {
    setLayers((l) => (l.cur === curKey ? l : { cur: curKey, prev: l.cur }));
  }, [curKey]);
  // The screen leaving: known in the same render the new one arrives in.
  const prevKey = layers.cur !== curKey ? layers.cur : layers.prev !== curKey ? layers.prev : null;
  const layerOf = (key: string) => {
    const [fid, i] = key.split(":");
    const fl = flows.find((x) => x.id === fid);
    const sc = SCREENS[fid]?.[Number(i)];
    return fl && sc ? { sys: fl.steps[Number(i)].sys, sc } : null;
  };
  const base = Date.UTC(2026, 0, 1, 14, 2, 31, 218);
  let t = 0;
  const times = flow.steps.map((st) => (t += st.ms + 40));
  const total = flow.steps.reduce((a, st) => a + st.ms, 0);
  const people = flow.steps.filter((st) => st.kind === "human").length;

  return (
    <div ref={root} className={s.theater} data-still={still || undefined} data-resting={resting || undefined} data-fit={fit || undefined} data-done={done || undefined} data-compact={compact || undefined} data-held={held || undefined}>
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
          <button type="button" className={s.play} onClick={() => {
              if (resting) {
                setStep(0);
                setPlaying(true);
              } else setPlaying((p) => !p);
            }}
            aria-label={running ? "Pause the examples" : "Play the examples"}
          >
            {running ? (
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
      <div ref={stage} className={s.stage} aria-hidden={compact ? undefined : "true"} onScroll={compact ? unscroll : undefined}>
        <div className={s.floor} aria-hidden="true" />
        {/* Compact: the chosen scene button already names the flow. */}
        {!compact && (
          <div className={s.headline}>
            <span className={s.flowTitle}>{flow.title}</span>
            <span className={s.flowSummary}>{flow.summary}</span>
          </div>
        )}
        <div className={s.screens} aria-hidden="true">
          {/* Each screen keeps its own layer, keyed by the screen, so the one
              leaving is the same painted element (never a fresh, empty copy)
              and the one arriving is laid over it. */}
          {(prevKey ? [prevKey, curKey] : [curKey]).map((key) => {
            const L = layerOf(key);
            if (!L) return null;
            const out = key !== curKey;
            return (
              <div className={s.layer} data-role={out ? "out" : "in"} key={key}>
                <Director screen={L.sc} still={out || still || !playing || compact}>
                  <ScreenWindow sys={L.sys} screen={L.sc} plain={compact} />
                </Director>
              </div>
            );
          })}
          {!compact && <span className={s.screenNote}>Illustrative recreation · not a screenshot</span>}
        </div>
        <div
          ref={track}
          className={s.track}
          style={{ "--i": camera, "--n": n } as CSSProperties}
          key={flow.id}
          data-rest={fit || undefined}
          role={compact ? "group" : undefined}
          aria-label={compact ? `Steps of ${flow.title}` : undefined}
        >
          {flow.steps.map((st, i) => {
            const state = still || i < active || (done && i === active) ? "done" : i === active && step > 0 ? "active" : "idle";
            const Card = compact ? "button" : "div";
            return (
              <div key={st.action + i} className={s.node} data-step={i} data-state={state} data-kind={st.kind} style={{ "--brand": brandOf(st.sys), "--k": i } as CSSProperties}>
                {i > 0 && (
                  <span className={s.wire} data-lit={i <= active || still || undefined}>
                    {i === active && !still && step > 0 && <i className={s.packet} key={`${flow.id}-${i}`} />}
                  </span>
                )}
                <Card
                  className={s.card}
                  {...(compact
                    ? {
                        type: "button" as const,
                        onClick: () => revisit(i),
                        onFocus: (e: FocusEvent<HTMLElement>) => {
                          if (still || !e.currentTarget.matches(":focus-visible")) return;
                          setPlaying(false);
                          setLook({ key: lookKey, i });
                        },
                        "aria-label": `Step ${i + 1}, ${st.sys.name}: ${st.says}`,
                        "aria-pressed": i === shownIdx && step > 0,
                      }
                    : {})}
                >
                  {/* The button's label carries the step; its face is a picture. */}
                  <span className={s.cardHead} aria-hidden={compact || undefined}>
                    <span className={s.logo}>
                      <Mark sys={st.sys} />
                    </span>
                    <span className={s.sys}>
                      {st.sys.name}
                      <small>{KIND[st.kind]}</small>
                    </span>
                    <span className={s.tick} />
                  </span>
                  <code className={s.action} aria-hidden={compact || undefined}>
                    {st.action}
                  </code>
                  <span className={s.says} aria-hidden={compact || undefined}>
                    {st.says}
                  </span>
                  {st.kind === "human" && <span className={s.approve} aria-hidden={compact || undefined}>{state === "active" ? "Waiting for approval" : "Approved"}</span>}
                </Card>
              </div>
            );
          })}
        </div>
        <div className={s.result} data-on={done || undefined} aria-hidden="true">
          <span className={s.resultDot} />
          <b>{flow.outcome}</b>
          <span>
            {n} steps · {people ? `${people} approval${people > 1 ? "s" : ""} · ` : ""}
            {(total / 1000).toFixed(1)} s machine time
          </span>
        </div>
      </div>

      {/* The log: what the system recorded. */}
      {!compact && <div className={s.log} aria-hidden="true">
        <div className={s.logHead}>
          <span>Run log</span>
          <span>Illustrative · every value is an example</span>
        </div>
        <ol>
          {flow.steps.slice(0, still ? n : step).map((st, i) => (
            <li key={`${flow.id}-${i}`} data-kind={st.kind}>
              <span className={s.ts}>{stamp(base, times[i])}</span>
              <span className={s.lsys} style={{ "--brand": brandOf(st.sys) } as CSSProperties}>
                <Mark sys={st.sys} size={12} />
                {st.sys.name.toLowerCase()}
              </span>
              <span className={s.lact}>{st.action}</span>
              <span className={s.lsays}>{st.says}</span>
            </li>
          ))}
        </ol>
      </div>}

      <p className={s.person}>
        <i aria-hidden="true" />
        {flow.person}
      </p>
    </div>
  );
}
