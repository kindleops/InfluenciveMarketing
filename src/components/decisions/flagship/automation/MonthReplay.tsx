"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import c from "@/components/optic/controls.module.css";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import env from "../../material/environments.module.css";
import { Note } from "./Note";
import { draft, replay, today } from "./replay";
import { clock, DAY, good, type Kind, type Month, type Outcome, type Person, type Row } from "./types";
import s from "./twice.module.css";

type Side = "today" | "draft";
const nth = (d: number) => `${d}${d > 10 && d < 14 ? "th" : (["th", "st", "nd", "rd"][d % 10] ?? "th")}`;
const ORDER: readonly Kind[] = ["lost", "merged", "refused", "wrong", "twice", "passed"];
const tally = (o: readonly Outcome[]) => o.filter(good).length;

/** Both halves of the month, and the rules above each. */
export function Replay({ id, month, head }: { id: string; month: Month; head: ReactNode }) {
  const was = useMemo(() => replay(month, today(month)), [month]);
  const [choice, setChoice] = useState<readonly number[]>(() => draft(month));
  // The right half as it is being played: rows above `n` are the new month, below it the last one.
  const [run, setRun] = useState<{ prev: Outcome[]; next: Outcome[]; n: number; held?: boolean }>(() => {
    const next = replay(month, draft(month));
    return { prev: next, next, n: next.length };
  });
  const [mark, setMark] = useState<{ side: Side; kind: Kind } | null>(null);
  const list = useRef<HTMLOListElement>(null);
  const light = useRef<HTMLDivElement>(null);
  // At first only the lines that end on the other side of the mark: what the draft is worth, in one screen.
  const [all, setAll] = useState(false);
  const [words, setWords] = useState(false);
  const raf = useRef(0);
  const touched = useRef(false);

  const now = useMemo(() => run.next.map((o, i) => (i < run.n ? o : run.prev[i]!)), [run]);
  const nowRef = useRef(now);
  useEffect(() => {
    nowRef.current = now;
  }, [now]);

  /** Plays the month from the first to the last under `next`, starting from what is on screen. */
  const play = useCallback((next: Outcome[], from: Outcome[], ms: number) => {
    cancelAnimationFrame(raf.current);
    const el = list.current;
    const beam = light.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (beam) beam.style.opacity = "0";
      setRun({ prev: next, next, n: next.length });
      return;
    }
    setRun({ prev: from, next, n: 0 });
    let H = 0;
    let mids: number[] = [];
    let start = 0;
    let shown = 0;
    const step = (t: number) => {
      if (!start) {
        start = t;
        // Measured here, once the lines this month needs are on the page. A line put away goes with the one before it.
        H = el.offsetHeight;
        let y = 0;
        mids = [...el.querySelectorAll<HTMLElement>("[data-row]")].map((r) => (y = Math.max(y, r.offsetHeight ? r.offsetTop + 20 : 0)));
      }
      const p = Math.min(1, (t - start) / ms);
      const y = (p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2) * H;
      const n = p === 1 ? next.length : mids.filter((m) => m < y).length;
      if (beam) {
        beam.style.transform = `translate3d(0, ${y - 120}px, 0)`;
        beam.style.opacity = p === 1 ? "0" : "1";
      }
      if (n !== shown) {
        shown = n;
        setRun((r) => ({ ...r, n }));
      }
      if (p < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, []);

  const set = (next: readonly number[]) => {
    touched.current = true;
    setMark(null);
    setChoice(next);
    play(replay(month, next), nowRef.current, 1100);
  };

  // The first time the month comes on screen it is played once, from today's rules to the draft.
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    el.dataset.live = "";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || el.getBoundingClientRect().top < window.innerHeight) return;
    let ready = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (touched.current) return io.disconnect();
        if (!e!.isIntersecting && !ready) {
          ready = true;
          setRun((r) => ({ prev: was, next: r.next, n: 0, held: true }));
        } else if (e!.isIntersecting && ready) {
          io.disconnect();
          play(replay(month, draft(month)), was, 2200);
        }
      },
      { rootMargin: "0px 0px -20% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [month, play, was]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const people = useMemo(() => Object.fromEntries(month.people.map((p) => [p.key, p])), [month]);
  const settled = run.n === run.next.length;
  const changed = choice.some((c, i) => c !== month.rules[i]!.today);
  const right = run.next.filter((o, i) => good(o) && !good(was[i]!)).length;
  const wrong = run.next.filter((o, i) => !good(o) && good(was[i]!)).length;
  const crossed = right + wrong;
  const seen = month.rows.map((_, i) => all || good(run.next[i]!) !== good(was[i]!) || (!!mark && (mark.side === "today" ? was : run.next)[i]!.kind === mark.kind));
  const says = !changed
    ? "The draft is today’s rules. Change one."
    : !crossed
      ? "Nothing comes right, and nothing goes wrong."
      : `${right || "None"} ${right === 1 ? "comes" : "come"} right, ${wrong || "none"} ${wrong === 1 ? "goes" : "go"} wrong.`;

  return (
    <>
      <Room id={id} aria-labelledby="twice-title" tight className={`${env.nightfall} ${s.root}`}>
        <div className={o.wrap}>
          {head}
          <div className={s.field}>
            {/* The rules and the count stay in view: a column beside the month, or a panel under it on a narrow screen. */}
            <div className={s.panel} data-panel="">
              <h3 id="t-rules" className={o.title}>The rules</h3>
              <div className={s.rules}>
                {month.rules.map((r, i) => (
                  <div key={r.key} className={s.rule} data-changed={choice[i] !== r.today || undefined}>
                    <p id={`q-${r.key}`}>{r.name}</p>
                    <p className={s.was}>Today: {r.options[r.today]}</p>
                    <div className={`${c.segments} ${s.opts}`} role="radiogroup" aria-labelledby={`t-draft q-${r.key}`}>
                      {r.options.map((x, j) => (
                        <label key={x}>
                          <input type="radio" name={`${month.id}-${r.key}`} value={`${r.key}-${j}`} checked={choice[i] === j} onChange={() => set(choice.map((c, k) => (k === i ? j : c)))} />
                          <span>{x}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className={s.count} data-held={run.held || undefined}>
                <p>
                  <b>{tally(was)}</b>
                  <span>today</span>
                </p>
                <p aria-live="polite" aria-atomic="true" aria-busy={!settled}>
                  <b data-tally="">{tally(now)}</b>
                  <span>in the draft</span>
                </p>
                <p>
                  of {month.rows.length} {month.noun[1]} {month.goodWords}
                </p>
              </div>
            </div>

            <div className={s.body}>
              <div className={s.titles}>
                <h3 id="t-today" className={o.title}>Today</h3>
                <p>
                  {month.business}
                  <span>{month.line}</span>
                </p>
                <h3 id="t-draft" className={o.title}>The draft</h3>
              </div>
              <p className={s.says}>
                <span data-says="">{says}</span>{" "}
                <button type="button" data-js="" aria-pressed={all} onClick={() => setAll(!all)}>
                  {all && crossed ? `Show only ${crossed}` : `Show all ${month.rows.length}`}
                </button>
              </p>
              <Axis month={month} />
              <div className={s.month}>
                <div className={s.lines} aria-hidden="true">
                  {(["l", "r"] as const).map((side) => (
                    <div key={side} className={s.half} data-side={side}>
                      <i className={s.track}>
                        {month.ticks.map((t) => (
                          <b key={t.label} style={{ "--at": t.at } as CSSProperties} />
                        ))}
                      </i>
                    </div>
                  ))}
                </div>
                <div className={s.light} ref={light} aria-hidden="true" />
                <ol className={s.rows} ref={list} role="list" aria-label={`Last month’s ${month.noun[1]}, in the order they came`}>
                  {month.rows.map((r, i) => {
                    const last = i ? month.rows[seen.lastIndexOf(true, i - 1)] : undefined;
                    const day = Math.floor(r.t / DAY);
                    return (
                      <RowLine
                        key={r.id}
                        row={r}
                        day={day + 1}
                        put={!seen[i]}
                        week={all && !!last && Math.floor(last.t / DAY / 7) !== Math.floor(day / 7)}
                        event={seen[i] && last && last.t < month.event.t && r.t >= month.event.t ? month.event.text : undefined}
                        left={was[i]!}
                        right={now[i]!}
                        dimL={!!mark && (mark.side !== "today" || was[i]!.kind !== mark.kind)}
                        dimR={!!mark && (mark.side !== "draft" || now[i]!.kind !== mark.kind)}
                        tags={month.tags}
                        people={people}
                      />
                    );
                  })}
                </ol>
              </div>
              <p className={s.acts} data-js="">
                <button type="button" onClick={() => { touched.current = true; play(run.next, was, 2200); }}>
                  Play the month again
                </button>
                <button type="button" disabled={!changed} onClick={() => set(today(month))}>
                  Start from today’s rules
                </button>
                <button type="button" className={s.more} aria-expanded={words} onClick={() => setWords(!words)}>
                  What went wrong, in words
                </button>
              </p>
              <div className={s.what} data-shut={words ? undefined : ""}>
                <Trouble month={month} side="today" out={was} mark={mark} onMark={setMark} />
                <Trouble month={month} side="draft" out={run.next} mark={mark} onMark={setMark} />
              </div>
            </div>
          </div>
        </div>
      </Room>
      <Note month={month} choice={choice} was={was} now={run.next} />
    </>
  );
}

function Axis({ month }: { month: Month }) {
  return (
    <div className={s.axis}>
      <div className={s.key}>
        <p>{month.scale}, and who took it</p>
        <ul role="list">
          {month.people.map((p) => (
            <li key={p.key}>
              <b aria-hidden="true">{p.mark}</b> {p.name}
            </li>
          ))}
        </ul>
      </div>
      {(["l", "r"] as const).map((side) => (
        <div key={side} className={s.half} data-side={side} aria-hidden="true">
          <i className={s.track}>
            {month.ticks.map((t) => (
              <b key={t.label} style={{ "--at": t.at } as CSSProperties}>
                <span>{t.label}</span>
              </b>
            ))}
          </i>
        </div>
      ))}
    </div>
  );
}

type LineProps = {
  row: Row;
  day: number;
  /** Put away: it ends the same way on both sides, and only what changed is shown. */
  put: boolean;
  week: boolean;
  event?: string;
  left: Outcome;
  right: Outcome;
  dimL: boolean;
  dimR: boolean;
  tags: Month["tags"];
  people: Record<string, Person>;
};

const RowLine = memo(function RowLine({ row, day, put, week, event, left, right, dimL, dimR, tags, people }: LineProps) {
  return (
    <li data-row={row.id} data-put={put || undefined} data-week={week || undefined} data-event={event ? "" : undefined}>
      {event && <p className={s.event}>{event}</p>}
      <details name="month-row" onToggle={(e) => e.currentTarget.open && e.currentTarget.scrollIntoView({ block: "nearest", behavior: "instant" })}>
        <summary>
          <span className={s.mid}>
            <span className={s.who}>{row.who}</span> <span className={s.day}>{nth(day)}</span> <span className={s.ask}>{row.ask}</span>
          </span>
          <Rib side="l" o={left} tag={tags[left.kind]} who={left.to ? people[left.to] : undefined} dim={dimL} />
          <Rib side="r" o={right} tag={tags[right.kind]} who={right.to ? people[right.to] : undefined} dim={dimR} />
        </summary>
        <div className={s.open}>
          <div className={s.raw}>
            <p className={s.full}>
              {row.who}: {row.ask}
            </p>
            <p>As it arrived, {clock(row.t)}</p>
            <dl>
              {row.raw.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v || <i>empty</i>}</dd>
                </div>
              ))}
            </dl>
          </div>
          <Log side="l" title="Today" o={left} />
          <Log side="r" title="Under the draft" o={right} />
        </div>
      </details>
    </li>
  );
});

function Rib({ side, o, tag, who, dim }: { side: "l" | "r"; o: Outcome; tag?: string; who?: Person; dim: boolean }) {
  return (
    <span className={s.half} data-side={side} data-kind={o.kind} data-dim={dim || undefined} style={{ "--len": o.len } as CSSProperties}>
      <span className={s.track}>
        <span className={s.clip} aria-hidden="true">
          <span className={s.rib}>
            <span className={s.sky} />
          </span>
        </span>
        <span className={s.end}>
          <span className={s.hush}>{side === "l" ? "Today: " : "Draft: "}</span>
          <span className={s.mono} aria-hidden="true">
            {o.kind === "lost" || o.kind === "merged" ? "" : who?.mark}
          </span>
          <span className={s.hush}>{who?.name ?? "nobody"}, </span>
          <span className={s.label}>
            <span className={s.wait}>{o.wait}</span>
            {tag && <em>{tag}</em>}
          </span>
        </span>
      </span>
    </span>
  );
}

function Log({ side, title, o }: { side: "l" | "r"; title: string; o: Outcome }) {
  return (
    <div className={s.log} data-side={side}>
      <p>{title}</p>
      <ol role="list">
        {o.log.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ol>
    </div>
  );
}

function Trouble({ month, side, out, mark, onMark }: { month: Month; side: Side; out: readonly Outcome[]; mark: { side: Side; kind: Kind } | null; onMark: (m: { side: Side; kind: Kind } | null) => void }) {
  const found = ORDER.map((kind) => ({ kind, n: out.filter((o) => o.kind === kind).length })).filter((x) => x.n && month.trouble[x.kind]);
  return (
    <div className={s.trouble} data-side={side}>
      <h3 className={o.title}>{side === "today" ? "What went wrong last month" : "What would still go wrong"}</h3>
      {found.length ? (
        <ul role="list">
          {found.map(({ kind, n }) => {
            const on = mark?.side === side && mark.kind === kind;
            return (
              <li key={kind}>
                <button type="button" aria-pressed={on} onClick={() => onMark(on ? null : { side, kind })}>
                  <b>{n}</b> {month.trouble[kind]![n === 1 ? 0 : 1]}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p>Nothing in this month. Next month will bring something nobody thought of, which is why a person watches it.</p>
      )}
    </div>
  );
}
