"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import { disc, paint, perMark, places, spread, type Disc, type Mark } from "./draw";
import type { Test } from "./data";
import { MAX_WEEKS, early, firstCall, lead, read, run, size, tally, thousand, type Plan, type Reading, type Rule, type Truth } from "./model";
import s from "./crowd.module.css";

/*
 * The crowd, worked. One number decides everything, how many visitors the
 * test needs, so that is set first and the disc takes that size. Then the
 * days arrive, ring by ring, and the page is held on the first green day with
 * the question every team gets asked. Whatever is chosen, the rest arrive.
 * Then the whole test becomes one mark among a thousand of itself.
 *
 * It plays by itself once, up to the green day, and never again after the
 * visitor touches anything. The server renders that day, at rest.
 */

const n0 = (x: number) => Math.round(x).toLocaleString("en-US");
const n1 = (x: number) => Math.abs(x).toFixed(1);
const signed = (x: number) => `${x < -0.05 ? "−" : x > 0.05 ? "+" : ""}${n1(x)}`;
const LETTER = ["", "B", "C", "D"];
const PACE = 430;
const REST = 110;

const RULES: { key: Rule; label: string }[] = [
  { key: "daily", label: "Every day" },
  { key: "weekly", label: "Every week" },
  { key: "once", label: "Once, at the end" },
];

