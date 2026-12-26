"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import { Gradient } from "../../gradient/Gradient";
import { CLOSE, FROM, NOON, ONE, OPEN, PRESETS, TO, asRead, clock, lessons, preset, runDay, type DayResult, type Limits, type PresetKey, type Result } from "./model";
import { Glyph, KIND, Motif, Sheet } from "./parts";
import type { Work, WorkDay } from "./types";
import s from "./ai.module.css";

/*
 * The day under the glass. Three grounds: the field, where a model's work is
 * placed by how sure it is (across) and what a mistake would cost (up); the
 * band above it, always a person's; and the column beside it, settled by
 * written rules. The glass covers the part of the field the system settles
 * by itself. Its edges are two ordinary sliders, and its corner can be
 * dragged.
 *
 * On screen for the first time it plays the day three ways (let it run, ask
 * every time, where we would start) and stops there. Anything the visitor
 * does ends that for good. The server renders the third, finished. Reduced
 * motion: nothing plays, and every change shows its result at once.
 */

type Who = { mark: string; name: string; color: string };
const num = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
const low = (n: number) => (n === 0 ? "none" : num[n].toLowerCase());

const TOUR: { key: PresetKey; ms: number; hold: number }[] = [
  { key: "run", ms: 5200, hold: 1500 },
  { key: "ask", ms: 5200, hold: 1500 },
  { key: "start", ms: 6400, hold: 0 },
];

const COSTS = ["a nuisance", "an awkward call", "a lost afternoon", "real money", "lasting harm"];
export const costWord = (k: number) => (k <= 0 ? "nothing" : COSTS[Math.min(4, Math.floor((k - 1) / 20))]);

