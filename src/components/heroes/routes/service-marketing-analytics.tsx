"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import localFont from "next/font/local";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Button } from "@/components/ui/Button";
import type { HeroData } from "../types";
import s from "./service-marketing-analytics.module.css";

/*
 * Marketing analytics: the hero is one figure, and the page title is its
 * title. Three platforms each claim the same month's conversions; their
 * claims add up to far more orders than the business took. Reconciled
 * against the order system, every order is counted once.
 */

/* The figure's subtitle face, not preloaded (see pages/fonts.ts). */
const reading = localFont({
  src: [
    { path: "../../../fonts/newsreader-latin-var.woff2", style: "normal", weight: "200 800" },
    { path: "../../../fonts/newsreader-latin-var-italic.woff2", style: "italic", weight: "200 800" },
  ],
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
});
const FONTS = { "--ma-text": reading.style.fontFamily } as CSSProperties;

const MAX = 1100;
const ORDERS = 540;
const SERIES = [
  { id: "search", label: "Search ads platform", claimed: 402, kept: 214 },
  { id: "social", label: "Social ads platform", claimed: 356, kept: 131 },
  { id: "email", label: "Email platform", claimed: 248, kept: 88 },
] as const;
const UNTRACKED = 107; // orders with no tracked marketing touch
const CLAIMED = SERIES.reduce((a, x) => a + x.claimed, 0); // 1,006
const TICKS = [0, 250, 500, 750, 1000];

const fmt = (n: number) => n.toLocaleString("en-GB");
const pct = (n: number) => (n / MAX) * 100;

/* A bar segment drawn with transforms only, so the figure never shifts layout. */
function Seg({ from, value, tone, delay = 0 }: { from: number; value: number; tone: string; delay?: number }) {
  return <span className={s.seg} data-tone={tone} style={{ "--a": pct(from), "--w": value / MAX, transitionDelay: `${delay}ms` } as CSSProperties} />;
}

export default function Hero({ data }: { data: HeroData }) {
  const ref = useRef<HTMLElement>(null);
  const [view, setView] = useState<"claimed" | "reconciled">("claimed");
  const touched = useRef(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let t = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        window.clearTimeout(t);
        if (e.isIntersecting && !touched.current) t = window.setTimeout(() => !touched.current && setView("reconciled"), 1800);
      },
      { threshold: 0.4 },
    );
    if (ref.current) io.observe(ref.current);
    return () => {
      io.disconnect();
      window.clearTimeout(t);
    };
  }, []);

  const rec = view === "reconciled";
  const pick = (v: typeof view) => {
    touched.current = true;
    setView(v);
  };
  const parts = SERIES.map((x) => (rec ? x.kept : x.claimed));
  const starts = parts.map((_, i) => parts.slice(0, i).reduce((a, b) => a + b, 0));
  const total = parts.reduce((a, b) => a + b, 0);

  return (
    <section ref={ref} aria-labelledby="page-title" className={s.hero} data-view={view} style={FONTS}>
      <div className={s.inner}>
        <HeroCrumbs crumbs={data.crumbs} className={s.crumbs} />

        <figure className={s.figure} aria-labelledby="page-title" aria-describedby="ma-sub ma-note">
          <header className={s.head}>
            <p className={s.fig}>Figure 1 · Conversions, one example month</p>
            <h1 id="page-title" className={s.title}>
              <span>{data.title[0]}</span> <span>{data.title[1]}</span>
            </h1>
            <p id="ma-sub" className={s.sub}>
              Three platforms each claim credit for the same orders. Their claims add up to {fmt(CLAIMED)}; the order system recorded {fmt(ORDERS)}.
            </p>
          </header>

          <div className={s.controls}>
            <div className={s.toggle} role="group" aria-label="Figure view">
              <button type="button" aria-pressed={!rec} onClick={() => pick("claimed")}>
                As each platform reports
              </button>
              <button type="button" aria-pressed={rec} onClick={() => pick("reconciled")}>
                Reconciled to orders
              </button>
            </div>
            <ul className={s.legend} aria-label="Legend">
              {SERIES.map((x) => (
                <li key={x.id}>
                  <i data-tone={x.id} aria-hidden="true" />
                  {x.label.replace(" platform", "")}
                </li>
              ))}
              <li>
                <i data-tone="none" aria-hidden="true" />
                No tracked touch
              </li>
            </ul>
          </div>

          <div className={s.plot}>
            <div className={s.axis} aria-hidden="true">
              {TICKS.map((t) => (
                <span key={t} style={{ "--a": pct(t) } as CSSProperties}>
                  {fmt(t)}
                </span>
              ))}
            </div>
            <div className={s.truth} style={{ "--a": pct(ORDERS) } as CSSProperties} aria-hidden="true">
              <span>{fmt(ORDERS)} orders recorded</span>
            </div>

            <table className={s.rows}>
              <caption className="sr-only">Conversions claimed by each platform and the reconciled count, example data</caption>
              <thead className="sr-only">
                <tr>
                  <th scope="col">Source</th>
                  <th scope="col">Bar</th>
                  <th scope="col">{rec ? "Reconciled" : "Claimed"}</th>
                </tr>
              </thead>
              <tbody>
                {SERIES.map((x, i) => (
                  <tr key={x.id} className={s.row}>
                    <th scope="row">{x.label}</th>
                    <td className={s.track} aria-hidden="true">
                      <span className={s.ghost} style={{ "--w": x.claimed / MAX } as CSSProperties} />
                      <Seg from={0} value={rec ? x.kept : x.claimed} tone={x.id} delay={i * 90} />
                    </td>
                    <td className={s.val}>
                      <b>{fmt(rec ? x.kept : x.claimed)}</b>
                      <small>{rec ? `of ${fmt(x.claimed)} claimed` : "claimed"}</small>
                    </td>
                  </tr>
                ))}
                <tr className={`${s.row} ${s.sum}`}>
                  <th scope="row">{rec ? "Every order, counted once" : "The three claims, added up"}</th>
                  <td className={s.track} aria-hidden="true">
                    {SERIES.map((x, i) => (
                      <Seg key={x.id} from={starts[i]} value={parts[i]} tone={x.id} delay={300 + i * 90} />
                    ))}
                    <Seg from={total} value={rec ? UNTRACKED : 0} tone="none" delay={600} />
                    <span className={s.over} style={{ "--a": pct(ORDERS), "--w": (CLAIMED - ORDERS) / MAX } as CSSProperties}>
                      <em>{fmt(CLAIMED - ORDERS)} more than were sold</em>
                    </span>
                  </td>
                  <td className={s.val}>
                    <b>{fmt(rec ? ORDERS : CLAIMED)}</b>
                    <small>{rec ? `incl. ${UNTRACKED} untracked` : "conversions"}</small>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <figcaption id="ma-note" className={s.foot}>
            <p className={s.note}>
              <span>Example data, not a client result.</span> Each platform counts an order if its own ad was anywhere in the path; the order system counts each order once.
            </p>
            <p className={s.lead}>{data.lead}</p>
            <div className={s.ctas}>
              <Button href={data.primary.href} arrow>
                {data.primary.label}
              </Button>
              {data.secondary && (
                <Button href={data.secondary.href} variant="secondary">
                  {data.secondary.label}
                </Button>
              )}
            </div>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
