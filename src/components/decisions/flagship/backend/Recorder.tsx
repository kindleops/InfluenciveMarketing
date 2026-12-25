"use client";

import { memo, useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type FocusEvent, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { busyText, clock, num, sampling, settled, verdict } from "./copy";
import { Magnifier, OrderHead } from "./Magnifier";
import { hit, paint, queueScale, type Geometry, type Lane, type LaneKey, type Paint } from "./paint";
import { stillTape, type Mark } from "./still";
import {
  advance, lost, migrate, migrating, nextToStop, opening, openingOrder, reading, replayDead, sendTwice, setAuto, setCrm, setTraffic, startingAt, stopWorker,
  KEEP, MAX_W, MIN_W, POOL, type Order, type Sim,
} from "./sim";
import s from "./backend.module.css";

/*
 * The recorder: the orders service running, written to a tape. Time runs
 * left from the bright line at the tape's right edge, where each part of
 * the system has its lane, its reading and its control. Under the tape one
 * order is magnified: the light that falls from it opens out from a few
 * pixels to the full width, and its steps carry the code that ran them.
 *
 * The service is simulated (sim.ts), not scripted: a control changes the
 * system and the tape shows what follows. Until the visitor touches it, the
 * recorder makes three interventions of its own, then rests. It stops off
 * screen and in a hidden tab, and it can be paused and wound back. The
 * server renders the opening tape as SVG (still.ts). Reduced motion: no
 * running tape; a control moves time on four seconds and shows the result.
 */

const LANES: LaneKey[] = ["edge", "workers", "db", "queue", "crm"];
/** The window the server draws, ms. */
const WINDOW = 7600;
/** The tape is drawn about thirty times a second, at no more than this many pixels. */
const FRAME = 30;
const PIXELS = 2_200_000;
/** Pixels per ms assumed for the opening's labels, before the tape is measured: a phone's. */
const NARROW = 0.049;
/** The recorder's own interventions, ms after it comes on screen. */
const SCRIPT: [number, (sim: Sim) => void][] = [
  [2600, (x) => setCrm(x, false)],
  [5200, (x) => sendTwice(x)],
  [8600, (x) => setCrm(x, true)],
  [12_000, (x) => stopWorker(x)],
];

const QUIET = "(prefers-reduced-motion: reduce)";
const isQuiet = () => matchMedia(QUIET).matches;
const onQuiet = (f: () => void) => {
  const q = matchMedia(QUIET);
  q.addEventListener("change", f);
  return () => q.removeEventListener("change", f);
};

type View = { t: number; at: number; n: number };

export function Recorder({ head }: { head: ReactNode }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  // The simulation is a mutable machine; `view` is the frame React shows of it.
  const [sim] = useState(opening);
  const [view, setView] = useState<View>(() => ({ t: sim.t, at: sim.t, n: 0 }));
  const [open, setOpen] = useState<Order>(() => openingOrder(sim));
  const [step, setStep] = useState("resume");
  const [live, setLive] = useState(false);
  const still = useSyncExternalStore(onQuiet, isQuiet, () => false);
  const [playing, setPlaying] = useState(true);
  const [back, setBack] = useState(0);
  const [touched, setTouched] = useState(false);
  const [dragging, setDragging] = useState(false);
  /** The tape's window, ms, and its pixels per ms. */
  const [view0, setSpan] = useState({ span: WINDOW, k: NARROW, rows: 3 });

  const root = useRef<HTMLDivElement>(null);
  const tape = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const flagBox = useRef<HTMLSpanElement>(null);
  const clockRef = useRef(sim.t);
  /** The labels are laid out once, from this time, and their strip is moved. */
  const [zero] = useState(sim.t);
  const geo = useRef<Geometry | null>(null);
  const hover = useRef<Order | null>(null);
  const scale = useRef(320);
  const openRef = useRef(open);
  const backRef = useRef(0);
  const playRef = useRef(true);
  const touchedRef = useRef(false);
  const onScreen = useRef(false);
  const last = useRef<Paint | null>(null);
  const grab = useRef<{ x: number; y: number; back: number; moved: boolean } | null>(null);

  useEffect(() => {
    openRef.current = open;
  }, [open]);
  useEffect(() => {
    backRef.current = back;
  }, [back]);
  useEffect(() => {
    playRef.current = playing;
  }, [playing]);

  /** Draws the tape, and the beam that falls from it, as they are at this instant. */
  const draw = useCallback(() => {
    const c = canvas.current;
    const g = geo.current;
    const ctx = c?.getContext("2d");
    if (!c || !g || !ctx) return;
    const now = clockRef.current;
    const T = now - backRef.current;
    const want = queueScale(sim, T - g.w / g.pxPerMs, T);
    scale.current += (want - scale.current) * 0.08;
    const p: Paint = { sim, T, now, g, open: openRef.current, hover: hover.current, scale: scale.current };
    last.current = p;
    const dpr = c.width / Math.max(1, c.clientWidth);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint(ctx, p);
    if (flagBox.current) flagBox.current.style.transform = `translate3d(${((zero - T) * g.pxPerMs).toFixed(1)}px, 0, 0)`;
  }, [sim, zero]);

  /** Reads the lanes' places from the page, so the canvas and the layout agree. */
  const measure = useCallback(() => {
    const el = tape.current;
    const c = canvas.current;
    if (!el || !c) return;
    const box = el.getBoundingClientRect();
    const w = c.clientWidth;
    const h = c.clientHeight;
    if (!w || !h) return;
    const lanes = {} as Record<LaneKey, Lane>;
    for (const k of LANES) {
      const r = el.querySelector(`[data-lane="${k}"]`)!.getBoundingClientRect();
      lanes[k] = { y: r.top - box.top, h: r.height };
    }
    const dpr = Math.min(2, window.devicePixelRatio || 1, Math.max(1, Math.sqrt(PIXELS / (w * h))));
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    // The window: about eight seconds on a wide screen, four on a phone.
    const windowMs = Math.max(4200, Math.min(9000, (w / 132) * 1000));
    const axis = root.current?.querySelector(`.${s.axis}`)?.getBoundingClientRect();
    geo.current = {
      w, h: el.clientHeight, lanes, pxPerMs: w / windowMs, stacked: lanes.workers.y - (lanes.edge.y + lanes.edge.h) > 20,
      beam: { h: h - el.clientHeight, left: axis ? axis.left - box.left : 0, right: axis ? axis.right - box.left : w },
    };
    setSpan({ span: windowMs, k: w / windowMs, rows: w < 560 ? 2 : 3 });
    draw();
  }, [draw]);

  const show = useCallback(() => setView((v) => ({ t: sim.t, at: clockRef.current - backRef.current, n: v.n + 1 })), [sim]);

  /* The clock. */
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const quiet = isQuiet();
    let raf = 0;
    let prev = 0;
    let shown = 0;
    let own = 0;
    let done = 0;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (prev && t - prev < FRAME && !grab.current?.moved) return;
      const dt = prev ? Math.min(200, t - prev) : 0;
      prev = t;
      if (playRef.current) {
        clockRef.current += dt;
        if (!touchedRef.current && done < SCRIPT.length) {
          own += dt;
          if (own >= SCRIPT[done][0]) SCRIPT[done++][1](sim);
        }
        advance(sim, clockRef.current + 50);
      }
      draw();
      // Left alone, the recorder opens a newer order as the last one leaves the tape.
      const g = geo.current;
      if (!touchedRef.current && playRef.current && g) {
        const o = openRef.current;
        const xEnd = g.w - (clockRef.current - o.tries[o.tries.length - 1].end) * g.pxPerMs;
        if (xEnd < g.w * 0.04) {
          const next = [...sim.orders].reverse().find((q) => q.answered !== null && q.answered < clockRef.current - 250);
          if (next) {
            openRef.current = next;
            setOpen(next);
            setStep("claim");
          }
        }
      }
      if (t - shown > 240) {
        shown = t;
        show();
      }
    };
    const start = () => {
      if (raf || quiet || !onScreen.current || document.hidden) return;
      prev = 0;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const io = new IntersectionObserver(
      ([e]) => {
        onScreen.current = !!e?.isIntersecting;
        if (onScreen.current) start();
        else stop();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    const vis = () => (document.hidden ? stop() : start());
    const ro = new ResizeObserver(measure);
    measure();
    if (quiet) playRef.current = false;
    setLive(true);
    io.observe(el);
    ro.observe(tape.current!);
    // A reading that wraps moves the lanes below it without changing the tape's own height.
    el.querySelectorAll("[data-lane]").forEach((x) => x.nextElementSibling && ro.observe(x.nextElementSibling));
    document.addEventListener("visibilitychange", vis);
    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, [sim, draw, measure, show]);

  /* While the tape stands still, a change is drawn when it happens. */
  useEffect(() => {
    if (live) draw();
  }, [open, back, live, view.n, draw]);

  const take = useCallback(() => {
    touchedRef.current = true;
    setTouched(true);
  }, []);

  /** An intervention: it lands now, and on a still tape time moves on far enough to see what followed. */
  const act = (f: (x: Sim) => void) => {
    take();
    setBack(0);
    backRef.current = 0;
    f(sim);
    if (still) forward(4000);
    else if (!playing) setPlaying(true);
    show();
  };
  const forward = (by: number) => {
    clockRef.current += by;
    advance(sim, clockRef.current + 50);
    show();
  };

  const choose = (o: Order | undefined | null) => {
    if (!o) return;
    take();
    setOpen(o);
    openRef.current = o;
    setStep(o.tries.some((x) => x.result === "cut") ? "resume" : o.tries.some((x) => x.result === "replayed") ? "replay" : o.tries.some((x) => x.result === "busy") ? "busy" : "claim");
  };
  const T = view.at;
  const finished = sim.orders.filter((o) => o.answered !== null && o.answered <= T);
  const idx = finished.indexOf(open);
  const newest = finished[finished.length - 1];

  /* The tape under the hand: drag to wind back, click to open an order. */
  const local = (e: PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };
  const limit = Math.min(KEEP - 12_000, Math.max(0, view.t - 9000));
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest("button, input, label")) return;
    grab.current = { x: e.clientX, y: e.clientY, back: backRef.current, moved: false };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const g = geo.current;
    const d = grab.current;
    if (!g || !last.current) return;
    if (d) {
      const dx = e.clientX - d.x;
      if (!d.moved && Math.abs(dx) > 6) {
        d.moved = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        take();
        setDragging(true);
      }
      if (d.moved) {
        const v = Math.max(0, Math.min(limit, d.back + dx / g.pxPerMs));
        backRef.current = v;
        setBack(v);
        if (!playRef.current) draw();
      }
      return;
    }
    if (e.pointerType !== "mouse") return;
    const [x, y] = local(e);
    const h = x > g.w ? null : hit(last.current, x, y, 16);
    if (h !== hover.current) {
      hover.current = h;
      if (tape.current) tape.current.dataset.over = h ? "" : undefined!;
      if (tape.current && !h) delete tape.current.dataset.over;
      if (!playRef.current || still) draw();
    }
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = grab.current;
    grab.current = null;
    setDragging(false);
    if (!d || d.moved || !last.current || !geo.current) return;
    const [x, y] = local(e);
    if (x > geo.current.w) return;
    choose(hit(last.current, x, y, e.pointerType === "mouse" ? 18 : 30));
  };
  const onLeave = () => {
    hover.current = null;
    if (tape.current) delete tape.current.dataset.over;
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape" && back) {
      setBack(0);
      backRef.current = 0;
    }
  };

  /* What the sentence and the lanes read, all at the time the tape shows. */
  const sampleAt = back ? (sim.samples.find((x) => x.t >= T) ?? sim.samples[sim.samples.length - 1]) : reading(sim);
  const say = verdict(sim, sampleAt);
  const starting = startingAt(sim, sampleAt.t);
  const passed = sim.migration?.locks.filter((k) => k.b <= sampleAt.t).pop();
  const lock = back ? (passed ? Math.round(passed.b - passed.a) : 0) : sim.lastLock;
  const stopAt = nextToStop(sim);
  const moving = migrating(sim);
  const inFlight = sim.sent - sim.answered;
  const tape0 = useMemo(() => stillTape(sim, sim.t, WINDOW), [sim]);
  const flags = stack(sim.flags, view0.k, view0.rows).filter((f) => f.t > T - 9000 && f.t <= T);
  // The open order is drawn again only while something about it can still change.
  const seen = settled(open, view.t) ? Infinity : view.t;
  const rev = `${open.tries.length}.${open.job.tries.length}.${open.job.state}`;
  const onStep = useCallback((k: string) => { take(); setStep(k); }, [take]);
  /** A visitor who works by keyboard has the recorder in hand as soon as they are in it: its own show would take the control away. */
  const onFocus = (e: FocusEvent) => {
    if (!touchedRef.current && e.target.matches(":focus-visible")) take();
  };

  return (
    <div ref={root} className={s.recorder} data-live={live ? "" : undefined} data-touched={touched ? "" : undefined} data-playing={live && playing && !still ? "" : undefined} data-still={still ? "" : undefined} onKeyDown={onKey} onFocus={onFocus}>
      <div className={s.light} aria-hidden="true" />
      <div className={s.desk}>
      <div className={s.top}>
        {head}
        <div className={s.count}>
        <dl className={s.ledger} data-testid="ledger">
          <div>
            <dt>Orders sent</dt>
            <dd>{num(sim.sent)}</dd>
          </div>
          <div>
            <dt>Answered</dt>
            <dd>
              {num(sim.answered)}
              <small>{inFlight ? `${inFlight} on the way` : "all of them"}</small>
            </dd>
          </div>
          <div>
            <dt>Written twice</dt>
            <dd data-zero="">{num(sim.doubled)}</dd>
          </div>
          <div>
            <dt>Lost</dt>
            <dd data-zero="">{num(lost(sim))}</dd>
          </div>
        </dl>
        {/* On a phone the controls are far from the sentence, so the count carries it along. */}
        <p className={s.brief} data-tone={say.tone} data-text={say.short} aria-hidden="true" />
        </div>
      </div>

      <div className={s.say}>
        <p className={s.verdict} data-tone={say.tone} data-testid="verdict">
          {say.text}
        </p>
        {/* Read out in a few words, without the counts that move by themselves, and only once a visitor has done something. */}
        <p className="sr-only" role="status">
          {touched ? say.short : ""}
        </p>
        <div className={s.transport}>
          {still ? (
            <button type="button" className={s.key} onClick={() => { take(); forward(2000); }}>
              Move on 2 s
            </button>
          ) : (
            <button type="button" className={s.key} onClick={() => { take(); setPlaying(!playing); }}>
              <i className={s.pp} data-k={playing ? "pause" : "play"} aria-hidden="true" />
              {playing ? "Pause" : "Run"}
            </button>
          )}
          <label className={s.look}>
            <span>Look back</span>
            <input
              type="range" min={0} max={40} step={0.5} value={Math.round(back / 500) / 2} aria-valuetext={back ? `${Math.round(back / 1000)} seconds ago` : "Now"}
              onChange={(e) => {
                take();
                const v = Math.min(limit, Number(e.target.value) * 1000);
                backRef.current = v;
                setBack(v);
              }}
              style={{ "--at": `${Math.min(100, (back / 40_000) * 100)}%` } as CSSProperties}
            />
            <output>{back ? `${(back / 1000).toFixed(back < 9950 ? 1 : 0)} s ago` : "Now"}</output>
          </label>
        </div>
      </div>

      <div
        ref={tape} className={s.tape} data-drag={dragging ? "" : undefined}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={() => { grab.current = null; setDragging(false); }} onPointerLeave={onLeave}
      >
        <canvas ref={canvas} className={s.canvas} role="img" aria-label="The tape: every drawn order as a mark in each lane it passed through, newest at the right" />
        <span className={s.now} aria-hidden="true" data-back={back ? "" : undefined} />
        <div className={s.ruler}>
          <span className={s.flags} aria-hidden="true">
            <span ref={flagBox}>
            {flags.map((f) => (
              <i key={`${f.t}${f.label}`} data-row={f.row} data-tone={f.tone} style={{ right: `${(((zero - f.t) / view0.span) * 100).toFixed(3)}%` }}>
                {f.label}
              </i>
            ))}
            </span>
          </span>
          <p className={s.clock}>
            <time>{clock(T)}</time> AM
          </p>
        </div>

        <LaneRow k="edge" name="Edge" still={tape0.edge} read={<>{sampleAt.shed ? <b data-tone="bad">{num(sampleAt.shed)} a second turned away</b> : <span>None turned away</span>}<span className={s.drawn}> · one order drawn in {sampling(sampleAt.rps)}</span></>}>
          <div className={s.slide}>
            <label htmlFor={`${uid}-rps`}>
              Requests a second <output htmlFor={`${uid}-rps`}>{num(sim.rps)}</output>
            </label>
            <input id={`${uid}-rps`} type="range" min={50} max={2400} step={50} value={sim.rps} onChange={(e) => { const v = Number(e.target.value); act((x) => setTraffic(x, v)); }} style={{ "--at": `${((sim.rps - 50) / 2350) * 100}%` } as CSSProperties} />
          </div>
          <button type="button" className={s.key} onClick={() => act(sendTwice)}>
            Send one twice
          </button>
        </LaneRow>

        <LaneRow k="workers" name="Workers" still={tape0.workers} read={<><b>{sampleAt.up}</b> of {MAX_W} running, {busyText(sampleAt.busy)}{starting ? `, ${starting} starting` : ""}<span className={s.under}>95 of 100 answered within <b data-tone={sampleAt.p95 > 200 ? "bad" : undefined}>{sampleAt.p95} ms</b></span></>}>
          <button type="button" className={s.key} data-danger="" disabled={stopAt < 0} onClick={() => act((x) => stopWorker(x))}>
            Stop a worker
          </button>
          <label className={s.check}>
            <input type="checkbox" checked={sim.auto} onChange={(e) => { const v = e.target.checked; act((x) => setAuto(x, v)); }} />
            <i aria-hidden="true" />
            <span>Add workers as load grows</span>
          </label>
          <p className={s.rule}>
            Up to 180 requests a second each. {sim.auto ? `One more past 8 in 10 busy, ${MIN_W} to ${MAX_W}.` : "Fixed at four."} Past that, shoppers are asked to try again (429).
          </p>
        </LaneRow>

        <LaneRow k="db" name="Postgres" still={tape0.db} read={<><b>{sampleAt.conns}</b> of {POOL} connections{lock ? ` · last schema lock ${lock} ms` : ""}</>}>
          <button type="button" className={s.key} disabled={moving} onClick={() => act(migrate)}>
            {moving ? "Migrating" : "Run a migration"}
          </button>
        </LaneRow>

        <LaneRow k="queue" name="Queue" still={tape0.queue} read={<><b>{num(sampleAt.depth)}</b> waiting{sampleAt.dead ? <> · <b data-tone="bad">{num(sampleAt.dead)} in dead letters</b></> : " · no dead letters"}</>}>
          <button type="button" className={s.key} disabled={!sim.dead || !sim.crm} onClick={() => act(replayDead)}>
            Replay dead letters
          </button>
        </LaneRow>

        <LaneRow k="crm" name="CRM" still={tape0.crm} read={sampleAt.crm ? "Answering" : <b data-tone="bad">Returning 503</b>}>
          <button type="button" className={s.key} aria-label={sim.crm ? "Take it down: the CRM" : "Bring it back: the CRM"} data-on={sim.crm ? undefined : ""} data-danger="" onClick={() => act((x) => setCrm(x, !x.crm))}>
            {sim.crm ? "Take it down" : "Bring it back"}
          </button>
        </LaneRow>
      </div>

      </div>
      <div className={s.beam} aria-hidden="true" />

      <div className={s.order} data-testid="order">
        <div className={s.orderHead}>
          <div>
            <OrderHead order={open} now={settled(open, T) ? Infinity : T} rev={rev} />
          </div>
          <div className={s.orderNav} role="group" aria-label="Orders on the tape">
            <button type="button" className={s.key} disabled={idx === 0 || !finished.length} onClick={() => choose(finished[idx < 0 ? finished.length - 1 : idx - 1])}>
              Earlier
            </button>
            <button type="button" className={s.key} disabled={idx < 0 || idx >= finished.length - 1} onClick={() => choose(finished[idx + 1])}>
              Later
            </button>
            <button type="button" className={s.key} disabled={!newest || newest === open} onClick={() => choose(newest)}>
              Newest
            </button>
          </div>
        </div>
        <Magnifier order={open} now={seen} rev={rev} step={step} uid={uid} onStep={onStep} />
      </div>
      <p className={s.fine}>
        An example service with simulated traffic, worked out on this page as you watch. No integration or partnership is implied.
      </p>
    </div>
  );
}

