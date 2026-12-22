"use client";

import { memo, useMemo, type CSSProperties } from "react";
import { FOLLOW, follow, ms, rowsOf, story, type Row } from "./copy";
import { heat } from "./paint";
import type { Order } from "./sim";
import s from "./backend.module.css";

/*
 * One order, magnified: the tenth of a second it took, across the whole
 * width of the tape. Each row is a step at its own time; choosing one shows
 * the code that ran. When it was tried more than once, each other try is a
 * single row and the wait between them is folded.
 */

const FOLD = 0.06;

/** Places times on the axis: real within a try, folded between tries. */
export function axisOf(o: Order) {
  const spans = o.tries.map((x) => ({ a: x.at, b: Math.max(x.end, x.at + 0.5) }));
  const total = spans.reduce((n, x) => n + (x.b - x.a), 0);
  const room = 1 - FOLD * (spans.length - 1);
  const at: { a: number; b: number; x: number; w: number }[] = [];
  let x = 0;
  for (const sp of spans) {
    const w = ((sp.b - sp.a) / total) * room;
    at.push({ ...sp, x, w });
    x += w + FOLD;
  }
  const pos = (t: number) => {
    const sp = at.find((p) => t <= p.b + 0.001) ?? at[at.length - 1];
    return Math.max(sp.x, sp.x + ((t - sp.a) / (sp.b - sp.a)) * sp.w);
  };
  return { spans: at, total, pos };
}

const pc = (n: number) => `${(n * 100).toFixed(2)}%`;

/* An order is one object that changes as it moves through the service: `rev` says when to draw it again. */
export const Magnifier = memo(function Magnifier({ order, now, step, onStep, uid }: { order: Order; now: number; rev: string; step: string; onStep: (k: string) => void; uid: string }) {
  const { rows, gaps } = rowsOf(order);
  const axis = axisOf(order);
  const every = axis.total > 420 ? 100 : axis.total > 170 ? 50 : axis.total > 90 ? 20 : 10;
  const main = Math.max(0, order.tries.findIndex((x) => x.result === "placed"));
  const span = axis.spans[main];
  const ticks: number[] = [];
  for (let t = 0; t <= span.b - span.a; t += every) ticks.push(t);
  // The step to read: the one asked for if this order has it, else the first that does it.
  const chosen = step === "after" ? null : (rows.find((r) => r.k === step) ?? rows.find((r) => r.k === "claim") ?? rows[0]);
  return (
    <div className={s.mag} style={{ "--n": rows.length } as CSSProperties}>
      <div className={s.axis} data-folded={gaps.length ? "" : undefined} aria-hidden="true">
        {ticks.map((t) => (
          <span key={t} style={{ left: pc(axis.pos(span.a + t)) }}>
            {t === 0 ? "0" : t}
            {t === ticks[ticks.length - 1] ? " ms" : ""}
          </span>
        ))}
        {gaps.map((g, i) => (
          <span key={`g${i}`} data-gap="" style={{ left: pc(axis.spans[i].x + axis.spans[i].w), width: pc(FOLD) }}>
            {ms(g)}
          </span>
        ))}
      </div>
      <ol className={s.rows} role="list" aria-label={`The steps of ${order.id}`}>
        {rows.map((r) => (
          <RowItem key={r.id} r={r} axis={axis} t0={order.tries[0].at} end={axis.spans[axis.spans.length - 1].b} on={r === chosen} onStep={onStep} uid={uid} />
        ))}
      </ol>
      <After order={order} now={now} uid={uid} on={step === "after"} onStep={onStep} />
    </div>
  );
});