export function Stage({ test, titleId, still }: { test: Test; titleId: string; still: string }) {
  const [plan, setPlan] = useState<Plan>(test.plan);
  const [truth, setTruth] = useState<Truth>("nothing");
  const [rule, setRule] = useState<Rule>("daily");
  const [no, setNo] = useState(test.no);
  const [view, setView] = useState<"one" | "many">("one");
  const z = useMemo(() => size(plan), [plan]);
  const [step, setStep] = useState<"last" | "first">("last");
  const settled = useMemo(() => (z.long ? null : run(no, plan, truth)), [no, plan, truth, z]);
  const call = useMemo(() => (settled ? firstCall(settled, z) : null), [settled, z]);
  const first = step === "first" && test.early;
  const one = useMemo(() => (settled && first ? early(no, plan, first.rate, first.lift) : settled), [settled, first, no, plan]);
  const thing = first || test.thing;
  const [day, setDay] = useState(() => call ?? z.runDays);
  const [shipped, setShipped] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const [fresh, setFresh] = useState(true);
  const [live, setLive] = useState(false);

  const thousandRuns = useMemo(() => (view === "many" && !z.long ? thousand(plan, truth) : null), [view, plan, truth, z]);
  const tallies = useMemo(() => (thousandRuns ? { daily: tally(thousandRuns, z, "daily"), weekly: tally(thousandRuns, z, "weekly"), once: tally(thousandRuns, z, "once") } : null), [thousandRuns, z]);

  /* ---- The canvas ------------------------------------------------------- */
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const g = useRef({ w: 0, h: 0, R: 0, dpr: 1, disc: null as Disc | null, day: 0, goal: 0, pace: PACE, far: 0, to: 0, marks: [] as Mark[], move: 1, raf: 0, last: 0, seen: false, still: false, font: "500 15px sans-serif" });
  const touched = useRef(false);
  const now = useRef({ shipped, no, hover, days: z.runDays, versions: plan.versions });

  const draw = useCallback(() => {
    const e = g.current;
    const c = canvas.current?.getContext("2d");
    if (!c || !e.disc) return;
    const { shipped, no, hover, days, versions } = now.current;
    const t = e.far;
    paint(c, { w: e.w, h: e.h, dpr: e.dpr, R: e.R, disc: e.disc, day: e.day, days, shipped, far: t, marks: e.marks, no, hover, letters: ["A", "B", "C", "D"].slice(0, versions), font: e.font });
  }, []);

  const wake = useCallback(() => {
    const e = g.current;
    if (e.raf) return;
    e.last = 0;
    if (!e.seen) {
      // Nobody is watching: land where it was going.
      e.far = e.to;
      for (const m of e.marks) Object.assign(m, { x: m.tx, y: m.ty, fill: m.tf });
      e.move = 1;
      draw();
      return;
    }
    const step = (ts: number) => {
      e.raf = 0;
      if (!e.seen || document.hidden) return;
      const dt = e.last ? Math.min(ts - e.last, 50) : 16;
      e.last = ts;
      let busy = false;
      if (e.day !== e.goal) {
        const was = Math.floor(e.day);
        e.day = Math.min(e.goal, e.day + dt / e.pace);
        if (Math.floor(e.day) !== was) setDay(Math.floor(e.day));
        if (e.day >= e.goal) setPlaying(false);
        else busy = true;
      }
      if (e.far !== e.to) {
        const d = dt / 1500;
        e.far = e.to > e.far ? Math.min(e.to, e.far + d) : Math.max(e.to, e.far - d);
        if (e.far !== e.to) busy = true;
      }
      if (e.move < 1) {
        e.move = Math.min(1, e.move + dt / 900);
        const k = 1 - Math.pow(1 - e.move, 3);
        const f = e.move >= 1 ? 1 : Math.min(1, k * 0.16 + 0.02);
        for (const m of e.marks) {
          m.x += (m.tx - m.x) * f;
          m.y += (m.ty - m.y) * f;
          m.fill += (m.tf - m.fill) * f;
        }
        if (e.move < 1) busy = true;
      }
      const real = e.far;
      e.far = real * real * (3 - 2 * real);
      draw();
      e.far = real;
      if (busy) e.raf = requestAnimationFrame(step);
    };
    e.raf = requestAnimationFrame(step);
  }, [draw]);

  /* The size of the room, and a disc for the test in it. */
  const [room, setRoom] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setRoom({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const e = g.current;
    const c = canvas.current;
    if (!c || !room.w) return;
    const id = requestAnimationFrame(() => {
      e.dpr = Math.min(2.5, window.devicePixelRatio || 1);
      e.w = room.w;
      e.h = room.h;
      e.R = Math.min(room.h / 2 - 14, room.w / 2 - 14);
      if (c.width !== Math.round(e.w * e.dpr) || c.height !== Math.round(e.h * e.dpr)) {
        c.width = Math.round(e.w * e.dpr);
        c.height = Math.round(e.h * e.dpr);
      }
      e.font = `500 15px ${getComputedStyle(c).fontFamily}`;
      const r = Math.max(40, (e.R - (plan.versions > 2 ? 16 : 0)) * spread(z.long ? test.plan.daily * 300 : z.total, size(test.plan).total));
      const shown = one ?? { no, days: 7, versions: plan.versions, cum: new Uint32Array(7 * plan.versions) };
      e.disc = disc(shown, one ? z : { ...z, runDays: 7, arm: Math.min(z.arm, 60000), total: Math.min(z.total, 120000) }, r, e.dpr);
      draw();
      setLive(true);
    });
    return () => cancelAnimationFrame(id);
  }, [room, one, z, no, plan.versions, test.plan, draw]);

  useEffect(() => {
    now.current = { shipped, no, hover, days: z.runDays, versions: plan.versions };
    draw();
  }, [shipped, no, hover, z, plan.versions, draw]);

  /* A day chosen by hand lands at once. */
  useEffect(() => {
    const e = g.current;
    if (playing) return;
    e.day = e.goal = z.long ? 0 : day;
    draw();
  }, [day, playing, z, draw]);

  useEffect(() => {
    const e = g.current;
    if (!tallies || !e.R) return;
    e.marks = places(tallies[rule].ends, z.runDays, e.R, e.marks.length ? e.marks : undefined);
    if (e.still || e.far < 0.5) for (const m of e.marks) Object.assign(m, { x: m.tx, y: m.ty, fill: m.tf });
    else e.move = 0;
    e.to = 1;
    if (e.still) e.far = 1;
    wake();
  }, [tallies, rule, z, room, wake]);
  useEffect(() => {
    if (view !== "one") return;
    const e = g.current;
    e.to = 0;
    if (e.still) e.far = 0;
    wake();
  }, [view, wake]);

  const go = useCallback(
    (from: number, to: number, pace: number) => {
      const e = g.current;
      if (e.still) {
        setDay(to);
        return;
      }
      e.day = from;
      e.goal = to;
      e.pace = pace;
      setDay(Math.floor(from));
      setPlaying(true);
      wake();
    },
    [wake],
  );

  /* Plays once, up to the green day. */
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const e = g.current;
    e.still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      (all) => {
        // A busy page hands over several at once; the last is where it stands.
        const x = all[all.length - 1];
        e.seen = !!x?.isIntersecting;
        if (e.seen) wake();
        if (x && x.intersectionRatio >= 0.55 && !touched.current && !e.still && call) {
          touched.current = true;
          go(0, call, PACE);
        }
      },
      { threshold: [0, 0.55] },
    );
    io.observe(el);
    const vis = () => {
      if (!document.hidden) wake();
    };
    document.addEventListener("visibilitychange", vis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
      cancelAnimationFrame(e.raf);
      e.raf = 0;
    };
  }, [call, go, wake]);

  /* ---- What the visitor does -------------------------------------------- */
  const touch = () => {
    touched.current = true;
    setFresh(false);
  };
  const hold = () => {
    g.current.goal = g.current.day = day;
    setPlaying(false);
  };
  const setP = (k: keyof Plan) => (v: number) => {
    touch();
    hold();
    const next = { ...plan, [k]: v };
    const nz = size(next);
    setPlan(next);
    setShipped(null);
    setView("one");
    const c = nz.long ? null : firstCall(run(no, next, truth), nz);
    setDay(c ?? nz.runDays);
  };
  const choose = (n: number, from: Rule = rule) => {
    const t = tallies?.[from].ends.find((e) => e.no === n);
    touch();
    setNo(n);
    setShipped(null);
    setHover(null);
    setDay(t?.day ?? z.runDays);
    setPlaying(false);
    setView("one");
  };
  /** On a phone the disc is above the button that changes it. */
  const show = () => {
    const el = box.current!;
    const b = el.getBoundingClientRect();
    if (b.top < 60 || b.bottom > innerHeight) el.scrollIntoView({ block: b.height > innerHeight * 0.6 ? "center" : "start", behavior: g.current.still ? "instant" : "smooth" });
  };
  const near = (e: RPointerEvent) => {
    if (view !== "many" || g.current.far < 1) return null;
    const b = canvas.current!.getBoundingClientRect();
    const x = e.clientX - b.left - g.current.w / 2;
    const y = e.clientY - b.top - g.current.h / 2;
    let best: number | null = null;
    let d = 16 * 16;
    for (const m of g.current.marks) {
      const q = (m.x - x) ** 2 + (m.y - y) ** 2;
      if (q < d) {
        d = q;
        best = m.no;
      }
    }
    return best;
  };

  const top = one && day > 0 ? lead(one, z, day) : null;
  const rest = one ? lead(one, z, z.runDays) : null;
  const over = day >= z.runDays;
  const base = one && day > 0 ? read(one, z, day) : null;
  const t = tallies?.[rule];
  const hovered = hover != null && t ? t.ends.find((e) => e.no === hover) : null;
  const unit = perMark(z.total);
  const scale = Math.max(12, plan.lift * 3, first ? first.lift * 1.5 : 0);
  const many = plan.versions > 2;

  return (
    <div className={s.stage} data-view={view} data-live={live ? "" : undefined} data-playing={playing ? "" : undefined} style={{ "--brand": test.color } as CSSProperties}>
      <div className={s.bar}>
        <p className={s.site}>
          <span className={s.logo} aria-hidden="true">
            {test.mark}
          </span>
          <span className={s.name}>{test.name}</span>
          <span className={s.example}>Example business, simulated visitors</span>
        </p>
        <div className={s.switch} role="group" aria-label="How much to look at">
          <button type="button" aria-pressed={view === "one"} onClick={() => (touch(), setView("one"))}>
            One test
          </button>
          <button
            type="button"
            aria-pressed={view === "many"}
            disabled={z.long}
            onClick={() => {
              touch();
              hold();
              setView("many");
            }}
          >
            A thousand of it
          </button>
        </div>
      </div>

      <div className={s.left}>
        {view === "one" ? (
          <>
            <h3 className={s.h3}>How long does the test need?</h3>
            <div className={s.fields}>
              <Slide label={`${cap(test.thing.many)} per 1,000 visitors`} value={plan.rate} min={5} max={200} step={1} show={String(plan.rate)} on={setP("rate")} />
              <Slide label="Smallest change worth shipping" value={plan.lift} min={1} max={40} step={0.5} show={`+${plan.lift}`} on={setP("lift")} />
              <Slide label="Visitors a day" value={plan.daily} min={100} max={20000} step={100} show={n0(plan.daily)} on={setP("daily")} />
              <Slide label="Versions, with the original" value={plan.versions} min={2} max={4} step={1} show={String(plan.versions)} on={setP("versions")} />
            </div>
            {/* On a phone this answer stays at the foot of the screen while the sliders above it are used. */}
            <div className={s.dock}>
              <Rings weeks={z.weeks} part={z.long ? 0 : day / z.runDays} />
              <p className={s.need} aria-live="polite">
                <b>{n0(z.long ? z.per * plan.versions : z.total)} visitors.</b> <span>{z.long ? `${z.weeks > 104 ? `${Math.round(z.weeks / 52)} years` : `${z.weeks} weeks`}.` : `${z.weeks} full ${z.weeks === 1 ? "week" : "weeks"}.`}</span>
              </p>
              <p className={s.reads} aria-hidden="true">
                {z.long ? "Don’t test it" : top ? signed(top.gap) : "0"} <span>{z.long ? "" : `day ${day}`}</span>
              </p>
            </div>
            <p className={s.small}>
              Enough to catch a change of {plan.lift} in 1,000 eight times in ten, and be fooled by nothing one time in twenty.{unit > 1 && !z.long ? ` One light is ${unit} visitors.` : ""}
            </p>
          </>
        ) : (
          <>
            <fieldset className={s.rules}>
              <legend className={s.h3}>When do you look?</legend>
              {RULES.map((r) => (
                <label key={r.key}>
                  <input type="radio" name="crowd-rule" checked={rule === r.key} onChange={() => (touch(), setRule(r.key))} />
                  <span>{r.label}</span>
                  <b>{tallies ? tallies[r.key].wins : ""}</b>
                </label>
              ))}
              <p className={s.small}>Tests called a winner, in 1,000.</p>
            </fieldset>
            <fieldset className={s.truth}>
              <legend className={s.h3}>What is the change really worth?</legend>
              {(["nothing", "worth"] as const).map((k) => (
                <label key={k}>
                  <input type="radio" name="crowd-truth" checked={truth === k} onChange={() => (touch(), setTruth(k))} />
                  <span>{k === "nothing" ? "Nothing" : `+${plan.lift} in 1,000`}</span>
                </label>
              ))}
            </fieldset>
            {t && (
              <div className={`${s.dock} ${s.tells}`} aria-hidden="true">
                <p>
                  <b>{t.wins}</b> of 1,000 {truth === "nothing" ? "found a winner that isn’t there" : "found the change"}
                </p>
              </div>
            )}
          </>
        )}
      </div>

      <div className={s.mid}>
        {view === "one" && (
          <p className={s.arms} data-n={plan.versions}>
            <span>
              {many ? `A. ${test.was}` : test.was}
              <b>{base ? `${base.a.toFixed(1)} in 1,000 ${thing.did}` : " "}</b>
            </span>
            <span>
              {many ? `${plan.versions - 1} changes, B to ${LETTER[plan.versions - 1]}` : test.now}
              <b>{base ? (many ? `best so far, ${top!.b.toFixed(1)}` : `${base.b.toFixed(1)} in 1,000 ${thing.did}`) : " "}</b>
            </span>
          </p>
        )}
        <div ref={box} className={s.box}>
          <span className={s.glow} aria-hidden="true" />
          <noscript>
            {/* eslint-disable-next-line @next/next/no-img-element -- fetched only where nothing can draw it */}
            <img className={s.still} src={still} alt="" width={1000} height={1000} />
          </noscript>
          <canvas
            ref={canvas}
            className={s.canvas}
            role="img"
            aria-label={view === "one" ? `${n0(z.total)} visitors in one disc, ${day} of ${z.runDays} days arrived` : "A thousand of the same test, each one a mark"}
            data-hot={hover != null ? "" : undefined}
            onPointerMove={(e) => setHover(near(e))}
            onPointerLeave={() => setHover(null)}
            onClick={(e) => {
              const n = near(e as unknown as RPointerEvent);
              if (n != null) choose(n);
            }}
          />
        </div>
        {view === "one" ? (
          <div className={s.days}>
            <button
              type="button"
              className={s.play}
              disabled={z.long}
              aria-label={playing ? "Pause" : over ? "Play the test again" : "Play"}
              onClick={() => {
                touch();
                if (playing) hold();
                else {
                  if (over) setShipped(null);
                  go(over ? 0 : day, z.runDays, Math.max(40, Math.min(PACE, 6000 / z.runDays)));
                }
              }}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                {playing ? <path d="M4 2.5v9M10 2.5v9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /> : <path d="M3.5 1.8v10.4L12 7z" fill="currentColor" />}
              </svg>
            </button>
            <input
              type="range"
              aria-label="Day of the test"
              aria-valuetext={`Day ${day} of ${z.runDays}`}
              min={0}
              max={z.runDays}
              step={1}
              value={Math.min(day, z.runDays)}
              disabled={z.long}
              style={{ "--at": `${(100 * Math.min(day, z.runDays)) / z.runDays}%`, "--weeks": z.weeks } as CSSProperties}
              onChange={(e) => {
                touch();
                setPlaying(false);
                g.current.goal = g.current.day = +e.target.value;
                setShipped(null);
                setDay(+e.target.value);
              }}
            />
            <span className={s.dayNo}>{z.long ? "Not run" : `Day ${day} of ${z.runDays}`}</span>
          </div>
        ) : (
          <p className={s.pick}>{hovered ? `Test ${hovered.no}, ${hovered.call === "win" ? "called a winner" : hovered.call ? "called a loser" : "never called"} on day ${hovered.day}. Open it.` : "Each mark is a whole test. Small ones were stopped early. Open any of them."}</p>
        )}
      </div>

      <div className={s.right}>
        {z.long ? (
          <div className={s.verdict}>
            <p className={s.big} data-words="">
              Don’t test it.
            </p>
            <p className={s.say}>
              Past {MAX_WEEKS} weeks, prices, seasons and the page itself change before the answer comes. Fix what the research found, or try something bolder.
            </p>
          </div>
        ) : view === "one" && one && rest ? (
          <div className={s.verdict}>
            {test.early && (
              <div className={`${s.switch} ${s.count}`} role="group" aria-label="What to count">
                {(["last", "first"] as const).map((k) => (
                  <button key={k} type="button" aria-pressed={step === k} onClick={() => (touch(), setStep(k))}>
                    {cap(k === "last" ? test.thing.many : test.early!.many)}
                  </button>
                ))}
              </div>
            )}
            <p className={s.big}>
              {shipped != null && over ? signed(rest.gap) : top ? signed(top.gap) : "0"}
              <span>{thing.many} in 1,000, change against original</span>
            </p>
            {Array.from({ length: plan.versions - 1 }, (_, i) => (
              <Range key={i} x={day > 0 ? read(one, z, day, i + 1) : null} scale={scale} label={many ? LETTER[i + 1] : ""} />
            ))}
            <Verdict {...{ say: first ? first.say : null, plan, day, days: z.runDays, top, rest, shipped, over, playing, truth }} />
            <div className={s.acts}>
              {shipped == null && !over && day > 0 && !(playing && !fresh) && (
                <>
                  <button
                    type="button"
                    className={s.primary}
                    disabled={playing}
                    onClick={() => {
                      touch();
                      setShipped(day);
                      go(day, z.runDays, REST);
                    }}
                  >
                    {top?.call === "loss" ? "Drop it" : "Ship it"}
                  </button>
                  <button type="button" className={s.second} disabled={playing} onClick={() => (touch(), go(day, z.runDays, REST))}>
                    Let it finish
                  </button>
                </>
              )}
              {over && !playing && (
                <button type="button" className={s.primary} onClick={() => (touch(), setView("many"), show())}>
                  Run it a thousand times
                </button>
              )}
            </div>
          </div>
        ) : t ? (
          <div className={s.verdict}>
            <p className={s.big}>
              {t.wins}
              <span>{truth === "nothing" ? "of 1,000 tests found a winner that isn’t there" : "of 1,000 tests found the change"}</span>
            </p>
            <p className={s.say} aria-live="polite">
              {truth === "nothing"
                ? rule === "once"
                  ? `Another ${t.losses} say it did harm. That is the one in twenty the plan allowed for.`
                  : `${many ? "" : `Another ${t.losses} say it did harm. `}Each look is one more chance to be fooled. Read once, at the end, it is ${tallies!.once.wins}.`
                : rule === "once"
                  ? `They claim +${t.claimed.toFixed(1)} on average, close to the +${plan.lift} it is worth. The other ${1000 - t.wins} were missed, as planned.`
                  : `They stop on their best day, so they claim +${t.claimed.toFixed(1)} on average. The change is worth +${plan.lift}.`}
            </p>
            <div className={s.acts}>
              <button
                type="button"
                className={s.second}
                onClick={() => {
                  const w = t.ends.filter((e) => e.call === "win" && e.no !== no);
                  if (w.length) choose(w[(no * 7) % w.length].no);
                  show();
                }}
              >
                Open one of the {t.wins}
              </button>
            </div>
          </div>
        ) : null}
      </div>
      <p className={s.foot} id={`${titleId}-note`}>
        An invented business and simulated visitors. Every draw is worked out on this page.
        {test.note ? ` ${test.note}` : ""}
      </p>
    </div>
  );
}

