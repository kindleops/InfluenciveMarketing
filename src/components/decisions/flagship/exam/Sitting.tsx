"use client";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import { ASKED, FORCE, TRIES, released, same, sitting, type Brief, type How } from "./model";
import type { Exam, Line, LineId } from "./types";
import s from "./exam.module.css";

/*
 * The brief, the row and the paper. A change to the brief is judged at once
 * against the released version: the row moves, the verdict says what it cost,
 * and the first request that got worse opens itself underneath. The row is
 * one native slider, so a finger, a mouse and the arrow keys all walk it.
 */

const HOW: Record<How, string> = {
  alone: "Finished alone",
  signed: "Prepared, then signed by a person",
  handed: "Handed to a person",
  blocked: "Blocked by a permission",
  wrong: "Got it wrong",
};
const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
const word = (n: number) => WORDS[n] ?? String(n);
const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

export function Sitting({ exam: x }: { exam: Exam }) {
  const id = useId();
  const [before, setBefore] = useState<Brief>(() => released(x));
  const [version, setVersion] = useState(x.version);
  const [draft, setDraft] = useState<Brief>(() => {
    const b = released(x);
    return { ...b, on: { ...b.on, [x.open]: true } };
  });
  const r = useMemo(() => sitting(x, draft, before), [x, draft, before]);
  const was = useMemo(() => sitting(x, before, before), [x, before]);
  const [at, setAt] = useState(() => r.worse[0] ?? 0);
  const [out, setOut] = useState(false);
  /** On a phone the verdict and the row dock at the foot of the screen from the first change on. */
  const [touched, setTouched] = useState(false);
  const changed = !same(draft, before);

  const change = (next: Brief) => {
    const n = sitting(x, next, before);
    setDraft(next);
    setOut(false);
    const go = n.worse.find((i) => !r.worse.includes(i)) ?? n.worse[0] ?? n.better[0];
    if (go != null) setAt(go);
    setTouched(true);
  };
  const flip = (k: LineId) => change({ ...draft, on: { ...draft.on, [k]: !draft.on[k] } });
  const step = (d: number) => change({ ...draft, limit: Math.min(x.limit.to, Math.max(x.limit.from, draft.limit + d * x.limit.step)) });
  /** The line just pressed stays in sight above the dock. */
  const follow = (el: HTMLElement) => {
    if (!matchMedia("(max-width: 700px)").matches) return;
    requestAnimationFrame(() => requestAnimationFrame(() => el.closest("li")?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })));
  };
  const release = () => {
    setBefore(draft);
    setVersion((v) => v + 1);
    setOut(true);
  };

  /* Arrives as the released version, then takes the draft in, once, on screen. */
  const row = useRef<HTMLDivElement>(null);
  const [wait, setWait] = useState(false);
  useEffect(() => {
    const el = row.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches || el.getBoundingClientRect().top < innerHeight) return;
    const raf = requestAnimationFrame(() => setWait(true));
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        // Seen before the frame that would have made it wait: that frame must not come.
        cancelAnimationFrame(raf);
        io.disconnect();
        setWait(false);
      },
      { threshold: 0.7 },
    );
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  const say = (n: number) => `${x.limit.before}${n}${x.limit.unit}`;
  const c = x.cases[at];
  const a = r.answers[at];
  const old = was.answers[at];
  const group = x.groups.find((g) => g.key === c.group)!;
  const guilty = a.line && x.lines.find((l) => l.id === a.line);
  const go = (d: number) => setAt((i) => (i + d + x.cases.length) % x.cases.length);

  const verdict = out
    ? { word: `Version ${version} is out.`, line: r.passed === x.cases.length ? "All fifty pass." : `${word(x.cases.length - r.passed)} ${x.cases.length - r.passed === 1 ? "request still fails" : "requests still fail"}, as before.` }
    : !changed
      ? { word: `Version ${version}, as released.`, line: `${r.passed} of ${x.cases.length} pass. Change a line.` }
      : r.held
        ? {
            word: "Held.",
            line: `${r.better.length ? `${word(r.better.length)} got better, ${lower(word(r.worse.length))} got worse.` : `${word(r.worse.length)} got worse.`}${r.passed === was.passed ? " The same score, and still held." : ""}`,
          }
        : {
            word: "Passed.",
            line: r.better.length ? `${word(r.better.length)} got better, none got worse.` : r.people !== was.people ? `Nothing got worse. A person is asked about ${r.people}, up from ${was.people}.`.replace("up from", r.people < was.people ? "down from" : "up from") : "Nothing got worse.",
          };

  const line = (l: Line) => {
    const on = draft.on[l.id];
    const force = FORCE.includes(l.id);
    return (
      <li key={l.id} className={s.line} data-on={on ? "" : undefined} data-changed={on !== before.on[l.id] || (l.id === "alone" && draft.limit !== before.limit) ? "" : undefined}>
        <button type="button" className={s.strike} aria-pressed={on} onClick={(e) => {
            flip(l.id);
            follow(e.currentTarget);
          }}>
          <i aria-hidden="true" />
          <span>
            <span className={s.words}>{l.text}</span>
          </span>
        </button>
        {l.after && (
          <span className={s.limit}>
            <button type="button" aria-label={`${x.limit.name}: less`} disabled={!on || draft.limit <= x.limit.from} onClick={(e) => {
              step(-1);
              follow(e.currentTarget);
            }}>
              <span aria-hidden="true">−</span>
            </button>
            <output aria-label={x.limit.name}>{say(draft.limit)}</output>
            <button type="button" aria-label={`${x.limit.name}: more`} disabled={!on || draft.limit >= x.limit.to} onClick={(e) => {
              step(1);
              follow(e.currentTarget);
            }}>
              <span aria-hidden="true">+</span>
            </button>
            <span className={s.words}>{l.after}</span>
          </span>
        )}
        {force ? l.tool && <code>{l.tool}</code> : <small>{l.by}</small>}
      </li>
    );
  };
  const link = (i: number) => (
    <button key={i} type="button" className={s.case} aria-current={i === at ? "true" : undefined} onClick={() => setAt(i)}>
      {x.cases[i].name}
    </button>
  );

  return (
    <div className={s.stage} data-held={r.held ? "" : undefined} data-touched={touched ? "" : undefined}>
      <div className={s.brief}>
        <div className={s.force}>
          <p className={s.who}>
            <b style={{ background: x.color }} aria-hidden="true">
              {x.mark}
            </b>
            {x.name} · {lower(x.job)}, version {out ? version : `${version}${changed ? ", draft" : ""}`}
          </p>
          <ol role="list">{x.lines.filter((l) => FORCE.includes(l.id)).map(line)}</ol>
        </div>
        <div className={s.asked}>
          <p className={s.who}>Asked for this week</p>
          <ol role="list">{x.lines.filter((l) => ASKED.includes(l.id)).map(line)}</ol>
          <div className={s.verdict}>
            <p role="status" data-testid="verdict">
              <b>{verdict.word}</b> {verdict.line}
            </p>
            <div className={s.acts}>
              {changed && !r.held && (
                <button type="button" className={s.go} onClick={release}>
                  Release version {version + 1}
                </button>
              )}
              {changed && (
                <button type="button" className={r.held ? s.go : s.quiet} onClick={() => change(before)}>
                  {r.held ? "Put it back" : "Undo"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div ref={row} className={s.row} data-testid="row" data-wait={wait ? "" : undefined} style={{ "--n": x.cases.length } as CSSProperties}>
        <ol className={s.kinds} role="list" style={{ gridTemplateColumns: x.groups.map((g) => `${x.cases.filter((k) => k.group === g.key).length}fr`).join(" ") }}>
          {x.groups.map((g) => {
            const own = x.cases.map((k, i) => (k.group === g.key ? i : -1)).filter((i) => i >= 0);
            return (
              <li key={g.key} data-short={own.length < 7 ? "" : undefined}>
                <span>{g.name}</span>
                <b>
                  {own.filter((i) => r.answers[i].pass).length}
                  <small> of {own.length}</small>
                </b>
              </li>
            );
          })}
        </ol>
        <div className={s.track}>
          <div className={s.bricks} aria-hidden="true">
            {x.cases.map((k, i) => {
              const now = wait ? was.answers[i] : r.answers[i];
              const then = was.answers[i].left;
              return (
                <span key={k.name} className={s.column} data-at={i === at ? "" : undefined} data-first={i > 0 && x.cases[i - 1].group !== k.group ? "" : undefined} data-worse={r.worse.includes(i) && !wait ? "" : undefined} style={{ "--i": i } as CSSProperties}>
                  {then !== now.left && <em style={{ "--d": TRIES - then } as CSSProperties} />}
                  <span style={{ "--d": TRIES - now.left } as CSSProperties}>
                    {Array.from({ length: TRIES }, (_, t) => (
                      <i key={t} data-miss={t >= now.left ? "" : undefined} />
                    ))}
                  </span>
                </span>
              );
            })}
          </div>
          <span className={s.water} aria-hidden="true" />
          <input
            type="range"
            data-drawn=""
            className={s.walk}
            min={0}
            max={x.cases.length - 1}
            value={at}
            onChange={(e) => setAt(Number(e.target.value))}
            aria-label="Open a request"
            aria-valuetext={`${group.name}: ${c.name}. Right on ${a.left} of ${TRIES} tries.`}
          />
        </div>
      </div>

      <div className={s.legend}>
        {r.worse.length + r.better.length > 0 ? (
          <div className={s.lists}>
            {r.worse.length > 0 && (
              <p>
                <span>Worse</span> {r.worse.slice(0, 4).map(link)}
                {r.worse.length > 4 && <span>and {r.worse.length - 4} more</span>}
              </p>
            )}
            {r.better.length > 0 && (
              <p>
                <span>Better</span> {r.better.map(link)}
              </p>
            )}
          </div>
        ) : (
          <p className={s.hint}>Walk along the row to open any request.</p>
        )}
        <p>
          A person is asked about <b>{r.people}</b> of {x.cases.length}
        </p>
      </div>

      <article className={s.paper} aria-labelledby={`${id}-case`} data-testid="case" data-pass={a.pass ? "" : undefined}>
        <header className={s.which}>
          <p>
            {group.name} · <span id={`${id}-case`}>{c.name}</span>
          </p>
          <div className={s.turn}>
            <button type="button" onClick={() => go(-1)} aria-label="Previous request">
              <span aria-hidden="true">←</span>
            </button>
            <span>
              {at + 1} of {x.cases.length}
            </span>
            <button type="button" onClick={() => go(1)} aria-label="Next request">
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </header>
        <blockquote>{c.ask}</blockquote>
        <div className={s.did}>
          <p className={s.k}>{HOW[a.how]}</p>
          {a.used.length > 0 && (
            <p className={s.tools}>
              {a.used.map((t) => (
                <code key={t}>{t}</code>
              ))}
            </p>
          )}
          <p className={s.says}>{a.says}</p>
        </div>
        <div className={s.wants}>
          <p className={s.k}>What the exam wants</p>
          <p>{c.wants}</p>
          <p className={s.tries}>
            <b>
              {a.left} of {TRIES}
            </b>{" "}
            tries right{old.left !== a.left ? `, was ${old.left}` : ""}
            {guilty && !a.pass && old.pass ? <span>{draft.on[guilty.id] ? "Because of" : "It needed"} “{guilty.after ? `${guilty.text} ${say(draft.limit)} ${guilty.after}` : guilty.text}”</span> : null}
          </p>
        </div>
      </article>
    </div>
  );
}
