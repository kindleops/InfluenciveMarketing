"use client";

import { useState, type CSSProperties } from "react";
import { Tokens } from "../Code";
import { Transport, useFilm } from "../film";
import o from "../optic.module.css";
import { ACTS, BATCHES, DOWN, FAILURES, LOCK, MINUTES, SECONDS, WAITING, type Beat, type Failure } from "./failures";
import s from "./failures.module.css";

/*
 * The back-end page's film: one function, three ways it breaks. The code
 * runs line by line on the left, on a slab that comes in from the edge of
 * the screen; what it did to a customer stands on the right. Then the lines
 * that hold it are written in, and the same thing happens again.
 *
 * Every act can be run before the fix or after it. The outcome is a picture,
 * not a panel: a card statement, a Saturday's orders, a table changing with
 * the store open. Above the line is what customers do; below it, the work
 * nobody sees.
 */
export function Failures({ title }: { title: string }) {
  const film = useFilm("demo", ACTS, { opening: "finished", between: 1500 });
  /* A run the visitor asked for reports its end; the film's own runs do not talk over the page. */
  const [asked, setAsked] = useState(false);
  const now = FAILURES[film.act].beats[film.beat];
  const run = (i: number, from: number, to: number) => {
    setAsked(true);
    film.run(i, from, to);
  };
  return (
    <div {...film.rootProps} className={s.film} aria-label="Three failures, before and after the fix: an example orders service">
      <div className={`${o.wrap} ${s.head}`}>
        <h2 id="failures-title" className={o.headline}>
          {title}
        </h2>
        <div className={s.bar}>
          <div {...film.listProps} className={s.tabs} aria-label="Failures">
            {FAILURES.map((f, i) => (
              <button key={f.key} {...film.tabProps(i)} className={s.tab}>
                {f.label}
              </button>
            ))}
          </div>
          <Transport film={film} className={s.play} />
        </div>
      </div>
      <div className={s.stage}>
        {FAILURES.map((f, i) => {
          const b = f.beats[film.beats[i]];
          const v = f.verdict(b);
          return (
            <div key={f.key} {...film.panelProps(i)} className={s.act}>
              <Source f={f} b={b} />
              <div className={s.outcome}>
                <p className={`${s.verdict} ${o.num}`} data-bad={v.bad ? "" : undefined} data-longest={longest(f)}>
                  <span>{v.text}</span>
                </p>
                <div className={s.picture}>{f.key === "retry" ? <Statement b={b} /> : f.key === "outage" ? <Saturday b={b} /> : <Table b={b} />}</div>
                <p className={s.say}>{b.say}</p>
                <div className={s.runs} role="group" aria-label={`Run ${f.label.toLowerCase()}`}>
                  <button type="button" aria-pressed={b.phase === "before"} onClick={() => run(i, 0, f.broke)}>
                    Before the fix
                  </button>
                  <button type="button" aria-pressed={b.phase === "after"} onClick={() => run(i, f.fixed, f.beats.length - 1)}>
                    After the fix
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <p className="sr-only" role="status">
        {asked && !film.playing ? `${FAILURES[film.act].verdict(now).text}. ${now.say}` : ""}
      </p>
    </div>
  );
}

/** The most words a film's title carries at any moment. */
const longest = (f: Failure) => f.beats.map((b) => f.verdict(b).text).reduce((a, b) => (b.length > a.length ? b : a));

/* ---- The code -------------------------------------------------------------- */
const most = (f: Failure) => Math.max(...(["before", "after"] as const).map((p) => f.slots.filter((x) => x[p] !== undefined).length));

function Source({ f, b }: { f: Failure; b: Beat }) {
  const rows = f.slots.flatMap((x, i) => (x[b.phase] === undefined ? [] : [i]));
  const at = b.at === undefined ? -1 : rows.indexOf(b.at);
  const who = b.who && (b.stuck && f.key === "outage" && b.phase === "before" ? `${b.who}, waiting` : b.who);
  return (
    <div className={s.source} style={{ "--rows": most(f), "--at": Math.max(0, at) } as CSSProperties}>
      <p className={s.file}>
        <span>{f.file}</span>
        <span className={s.whoSmall} aria-hidden="true">
          {who}
        </span>
      </p>
      <div className={s.lines}>
        <span className={s.run} data-on={at >= 0 ? "" : undefined} data-stuck={b.stuck ? "" : undefined} aria-hidden="true">
          <i>{who}</i>
        </span>
        <ol role="list">
          {f.slots.map((x, i) => {
            const text = x[b.phase];
            const added = b.phase === "after" && x.before !== x.after;
            return (
              <li key={i} data-off={text === undefined ? "" : undefined} data-new={added ? "" : undefined} data-at={b.at === i ? "" : undefined} style={{ "--i": i } as CSSProperties}>
                <code key={b.phase + (x.before === x.after)}>
                  <Tokens text={text ?? x.before ?? x.after ?? ""} lang={f.lang} />
                </code>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

/* ---- What it did ------------------------------------------------------------- */
/** The shopper's card, as their bank shows it. */
function Statement({ b }: { b: Beat }) {
  return (
    <div className={s.card}>
      <p className={s.cardHead}>
        <span>Card ending 4417</span>
        <span>Saturday</span>
      </p>
      <ul role="list">
        {[1, 2].map((n) => (
          <li key={n} data-on={b.out >= n ? "" : undefined} data-twice={n === 2 ? "" : undefined} aria-hidden={b.out < n}>
            <span>Nettlefield Market</span>
            <span className={o.num}>$86.40</span>
          </li>
        ))}
      </ul>
      <p className={s.cardFoot}>
        <span>Spent today</span>
        <span className={o.num}>${(86.4 * b.out).toFixed(2)}</span>
      </p>
    </div>
  );
}

const COL = 11;
const AXIS = 78;
const TALL = 202;
const W = MINUTES.length * COL;

/** Orders above the line, one dot each; below it, what is waiting behind them. */
function Saturday({ b }: { b: Beat }) {
  const lost = (m: number) => b.phase === "before" && m >= DOWN[0] && m < DOWN[1];
  return (
    <figure className={s.strip}>
      <svg viewBox={`0 -4 ${W} ${TALL}`} role="img" aria-label={b.phase === "before" ? "Orders each minute from 10:00 to 10:45. From 10:09 to 10:31, while the CRM is down, every checkout fails." : "Orders each minute from 10:00 to 10:45, unbroken. CRM updates wait below the line while it is down, then clear."}>
        <rect className={s.band} x={DOWN[0] * COL} width={(DOWN[1] - DOWN[0]) * COL} y="-4" height={TALL} data-on={b.out > DOWN[0] ? "" : undefined} />
        {MINUTES.map((n, m) => (
          <g key={m} style={{ "--m": m % 6 } as CSSProperties} data-on={m < b.out ? "" : undefined} className={s.col}>
            {Array.from({ length: n }, (_, k) => (
              <circle key={k} cx={m * COL + COL / 2} cy={AXIS - 14 - k * COL} r="3.6" data-lost={lost(m) ? "" : undefined} />
            ))}
          </g>
        ))}
        <line x1="0" x2={W} y1={AXIS} y2={AXIS} />
        {b.phase === "after" &&
          WAITING.map((w, m) => <rect key={m} className={s.wait} x={m * COL + 2} width={COL - 4} y={AXIS + 9} height={Math.max(0, w * 1.55)} rx="2" data-on={m < b.out ? "" : undefined} style={{ "--m": m % 6 } as CSSProperties} />)}
      </svg>
      <figcaption>
        <span>10:00</span>
        <span style={{ left: `${(DOWN[0] / MINUTES.length) * 100}%` }}>CRM down</span>
        <span style={{ left: `${(DOWN[1] / MINUTES.length) * 100}%` }}>10:31</span>
      </figcaption>
    </figure>
  );
}

/** Orders above the line while the table changes; below it, the batches being filled. */
function Table({ b }: { b: Beat }) {
  const shut = (c: number) => b.phase === "before" && c >= LOCK[0] && c < LOCK[1];
  const share = b.phase === "after" ? Math.max(0, Math.min(1, (b.out - 5) / 30)) : b.out > LOCK[0] ? Math.min(1, (b.out - LOCK[0]) / 23) : 0;
  const filled = Math.round(BATCHES * share);
  const across = 33;
  const cell = W / across;
  return (
    <figure className={s.strip}>
      <svg viewBox={`0 -4 ${W} ${TALL}`} role="img" aria-label={b.phase === "before" ? "Orders through a minute and a half. For 48 seconds, while the table is locked, none get through." : "Orders through a minute and a half, unbroken, while 1,284,000 rows are filled in 257 batches."}>
        <rect className={s.band} x={LOCK[0] * COL} width={(LOCK[1] - LOCK[0]) * COL} y="-4" height={AXIS + 4} data-on={b.phase === "before" && b.out > LOCK[0] ? "" : undefined} />
        {SECONDS.map((n, c) => (
          <g key={c} className={s.col} data-on={c < b.out ? "" : undefined} style={{ "--m": c % 6 } as CSSProperties}>
            {Array.from({ length: n }, (_, k) => (
              <circle key={k} cx={c * COL + COL / 2} cy={AXIS - 14 - k * COL} r="3.6" data-lost={shut(c) ? "" : undefined} />
            ))}
          </g>
        ))}
        <line x1="0" x2={W} y1={AXIS} y2={AXIS} />
        <g className={s.cells}>
          {Array.from({ length: BATCHES }, (_, i) => (
            <rect key={i} x={(i % across) * cell + 1} y={AXIS + 10 + Math.floor(i / across) * 13} width={cell - 3} height="9.5" rx="1.6" data-on={i < filled ? "" : undefined} />
          ))}
        </g>
      </svg>
      <figcaption>
        <span>10:02:00</span>
        {b.phase === "before" && <span style={{ left: `${(LOCK[0] / SECONDS.length) * 100}%` }}>Table locked</span>}
        <span className={o.num} style={{ right: 0 }}>
          {(filled * 5000 > 1_284_000 ? 1_284_000 : filled * 5000).toLocaleString("en-US")} rows filled
        </span>
      </figcaption>
    </figure>
  );
}