function RowItem({ r, axis, t0, end, on, onStep, uid }: { r: Row; axis: ReturnType<typeof axisOf>; t0: number; end: number; on: boolean; onStep: (k: string) => void; uid: string }) {
  const a = axis.pos(r.a);
  const b = axis.pos(r.b);
  const side = b < 0.6 ? "r" : a > 0.2 ? "l" : b < 0.76 ? "r" : "in";
  // Later steps are newer: hotter.
  const age = ((end - r.a) / Math.max(1, end - t0)) * 4200;
  const waiting = r.k === "wait" || r.k === "pay";
  return (
    <li className={s.row} data-on={on ? "" : undefined} data-tone={r.tone} data-side={side} style={{ "--a": pc(a), "--b": pc(b), "--hot": heat(age) } as CSSProperties}>
      <button type="button" className={s.rowBtn} aria-expanded={on} aria-controls={`${uid}-c-${r.id}`} onClick={() => onStep(r.k)}>
        {r.parts ? (
          <span className={s.parts} aria-hidden="true">
            {r.parts.map((p) => (
              <i key={p.k} data-thin={p.k === "wait" || p.k === "pay" ? "" : undefined} data-cut={p.cut ? "" : undefined} style={{ left: pc((axis.pos(p.a) - a) / Math.max(0.0001, b - a)), width: pc((axis.pos(p.b) - axis.pos(p.a)) / Math.max(0.0001, b - a)) }} />
            ))}
          </span>
        ) : (
          <span className={s.bar} data-thin={waiting ? "" : undefined} aria-hidden="true" />
        )}
        <span className={s.what}>
          <b>{r.title}</b>
          <span className={s.where}>
            {r.where} · {ms(r.b - r.a)}
            {r.tag ? <em> {r.tag}</em> : null}
          </span>
        </span>
      </button>
      <div className={s.code} id={`${uid}-c-${r.id}`} data-on={on ? "" : undefined}>
        <p className={s.codeHead}>
          <span>{r.where}</span>
          <span>{ms(r.b - r.a)}</span>
        </p>
        <Code text={r.code} />
        <p className={s.note}>{r.note}</p>
      </div>
    </li>
  );
}

/** What happened once the shopper had the answer, on a scale of seconds. */
function After({ order, now, uid, on, onStep }: { order: Order; now: number; uid: string; on: boolean; onStep: (k: string) => void }) {
  const j = order.job;
  const from = order.answered ?? order.tries[order.tries.length - 1].end;
  const shown = j.tries.filter((x) => x.a <= now);
  const span = Math.max(2000, (shown.length ? shown[shown.length - 1].b : from) - from + 400);
  const x = (t: number) => pc(Math.min(1, Math.max(0, (t - from) / span)));
  return (
    <div className={s.after} data-on={on ? "" : undefined}>
      <button type="button" className={s.afterBtn} aria-expanded={on} aria-controls={`${uid}-c-after`} onClick={() => onStep("after")}>
        <span className={s.what}>
          <b>After the reply</b>
          <span className={s.where}>
            Queue, then the CRM · {ms(span)}
          </span>
        </span>
        <span className={s.afterRail} aria-hidden="true">
          {j.at > 0 && j.at <= now && <i data-k="relay" style={{ left: x(j.at) }} />}
          {shown.map((t, i) => (
            <i key={i} data-k={t.ok ? "ok" : "no"} style={{ left: x(t.a) }} />
          ))}
        </span>
        <span className={s.afterSay}>{follow(order, now)}</span>
      </button>
      <div className={s.code} id={`${uid}-c-after`} data-on={on ? "" : undefined}>
        <p className={s.codeHead}>
          <span>Relay and consumer</span>
          <span>{ms(span)}</span>
        </p>
        <Code text={FOLLOW.code} />
        <p className={s.note}>{FOLLOW.note}</p>
      </div>
    </div>
  );
}

export const OrderHead = memo(function OrderHead({ order, now }: { order: Order; now: number; rev: string }) {
  return (
    <>
      <p className={s.req}>
        <span>POST /v1/orders</span>
        <b>{order.id}</b>
        <span>key {order.key}…</span>
      </p>
      <p className={s.story}>{story(order, now)}</p>
    </>
  );
});

/* A light touch of colour: comments recede, strings are warm, keywords cool. */
const TOKENS = /(--.*$|\/\/.*$)|('[^']*'|"[^"]*")|\b(begin|commit|insert|into|values|on|conflict|do|nothing|returning|update|set|where|and|select|from|for|skip|locked|limit|order|by|is|null|const|await|return|if|new)\b/gm;
function Code({ text }: { text: string }) {
  const parts = useMemo(() => {
    const out: (string | { k: string; v: string })[] = [];
    let at = 0;
    for (const m of text.matchAll(TOKENS)) {
      if (m.index > at) out.push(text.slice(at, m.index));
      out.push({ k: m[1] ? "c" : m[2] ? "s" : "k", v: m[0] });
      at = m.index + m[0].length;
    }
    out.push(text.slice(at));
    return out;
  }, [text]);
  return (
    <pre className={s.pre}>
      <code>
        {parts.map((p, i) =>
          typeof p === "string" ? (
            p
          ) : (
            <span key={i} data-k={p.k}>
              {p.v}
            </span>
          ),
        )}
      </code>
    </pre>
  );
}