/** The disc in small: a ring for each week, filled as far as the test has run. */
function Rings({ weeks, part }: { weeks: number; part: number }) {
  const n = Math.min(weeks, 8);
  return (
    <svg className={s.rings} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r={(22 * Math.sqrt(part)).toFixed(2)} />
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} cx="24" cy="24" r={(22 * Math.sqrt((i + 1) / n)).toFixed(2)} data-ring="" />
      ))}
    </svg>
  );
}

const cap = (t: string) => t[0].toUpperCase() + t.slice(1);

type V = { say: string | null; plan: Plan; day: number; days: number; top: (Reading & { arm: number }) | null; rest: Reading; shipped: number | null; over: boolean; playing: boolean; truth: Truth };

function Verdict({ say, plan, days, top, rest, shipped, over, playing, truth }: V) {
  const truly = truth === "nothing" ? "We made this change do nothing." : `We made this change worth +${plan.lift}.`;
  let text: string;
  if (!top) text = "Nobody has arrived yet.";
  else if (say) text = say;
  else if (shipped != null && !over) text = `Decided on day ${shipped}. The rest are still arriving.`;
  else if (shipped != null) text = `You called it on day ${shipped}. By day ${days} the gap is ${signed(rest.gap)}. ${truly}`;
  else if (over)
    text =
      rest.call === "win"
        ? `Day ${days}, the day you chose. The range clears zero. ${truly}`
        : rest.call === "loss"
          ? `Day ${days}, the day you chose. The range says it does harm. ${truly}`
          : `Day ${days}, the day you chose. The range still holds zero, so nothing ships. ${truly}`;
  else if (top.call === "win") text = "The range clears zero, so the dashboard turns green. Is it over?";
  else if (top.call === "loss") text = "The range clears zero the wrong way. Is it over?";
  else text = `Give or take ${n1(top.half)}. The range still holds zero, so it could be nothing at all.`;
  return (
    <p className={s.say} aria-live={playing ? "off" : "polite"}>
      {text}
    </p>
  );
}

