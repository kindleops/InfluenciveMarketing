"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import pm from "@/components/premium/premium.module.css";
import { Button } from "@/components/ui/Button";
import { HERO_SERIFS } from "@/components/pages/fonts";
import type { HeroData } from "../types";
import s from "./industry-fintech.module.css";

/*
 * Fintech: "The footnoted headline". The subject is the regulated sentence
 * itself. The headline is set large in Newsreader with footnote markers; down
 * the margin the notes resolve as an approved-claims register. Hovering,
 * focusing or choosing a note draws a hairline back to the words it
 * qualifies. At the foot, one example user's first thirty days: the line
 * draws once and the second login lands, circled. Example data throughout.
 */

const NOTES = [
  { n: 1, phrase: "Growth", id: "C-007", date: "3 Dec", text: "Growth is counted as activated users, not installs or sign-ups." },
  { n: 2, phrase: "clears compliance", id: "C-014", date: "3 Dec", text: "Claims, landing pages and app store text go through compliance review before launch, inside the workflow." },
  { n: 3, phrase: "second login", id: "C-021", date: "5 Dec", text: "Activation, here: an example user returns and completes a first real action. Illustrative, not a benchmark." },
];
const LOGINS = [0, 4, 7, 9, 13, 16, 20, 24, 27];
const at = (d: number) => `${(d / 30) * 100}%`;

/** Sets a title line, wrapping each qualified phrase and adding its marker. */
function marked(text: string, on: number | null, hover: (n: number | null) => void) {
  const found = NOTES.map((n) => ({ n, i: text.indexOf(n.phrase) }))
    .filter((x) => x.i >= 0)
    .sort((a, b) => a.i - b.i);
  const out: ReactNode[] = [];
  let pos = 0;
  for (const { n, i } of found) {
    if (i < pos) continue;
    const end = i + n.phrase.length;
    const punct = /^[.,;:]/.test(text.slice(end)) ? 1 : 0;
    out.push(text.slice(pos, i));
    out.push(
      <span key={`w${n.n}`} className={s.word} data-on={on === n.n ? "" : undefined}>
        {n.phrase}
      </span>,
      text.slice(end, end + punct),
      // The digit is drawn by CSS from data-mark, so the heading's text (what
      // search engines, copy and paste and reader views take) stays the plain
      // sentence; aria-hidden keeps it out of the accessible name too.
      <sup key={`m${n.n}`} className={s.mark} data-mark={n.n} aria-hidden="true" onMouseEnter={() => hover(n.n)} onMouseLeave={() => hover(null)} />,
    );
    pos = end + punct;
  }
  out.push(text.slice(pos));
  return out;
}

export default function Hero({ data }: { data: HeroData }) {
  const ref = useRef<HTMLElement>(null);
  const [pinned, setPinned] = useState(3);
  const [hover, setHover] = useState<number | null>(null);
  const [wire, setWire] = useState<string | null>(null);
  const on = hover ?? pinned;

  const measure = useCallback(() => {
    const root = ref.current;
    if (!root || !window.matchMedia("(min-width: 1100px)").matches) return setWire(null);
    const m = root.querySelector(`[data-mark="${on}"]`);
    const t = root.querySelector(`[data-note="${on}"]`);
    if (!m || !t) return setWire(null);
    const r = root.getBoundingClientRect();
    const a = m.getBoundingClientRect();
    const b = t.getBoundingClientRect();
    const x1 = Math.round(a.right - r.left + 4);
    const y1 = Math.round(a.top - r.top + a.height / 2);
    const x2 = Math.round(b.left - r.left - 6);
    const y2 = Math.round(b.top - r.top + 22);
    const xm = Math.max(x1 + 8, x2 - 28);
    setWire(`M${x1} ${y1}H${xm}V${y2}H${x2}`);
  }, [on]);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (ref.current) ro.observe(ref.current);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [measure]);

  return (
    <section ref={ref} aria-labelledby="page-title" className={s.root} style={HERO_SERIFS}>
      <div className={`container ${s.page}`}>
        <HeroCrumbs crumbs={data.crumbs} className={s.crumbs} />
        <h1 id="page-title" className={`${s.title} ${pm.rise}`}>
          <span>{marked(data.title[0], on, setHover)}</span> <span>{marked(data.title[1], on, setHover)}</span>
        </h1>
        <p className={s.lead}>{data.lead}</p>
        <div className={s.ctas}>
          <Button href={data.primary.href} arrow size="lg">
            {data.primary.label}
          </Button>
          {data.secondary && (
            <Button href={data.secondary.href} variant="secondary" size="lg">
              {data.secondary.label}
            </Button>
          )}
        </div>

        <aside className={s.notes} aria-label="Approved-claims register, example">
          <p className={s.notesHead}>
            <span>Approved-claims register</span>
            <span>Example</span>
          </p>
          <ol className={s.list}>
            {NOTES.map((n) => (
              <li key={n.n} className={s.note} data-note={n.n}>
                <p className={s.meta}>
                  <b>{n.id}</b>
                  <span className={s.ok}>approved</span>
                  <span>compliance · {n.date}</span>
                </p>
                <p className={s.text}>{n.text}</p>
                <button
                  type="button"
                  className={s.back}
                  aria-pressed={pinned === n.n}
                  onClick={() => setPinned(n.n)}
                  onMouseEnter={() => setHover(n.n)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(n.n)}
                  onBlur={() => setHover(null)}
                >
                  <span className={s.sr}>Footnote</span>
                  <sup>{n.n}</sup> “{n.phrase}”
                </button>
              </li>
            ))}
          </ol>
        </aside>

        <figure className={s.line}>
          <figcaption className={s.lineHead}>One example user · first 30 days · illustrative</figcaption>
          <div className={s.axis} aria-hidden="true">
            <span className={s.rule} />
            {LOGINS.map((d) => (
              <span key={d} className={s.tick} style={{ left: at(d) }} />
            ))}
            <span className={s.ring} style={{ left: at(4) }} />
            <span className={s.flag} style={{ left: at(4) }}>
              Day 4 · second login · activated
            </span>
            <span className={s.day} data-edge="start" style={{ left: 0 }}>
              Day 0<span className={s.long}> · sign-up</span>
            </span>
            <span className={s.day} style={{ left: at(10) }}>
              10
            </span>
            <span className={s.day} style={{ left: at(20) }}>
              20
            </span>
            <span className={s.day} data-edge="end" style={{ left: "100%" }}>
              30
            </span>
          </div>
          <p className={s.sr}>Nine logins over thirty days. The second, on day four, is the activation moment.</p>
        </figure>
      </div>

      {wire && (
        <svg className={s.wire} aria-hidden="true" focusable="false">
          <path key={wire} d={wire} pathLength={1} />
        </svg>
      )}
    </section>
  );
}