export function Day({ day, who, intro }: { day: WorkDay; who: Who; intro: ReactNode }) {
  const [limits, setLimits] = useState<Limits>({ ...day.start, off: [], down: false });
  const [tomorrow, setTomorrow] = useState(false);
  const [t, setT] = useState(TO);
  const [play, setPlay] = useState<{ from: number; ms: number; n: number } | null>(null);
  const [tour, setTour] = useState(-1);
  const [open, setOpen] = useState<string | null>(null);
  const [live, setLive] = useState(false);
  const [still, setStill] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const visible = useRef(false);
  /** The card a reader opened, and how far down the screen it stood. */
  const back = useRef<{ id: string; at: number } | null>(null);

  const today = useMemo(() => runDay(day, limits), [day, limits]);
  const taught = useMemo(() => (tomorrow ? lessons(day, today) : []), [day, today, tomorrow]);
  const result = useMemo(() => (tomorrow ? runDay(day, limits, taught) : today), [day, limits, taught, today, tomorrow]);
  const work = useMemo(() => day.work.map((w) => asRead(w, taught)), [day, taught]);
  const at = useMemo(() => new Map(result.each.map((r) => [r.id, r])), [result]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- marks the hydrated page; the server's frame has no controls to work
    setLive(true);
    setStill(matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  const start = useCallback((ms: number) => setPlay((p) => ({ from: FROM, ms, n: (p?.n ?? 0) + 1 })), []);

  /* The clock. Steps of four minutes, so the page redraws only when it moves; stops off screen. */
  useEffect(() => {
    if (!play) return;
    let raf = 0;
    let last = 0;
    let now = play.from;
    const step = (ts: number) => {
      raf = requestAnimationFrame(step);
      const dt = last ? Math.min(ts - last, 60) : 0;
      last = ts;
      if (!visible.current || document.hidden) return;
      now += (dt / play.ms) * (TO - FROM);
      if (now >= TO) {
        cancelAnimationFrame(raf);
        setT(TO);
        setPlay(null);
        return;
      }
      setT(Math.floor(now / 4) * 4);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [play]);

  /* The tour. */
  useEffect(() => {
    const el = field.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = !!e?.isIntersecting;
        if (e && e.intersectionRatio >= 0.5 && !touched.current && !reduce) {
          touched.current = true;
          // A visitor already in here by keyboard keeps the day as it stands: papers still to come would take the focus with them.
          if (!root.current?.querySelector(":focus-visible")) setTour(0);
        }
      },
      { threshold: [0, 0.5] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (tour < 0) return;
    const step = TOUR[tour];
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the tour drives the same limits the visitor does
    setLimits((l) => ({ ...l, ...preset(day, step.key) }));
    setT(FROM);
    start(step.ms);
  }, [tour, day, start]);
  useEffect(() => {
    if (tour < 0 || play || t < TO) return;
    const id = window.setTimeout(() => setTour((n) => (n >= TOUR.length - 1 ? -1 : n + 1)), TOUR[tour].hold);
    return () => clearTimeout(id);
  }, [tour, play, t]);

  /* The sentence that says how the day went stays under the header while the field and the limits pass below it. */
  const home = useRef<HTMLDivElement>(null);
  const [docked, setDocked] = useState(false);
  useEffect(() => {
    const el = home.current;
    if (!el) return;
    // Everything below the header counts as on screen, so a jump past the row is noticed too.
    const io = new IntersectionObserver(([e]) => setDocked(!!e && !e.isIntersecting), { rootMargin: "-66px 0px 1000000px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /** The visitor takes over: the tour ends and the day stands finished. */
  const take = useCallback(() => {
    touched.current = true;
    setTour(-1);
    setPlay(null);
    setT(TO);
  }, []);
  const change = useCallback(
    (patch: Partial<Limits>) => {
      take();
      setLimits((l) => ({ ...l, ...patch }));
    },
    [take],
  );
  const replay = () => {
    touched.current = true;
    setTour(-1);
    setT(FROM);
    start(6400);
  };
  const stop = () => {
    touched.current = true;
    setTour(-1);
    setPlay(null);
    setT(TO);
  };

  /* The glass's corner. */
  const drag = (e: RPointerEvent<HTMLSpanElement>) => {
    const f = field.current;
    if (!f) return;
    e.preventDefault();
    const box = f.getBoundingClientRect();
    const cs = getComputedStyle(f);
    const sw = parseFloat(cs.getPropertyValue("--sw"));
    const sh = parseFloat(cs.getPropertyValue("--sh"));
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => {
      const x = (ev.clientX - box.left - sw / 2) / (box.width - sw);
      const y = (ev.clientY - box.top - sh / 2) / (box.height - sh);
      change({ sure: Math.round(50 + clamp(x) * 50), stake: Math.round((1 - clamp(y)) * 100) });
    };
    const up = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  };

  /* One piece of work, read closely. Closing it goes back to its card, where it was on the screen when it was opened. */
  const show = (id: string, from: HTMLElement) => {
    take();
    back.current = { id, at: from.getBoundingClientRect().top };
    setOpen(id);
  };
  const shut = useCallback(() => {
    const id = open;
    setOpen(null);
    requestAnimationFrame(() => {
      const card = root.current?.querySelector<HTMLElement>(`[data-scrap="${id}"]`);
      if (!card) return;
      card.focus({ preventScroll: true });
      const top = card.getBoundingClientRect().top;
      const was = back.current?.id === id ? back.current.at : (innerHeight - card.offsetHeight) / 2;
      scrollTo({ top: scrollY + top - was, behavior: "instant" });
    });
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const c = root.current?.querySelector<HTMLElement>(`[data-case="${open}"] [data-close]`);
    c?.focus({ preventScroll: true });
    const r = root.current?.getBoundingClientRect();
    if (r && (r.top < 0 || r.top > innerHeight * 0.4)) root.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") shut();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open, shut]);

  // The canvas draws the glass while it can redraw it; a still page keeps the stylesheet's.
  const glass = live && !still && !open;
  const x = (limits.sure - 50) / 50;
  const y = 1 - limits.stake / 100;
  const on = PRESETS.find((p) => {
    const v = preset(day, p.key);
    return v.sure === limits.sure && v.stake === limits.stake;
  })?.key;
  const running = !!play || tour >= 0;
  const seq = [...day.work].sort((a, b) => a.at - b.at).map((w) => w.id);
  const step = (id: string, d: number) => setOpen(seq[(seq.indexOf(id) + d + seq.length) % seq.length]);

  const scrap = (w: Work) => {
    const r = at.get(w.id)!;
    return <Scrap key={w.id} w={w} r={r} t={t} learned={taught.includes(w.id)} onOpen={(el) => show(w.id, el)} />;
  };

  return (
    <Gradient seed={0.12} className={s.sky} cap={0.5} bend={64} bevel={26}>
      <div aria-hidden="true" className={s.dim} />
      {intro}
      <div ref={root} className={s.stage} data-live={live ? "" : undefined} data-open={open ? "" : undefined} data-docked={docked ? "" : undefined} role="region" aria-label={`One day of work at ${who.name}, an example business with simulated data`}>

        <div className={s.day} inert={open ? true : undefined}>
          <div className={s.top}>
            <p className={s.site}>
              <span className={s.logo} style={{ background: who.color }} aria-hidden="true">
                {who.mark}
              </span>
              <span className={s.siteName}>{who.name}</span>
              <span className={s.example}>Example business, simulated day</span>
            </p>
            <div ref={home} className={s.clock}>
              <span className={s.time} aria-hidden="true">
                {clock(t)}
              </span>
              <button type="button" className={s.play} onClick={running ? stop : replay} hidden={still}>
                {running ? (
                  <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12">
                    <path d="M3.5 2.5v7M8.5 2.5v7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12">
                    <path d="M3.6 2.2v7.6L9.8 6z" fill="currentColor" />
                  </svg>
                )}
                {running ? "Stop" : "Play the day"}
              </button>
              <Radios
                label="Which day"
                value={tomorrow ? "b" : "a"}
                options={[
                  { key: "a", label: "Today" },
                  { key: "b", label: "Tomorrow, corrected" },
                ]}
                onChange={(k) => {
                  take();
                  setTomorrow(k === "b");
                }}
              />
            </div>
            <Tally day={day} r={result} t={t} work={work} />
          </div>

          {/* The keyboard finds every piece of work in its place: papers still to come would take the focus unseen. */}
          <div className={s.plane} onFocusCapture={(e) => running && e.target.matches(":focus-visible") && stop()}>
            <div className={s.band}>
              <div className={s.zone}>
                <h3>Always a person</h3>
                <p>No setting changes these</p>
              </div>
              <div className={s.bandRow}>{work.filter(always).map(scrap)}</div>
            </div>

            <div
              ref={field}
              className={s.field}
              style={{ "--gx": x, "--gy": y } as CSSProperties}
              data-glide={tour >= 0 ? "" : undefined}
              data-corrected={tomorrow ? "" : undefined}
            >
              <div className={s.pane} data-pane={glass ? "" : undefined} aria-hidden="true">
                <span className={s.paneWord}>
                  It acts alone <i>{low(result.alone)} of {low(work.filter((w) => !w.rule && !always(w)).length)}</i>
                </span>
              </div>
              {/* The costliest first: where two meet, the lower one lies on top, under the other's title. */}
              {work
                .filter((w) => !w.rule && !always(w))
                .sort((a, b) => b.stake - a.stake)
                .map(scrap)}
              <span className={s.sheen} aria-hidden="true" />
              <span className={s.corner} aria-hidden="true" onPointerDown={drag}>
                <svg width="16" height="16" viewBox="0 0 16 16">
                  <path d="M4 9V4h5M12 7v5H7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <input
                type="range"
                data-drawn=""
                className={s.stakeRange}
                min={0}
                max={100}
                value={limits.stake}
                aria-orientation="vertical"
                aria-label="The most a mistake may cost before it has to ask"
                aria-valuetext={costWord(limits.stake)}
                onChange={(e) => change({ stake: +e.target.value })}
              />
              <span className={s.axisUp} aria-hidden="true">
                <b>If it is wrong</b>
                <i>lasting harm</i>
                <i>real money</i>
                <i>a nuisance</i>
              </span>
            </div>

            <div className={s.across}>
              <input
                type="range"
                data-drawn=""
                className={s.sureRange}
                min={50}
                max={100}
                value={limits.sure}
                aria-label="How sure it must be to act alone"
                aria-valuetext={`${limits.sure} in 100 sure`}
                onChange={(e) => change({ sure: +e.target.value })}
              />
              <span className={s.axisAcross} aria-hidden="true">
                <i>a guess</i>
                <b>
                  Acts alone from {limits.sure} in 100 sure, up to {costWord(limits.stake)}
                </b>
                <i>certain</i>
              </span>
            </div>

            <div className={s.controls}>
              <Radios
                label="Limits"
                value={on ?? null}
                options={PRESETS.map((p) => ({ key: p.key, label: p.label }))}
                onChange={(k) => {
                  change(preset(day, k as PresetKey));
                }}
              />
              <fieldset className={s.systems}>
                <legend>It may use</legend>
                {day.systems.map((sys) => {
                  const ok = !limits.off.includes(sys.id);
                  return (
                    <button
                      key={sys.id}
                      type="button"
                      role="switch"
                      aria-checked={ok}
                      className={s.system}
                      onClick={() => change({ off: ok ? [...limits.off, sys.id] : limits.off.filter((o) => o !== sys.id) })}
                    >
                      <span className={s.dot} aria-hidden="true" />
                      {sys.name}
                    </button>
                  );
                })}
              </fieldset>
              <button type="button" role="switch" aria-checked={limits.down} className={s.system} data-warn="" onClick={() => change({ down: !limits.down })}>
                <span className={s.dot} aria-hidden="true" />
                {day.systems.find((q) => q.id === day.outage.system)!.name} down, {hour(day.outage.from)} to {hour(day.outage.to)}
              </button>
            </div>

            <div className={s.rules}>
              <div className={s.zone}>
                <h3>Settled by a rule</h3>
                <p>No model involved</p>
              </div>
              <div className={s.ruleCol}>{work.filter((w) => w.rule).map(scrap)}</div>
            </div>
          </div>

          <Desk day={day} r={result} t={t} work={work} />
        </div>

        {day.work.map((raw, i) => {
          const w = work[i];
          const r = at.get(w.id)!;
          return (
            <Case
              key={w.id}
              w={w}
              was={raw}
              tomorrow={tomorrow}
              learned={taught.includes(w.id)}
              r={r}
              day={day}
              limits={limits}
              open={open === w.id}
              onClose={shut}
              onStep={(d) => step(w.id, d)}
              onLimit={(p) => change(p)}
            />
          );
        })}
      </div>
    </Gradient>
  );
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const hour = (m: number) => `${((m / 60 + 11) % 12) + 1}`;

/* ---- A piece of work on the plane --------------------------------------- */

type Mark = { text: string; tone: "ok" | "ask" | "bad" | "gone" | "wait" };
function markOf(w: Work, r: Result, t: number): Mark {
  if (w.first && t >= w.at) return { text: w.first.mark, tone: "ask" };
  if (r.lost != null && t >= r.lost) return { text: `Gave up ${short(r.lost)}`, tone: "gone" };
  if (r.done != null && t >= r.done) {
    if (r.state === "mistake") return { text: r.by === "person" ? "Waved through" : "Mistake", tone: "bad" };
    return { text: `${r.by === "person" ? "Answered" : "Done"} ${short(r.done)}`, tone: r.by === "person" ? "ask" : "ok" };
  }
  if (r.state === "waiting" && t >= CLOSE) return { text: "Still waiting", tone: "gone" };
  return { text: r.held ? "Held" : "Waiting", tone: "wait" };
}
// Marked for a person from the start, or taught by a correction to be: below fifty sure, no setting lets it through.
const always = (w: Work) => !!w.never || (!w.rule && w.sure < 50);
const short = (m: number) => clock(m).replace(/ (AM|PM)/, "");

function Scrap({ w, r, t, learned, onOpen }: { w: Work; r: Result; t: number; learned: boolean; onOpen: (el: HTMLElement) => void }) {
  const here = t >= w.at;
  const m = markOf(w, r, t);
  const style = { "--x": clamp((w.sure - 50) / 50), "--y": 1 - w.stake / 100, "--tilt": `${((w.at * 7) % 5) * 0.5 - 1}deg` } as CSSProperties;
  return (
    <button
      type="button"
      className={s.scrap}
      style={style}
      data-kind={w.kind}
      data-here={here ? "" : undefined}
      data-tone={m.tone}
      data-by={r.by}
      data-scrap={w.id}
      onClick={(e) => onOpen(e.currentTarget)}
    >
      <span className={s.scrapTop}>
        <Glyph kind={w.kind} />
        <span className={s.scrapKind}>{KIND[w.kind]}</span>
        <time>{short(w.at)}</time>
      </span>
      <span className={s.scrapTitle} data-title="">{w.title}</span>
      <span className={s.state}>
        <i aria-hidden="true" />
        {m.text}
        {learned ? <em>Learned</em> : null}
      </span>
      {learned ? null : <Motif kind={w.kind} />}
    </button>
  );
}

/* ---- The day in words ----------------------------------------------------- */

function Tally({ day, r, t, work }: { day: WorkDay; r: DayResult; t: number; work: Work[] }) {
  const upto = (f: (e: Result) => boolean) => r.each.filter((e, i) => work[i].at <= t && f(e)).length;
  const all = upto(() => true);
  const rule = upto((e) => e.by === "rule");
  const alone = upto((e) => e.by === "alone");
  const asked = upto((e) => e.by === "person");
  const bad = upto((e) => e.state === "mistake" && e.done! <= t);
  const lost = upto((e) => e.lost != null && e.lost <= t) + (t >= CLOSE ? r.waiting : 0);
  return (
    <p className={s.tally}>
      <span>
        {all === 0 ? "Nothing has come in yet." : `${num[all]} ${all === 1 ? "thing" : "things"} came in. A rule settled ${low(rule)}. It handled ${low(alone)} alone and asked the ${day.person} about ${low(asked)}.`}
      </span>{" "}
      <span className={s.toll}>
        <b data-bad={bad ? "" : undefined}>
          {num[bad]} {bad === 1 ? "mistake" : "mistakes"} got out.
        </b>{" "}
        <b data-gone={lost ? "" : undefined}>
          {lost ? num[lost] : "Nobody"} {lost === 1 ? "waited" : lost ? "waited" : "waited"} too long.
        </b>
      </span>
    </p>
  );
}

/* ---- The reviewer's day ---------------------------------------------------- */

function Desk({ day, r, t, work }: { day: WorkDay; r: DayResult; t: number; work: Work[] }) {
  const span = CLOSE - OPEN;
  const pos = (m: number) => ((m - OPEN) / span) * 100;
  return (
    <div className={s.desk}>
      <p className={s.deskHead}>
        <b>The {day.person}’s day</b> <span>{r.minutes} minutes of answers, between everything else</span>
      </p>
      <div className={s.track} aria-hidden="true">
        <span className={s.lunch} style={{ left: `${pos(NOON)}%`, width: `${pos(ONE) - pos(NOON)}%` }} />
        {[8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map((h) => (
          <i key={h} style={{ left: `${pos(h * 60)}%` }}>
            {((h + 11) % 12) + 1}
          </i>
        ))}
        {r.each.map((e, i) =>
          e.desk ? (
            <span key={e.id} className={s.block} data-on={t >= e.desk[0] ? "" : undefined} style={{ left: `${pos(e.desk[0])}%`, width: `${pos(e.desk[1]) - pos(e.desk[0])}%` }} title={work[i].title} />
          ) : null,
        )}
        {r.each.map((e) => (e.lost != null ? <span key={e.id} className={s.lostAt} data-on={t >= e.lost ? "" : undefined} style={{ left: `${pos(e.lost)}%` }} /> : null))}
        <span className={s.now} style={{ transform: `translateX(${clamp((t - OPEN) / span) * 100}%)` }}>
          <span />
        </span>
      </div>
    </div>
  );
}

/* ---- One piece of work, read closely ---------------------------------------- */

const WHY: Record<Result["why"], string> = {
  rule: "A written rule settled it. No model was asked.",
  alone: "Under the glass: sure enough, and little enough at stake. It acted.",
  never: "It never acts on this, wherever the glass is.",
  off: "It needs a system you have put off limits, so it asked.",
  unsure: "Not sure enough to act, so it asked.",
  stake: "Too much at stake to act alone, so it asked.",
  down: "The system it needed was down and this could not wait, so a person did it by hand.",
};

function outcome(w: Work, r: Result, day: WorkDay): { head: string; text: string; tone: Mark["tone"] } {
  if (r.state === "lost") return { head: `Gave up at ${clock(r.lost!)}`, text: w.gone ?? "", tone: "gone" };
  if (r.state === "waiting") return { head: "Still waiting at closing time", text: `The ${day.person} did not reach it today.`, tone: "gone" };
  if (r.state === "mistake")
    return r.by === "person"
      ? { head: `Waved through at ${clock(r.done!)}`, text: `Too much was waiting to read it properly. ${w.harm}`, tone: "bad" }
      : { head: `Done at ${clock(r.done!)}, and wrong`, text: w.harm!, tone: "bad" };
  if (r.by === "person" && w.first) return { head: w.first.head, text: w.person, tone: "ask" };
  if (r.by === "person") return { head: `Answered at ${clock(r.done!)}`, text: `${w.person}${r.slow ? " The system was down, so it took twice as long by hand." : ""}`, tone: "ask" };
  return { head: `Done at ${clock(r.done!)}`, text: `${r.held ? "Held until the system came back. " : ""}${w.would}`, tone: "ok" };
}

function Case({
  w,
  was,
  tomorrow,
  learned,
  r,
  day,
  limits,
  open,
  onClose,
  onStep,
  onLimit,
}: {
  w: Work;
  was: Work;
  tomorrow: boolean;
  learned: boolean;
  r: Result;
  day: WorkDay;
  limits: Limits;
  open: boolean;
  onClose: () => void;
  onStep: (d: number) => void;
  onLimit: (p: Partial<Limits>) => void;
}) {
  const o = outcome(w, r, day);
  const model = !w.rule && !always(w);
  const alone = r.by === "alone";
  return (
    <article className={s.case} data-case={w.id} hidden={!open} aria-label={`${w.title}, read closely`}>
      <div className={s.caseBar}>
        <button type="button" className={s.quiet} data-close="" onClick={onClose}>
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14">
            <path d="M8.5 3 4.5 7l4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back to the day
        </button>
        <span className={s.pager}>
          <button type="button" className={s.quiet} onClick={() => onStep(-1)}>
            Earlier
          </button>
          <button type="button" className={s.quiet} onClick={() => onStep(1)}>
            Later
          </button>
        </span>
      </div>

      <div className={s.caseGrid}>
        <Sheet w={w} date={tomorrow ? "The next day" : day.date} time={clock(w.at)} />

        <div className={s.reading}>
          <p className={s.k}>It read this as</p>
          <p className={s.reads}>{w.reads}</p>
          <ol className={s.notes}>
            {w.notes.map((n, i) => (
              <li key={n}>
                <span aria-hidden="true">{i + 1}</span>
                {n}
              </li>
            ))}
          </ol>
          {model ? (
            <div className={s.sure}>
              <p>
                <b>{w.sure} in 100 sure.</b> It acts alone from {limits.sure}.{was.sure !== w.sure ? ` Yesterday it was ${was.sure}.` : ""}
              </p>
              <span className={s.gauge} aria-hidden="true">
                <i style={{ left: `${clamp((w.sure - 50) / 50) * 100}%` }} />
                <em style={{ left: `${((limits.sure - 50) / 50) * 100}%` }} />
              </span>
            </div>
          ) : (
            <p className={s.fixed}>{w.rule ? `The rule: ${w.rule}` : (w.never ?? `Yesterday it was ${was.sure} in 100 sure. Since the correction, this kind of work always goes to the ${day.person}.`)}</p>
          )}
        </div>

        <div className={s.verdict} data-tone={o.tone}>
          <p className={s.k}>What happened</p>
          <p className={s.head}>{o.head}</p>
          <p className={s.why}>{WHY[r.why]}</p>
          <p>{o.text}</p>
          {w.lesson ? (
            <div className={s.lesson}>
              <p className={s.k}>{learned ? "What it learned yesterday" : "What it learns"}</p>
              <p>{learned ? w.lesson : r.by === "person" && r.state === "done" ? w.lesson : r.state === "mistake" ? `Once found: ${w.lesson.charAt(0).toLowerCase()}${w.lesson.slice(1)}` : "Nothing today. It learns from corrections, and nobody made one."}</p>
            </div>
          ) : null}
          {model ? (
            <button
              type="button"
              className={s.move}
              onClick={() => onLimit(alone ? { sure: Math.min(100, w.sure + 1) } : { sure: Math.min(limits.sure, Math.max(50, w.sure)), stake: Math.max(limits.stake, w.stake), off: limits.off.filter((q) => !w.needs.includes(q)) })}
            >
              {alone ? "Ask a person instead" : "Let it handle this one"}
            </button>
          ) : null}
        </div>

        <dl className={s.facts}>
          <div>
            <dt>It would</dt>
            <dd>{w.would}</dd>
          </div>
          <div>
            <dt>If that is wrong</dt>
            <dd>{w.risk}</dd>
          </div>
          <div>
            <dt>It needs</dt>
            <dd>
              {w.needs.length
                ? w.needs.map((n) => {
                    const off = limits.off.includes(n);
                    const down = limits.down && day.outage.system === n && w.at >= day.outage.from && w.at < day.outage.to;
                    return (
                      <span key={n} className={s.tool} data-off={off || down ? "" : undefined}>
                        {day.systems.find((q) => q.id === n)!.name}
                        {off ? ", off limits" : down ? ", down" : ""}
                      </span>
                    );
                  })
                : "Nothing. It only passes the message on."}
            </dd>
          </div>
        </dl>
      </div>
    </article>
  );
}

/* ---- A radio group ------------------------------------------------------------ */

function Radios({ label, options, value, onChange }: { label: string; options: { key: string; label: string }[]; value: string | null; onChange: (k: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const i = options.findIndex((o) => o.key === value);
  return (
    <div
      ref={ref}
      role="radiogroup"
      aria-label={label}
      className={s.radios}
      onKeyDown={(e) => {
        const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        const n = (Math.max(0, i) + d + options.length) % options.length;
        onChange(options[n].key);
        ref.current?.querySelectorAll<HTMLElement>("[role=radio]")[n]?.focus();
      }}
    >
      {options.map((o, k) => (
        <button key={o.key} type="button" role="radio" aria-checked={o.key === value} tabIndex={k === Math.max(0, i) ? 0 : -1} onClick={() => onChange(o.key)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