/** The gap and how far it could be out, against zero. */
function Range({ x, scale, label }: { x: Reading | null; scale: number; label: string }) {
  const at = (v: number) => 50 + (50 * Math.max(-scale, Math.min(scale, v))) / scale;
  return (
    <div className={s.range} data-call={x?.call ?? undefined}>
      {label && <span className={s.letter}>{label}</span>}
      <span className={s.axis} role="img" aria-label={x ? `Between ${signed(x.lo)} and ${signed(x.hi)}` : "No range yet"}>
        <i className={s.zero} />
        {x && (
          <>
            <i className={s.span} style={{ left: `${at(x.lo)}%`, right: `${100 - at(x.hi)}%` }} />
            <i className={s.gap} style={{ left: `${at(x.gap)}%` }} />
          </>
        )}
        <em style={{ left: "50%" }}>0</em>
        <em data-end="" style={{ left: 0 }}>
          −{scale}
        </em>
        <em data-end="" style={{ right: 0 }}>
          +{scale}
        </em>
      </span>
    </div>
  );
}

function Slide({ label, value, min, max, step, show, on }: { label: string; value: number; min: number; max: number; step: number; show: string; on: (n: number) => void }) {
  return (
    <label className={s.slide}>
      <span>
        {label}
        <b>{show}</b>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} style={{ "--at": `${(100 * (value - min)) / (max - min)}%` } as CSSProperties} onChange={(e) => on(+e.target.value)} />
    </label>
  );
}
