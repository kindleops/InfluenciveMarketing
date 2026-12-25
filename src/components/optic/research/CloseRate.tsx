"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import type { ArticleBlock } from "@/content/library/types";
import { Room } from "../Optic";
import o from "../optic.module.css";
import { DEFAULTS, ems, fmt, snap, usd, work } from "./model";
import { useNumbers } from "./Numbers";
import { Field } from "./Rate";
import { whole } from "./words";
import s from "./closerate.module.css";

/*
 * The close rate, moved by hand. One opening for every qualified lead in a
 * hundred that signs, each as tall as the click it pays for, and the same
 * evening sky behind them all: the more that sign, the more of it shows.
 *
 * It is the report's one model, not a second one: it reads and moves the
 * reader's own numbers, and the five worked rates are priced with them.
 */

type Props = { figure: Extract<ArticleBlock, { type: "figure" }>; children: ReactNode };

/* One slot per lead, a little wider than the wall between two; its height is the rate itself. */
const SLOT = 0.56;
const slots = (n: number) => Array.from({ length: n }, (_, i) => `M${i} 100v${-(100 * (i + 1)) / n}h${SLOT}V100z`).join("");
/** 25 of every 100 in its lowest terms: "1 in 4". */
const ratio = (rate: number) => {
  let [a, b] = [rate, 100];
  while (b) [a, b] = [b, a % b];
  return `${rate / a} in ${100 / a}`;
};
/** The width of n slots, wall to wall, and where the middle of the r-th stands in it, 0 to 1. */
const across = (n: number) => n - 1 + SLOT;
const middle = (r: number, n: number) => (r - 1 + SLOT / 2) / across(n);

export function CloseRate({ figure: { title, caption, figure }, children }: Props) {
  const { v, shown, slide } = useNumbers();
  const area = useRef<HTMLDivElement>(null);
  const held = useRef<{ x: number; moved: boolean; grip: boolean } | null>(null);
  const id = useId();
  /* Half of all qualified leads fills the width. A reader who closes more gets the whole hundred. */
  const [full, setFull] = useState(50);
  useEffect(() => {
    if (held.current) return;
    const raf = requestAnimationFrame(() => setFull(v.won > 50 ? 100 : 50));
    return () => cancelAnimationFrame(raf);
  }, [v.won]);

  if (figure.kind !== "bars") return null;
  /* What a click is worth per point of close rate: now, and in the worked example. */
  const each = (x: typeof v) => work({ ...x, won: 1 }).click;
  const marks = figure.rows.map((r) => ({ ...r, rate: Math.round(r.value / each(DEFAULTS)) }));
  const amount = usd(each(shown) * shown.won, true);
  const at = middle(shown.won, full);
  const high = shown.won / full;

  const rateAt = (x: number) => {
    const r = area.current!.getBoundingClientRect();
    return snap("won", Math.min(1, Math.max(0, (x - r.left) / r.width)) * across(full) + 1 - SLOT / 2);
  };
  const onGrip = (e: PointerEvent<HTMLDivElement>) => !!(e.target as HTMLElement).closest("[data-grip]");
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    held.current = { x: e.clientX, moved: false, grip: onGrip(e) };
    /* A finger that lands here may only want to read on: it chooses by a tap or by moving sideways. */
    if (!onGrip(e) && e.pointerType !== "touch") slide("won", rateAt(e.clientX), true);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const h = held.current;
    if (!h) return;
    if (!h.moved && Math.abs(e.clientX - h.x) < 3) return;
    h.moved = true;
    slide("won", rateAt(e.clientX), true);
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const h = held.current;
    held.current = null;
    if (!h || h.moved) return;
    /* Pressed and not dragged: on the number, the number itself is wanted. */
    if (h.grip) area.current!.querySelector("input")?.select();
    else if (e.pointerType === "touch") slide("won", rateAt(e.clientX), true);
  };

  const same = v.deal === DEFAULTS.deal && v.margin === DEFAULTS.margin && v.allowance === DEFAULTS.allowance && v.qualified === DEFAULTS.qualified && v.conversion === DEFAULTS.conversion;
  const cost = work(v).cost;
  const holds = same
    ? caption
    : `Holds your other inputs fixed: ${usd(cost)} allowable acquisition cost, ${fmt(v.qualified)} of every 100 leads qualified, ${fmt(v.conversion)} of every 100 visitors converting. Only the qualified-to-won rate changes. The ceiling scales in direct proportion to it.`;

  return (
    <Room as="div" ground="void" className={s.room} data-wide="">
      <div className={`${o.wrap} ${s.spread}`}>
        <div className={s.words}>{children}</div>
        <figure className={s.figure} aria-labelledby={`${id}-t`} style={{ "--at": at.toFixed(4), "--high": high.toFixed(4), "--n": ems(amount).toFixed(3), "--half": `${(50 / across(full)).toFixed(3)}%` } as CSSProperties}>
          {/* A finger's press on the number ends as a mouse press, which would take the focus away again. */}
          <div
            ref={area}
            className={s.area}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={() => (held.current = null)}
            onMouseDown={(e) => {
              if ((e.target as HTMLElement).closest("[data-grip]")) e.preventDefault();
            }}
          >
            <svg className={s.slots} viewBox={`0 0 ${across(full)} 100`} preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id={`${id}-s`} gradientUnits="userSpaceOnUse" x1="0" y1="100" x2="0" y2="0">
                  <stop offset="0" stopColor="rgb(255 226 196)" />
                  <stop offset=".12" stopColor="rgb(250 190 160)" />
                  <stop offset=".34" stopColor="rgb(214 164 210)" />
                  <stop offset=".62" stopColor="rgb(150 158 236)" />
                  <stop offset="1" stopColor="rgb(84 98 206)" />
                </linearGradient>
              </defs>
              <path d={slots(full)} className={s.shut} />
              <path d={slots(full)} fill={`url(#${id}-s)`} className={s.lit} />
            </svg>
            <svg className={s.floor} viewBox={`0 0 ${across(full)} 100`} preserveAspectRatio="none" aria-hidden="true">
              <path d={slots(full)} fill={`url(#${id}-s)`} className={s.lit} />
            </svg>
            <span className={s.post} aria-hidden="true" />
            <p className={s.amount}>
              <small>A click is worth</small>
              {amount}
            </p>
            <span className={s.grip} data-grip="">
              <Field k="won" describedBy={`${id}-g`} className={s.field} />
              <span id={`${id}-g`}>of every 100 sign</span>
            </span>
          </div>
          <ol className={s.marks} role="list" data-full={full}>
            {marks.map((m) => (
              <li key={m.rate} style={{ "--m": middle(m.rate, full).toFixed(4) } as CSSProperties}>
                <button type="button" aria-pressed={v.won === m.rate} onClick={() => slide("won", m.rate)}>
                  <b>{usd(each(v) * m.rate, true)}</b>
                  <span>{m.label}</span>
                  <i aria-hidden="true">{ratio(m.rate)}</i>
                </button>
              </li>
            ))}
          </ol>
          <figcaption>
            <strong id={`${id}-t`}>{title}.</strong> {whole(holds)}
          </figcaption>
        </figure>
      </div>
    </Room>
  );
}