function LaneRow({ k, name, still, read, children }: { k: LaneKey; name: string; still: Mark[]; read: ReactNode; children: ReactNode }) {
  return (
    <section className={s.lane} data-k={k} aria-label={name}>
      <div className={s.track} data-lane={k}>
        <Opening marks={still} />
      </div>
      <div className={s.head}>
        <h3 className={s.name}>{name}</h3>
        <p className={s.read}>{read}</p>
        <div className={s.controls}>{children}</div>
      </div>
    </section>
  );
}

/** The opening tape, as the server draws it. */
const Opening = memo(function Opening({ marks }: { marks: Mark[] }) {
  return (
    <svg className={s.still} viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
      {marks.map((m, i) => (
        <path key={i} d={m.d} fill={m.fill ?? "none"} stroke={m.stroke} strokeWidth={m.w} strokeDasharray={m.dash} opacity={m.o} vectorEffect={m.stroke ? "non-scaling-stroke" : undefined} />
      ))}
    </svg>
  );
});

/** Each label ends at its moment; one that would touch the last takes the next row up. With every row taken it is left out: its line is still on the tape. */
function stack(list: Sim["flags"], k: number, rows: number) {
  const ends = Array.from({ length: rows }, () => -Infinity);
  return list.flatMap((f) => {
    const from = f.t - (f.label.length * 7 + 22) / k;
    const row = ends.findIndex((e) => e <= from);
    if (row < 0) return [];
    ends[row] = f.t;
    return [{ ...f, row }];
  });
}
