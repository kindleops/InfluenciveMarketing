"use client";

import { useState, type CSSProperties } from "react";
import localFont from "next/font/local";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Button } from "@/components/ui/Button";
import type { HeroData } from "../types";
import s from "./service-content-marketing.module.css";

/*
 * Content marketing: a magazine opening spread. The headline runs across the
 * fold; underneath, one question a buyer actually asks becomes a structured
 * article: an outline, the sources each section rests on, and a pull quote.
 * Choosing a section shows what it answers and which sources carry it.
 */

/* The two serif faces this spread is set in, preloaded for this route so the
   display type does not re-flow when the site's lazily loaded copies arrive. */
const display = localFont({
  src: [
    { path: "../../../fonts/instrument-serif-latin-400-normal.woff2", style: "normal", weight: "400" },
    { path: "../../../fonts/instrument-serif-latin-400-italic.woff2", style: "italic", weight: "400" },
  ],
  display: "swap",
  adjustFontFallback: "Times New Roman",
});
const reading = localFont({
  src: [
    { path: "../../../fonts/newsreader-latin-var.woff2", style: "normal", weight: "200 800" },
    { path: "../../../fonts/newsreader-latin-var-italic.woff2", style: "italic", weight: "200 800" },
  ],
  display: "swap",
  adjustFontFallback: "Times New Roman",
});
const FONTS = { "--cm-display": display.style.fontFamily, "--cm-text": reading.style.fontFamily } as CSSProperties;

const QUESTION = "How long does a commercial roof actually last?";
const OUTLINE = [
  { t: "What the warranty doesn’t tell you", a: "Why a 20-year warranty and a 20-year roof are different promises.", src: [1] },
  { t: "The three things that decide it", a: "Drainage, foot traffic and how the roof was laid, in that order.", src: [2, 3] },
  { t: "Repair, recover or replace", a: "A decision table a facilities manager can take into a budget meeting.", src: [2] },
  { t: "Five questions before you sign", a: "What to ask any contractor, including us.", src: [3] },
];
const SOURCES = [
  "Manufacturer’s installation guide, membrane systems",
  "Inspection notes from 40 example roofs, anonymised",
  "Interview with a site manager, 26 years on roofs",
];

export default function Hero({ data }: { data: HeroData }) {
  const [sec, setSec] = useState(1);
  const cur = OUTLINE[sec];

  return (
    <section aria-labelledby="page-title" className={s.hero} style={FONTS}>
      <div className={s.spread}>
        <div className={s.mast}>
          <HeroCrumbs crumbs={data.crumbs} className={s.crumbs} />
          <span className={s.issue}>Field Notes · an example article</span>
          <span className={s.folioTop}>Issue 07</span>
        </div>

        <h1 id="page-title" className={s.title}>
          <span>{data.title[0]}</span> <em>{data.title[1]}</em>
        </h1>

        <div className={s.pages}>
          <div className={s.left}>
            <p className={s.lead}>{data.lead}</p>
            <div className={s.ctas}>
              <Button href={data.primary.href} arrow className={s.primary}>
                {data.primary.label}
              </Button>
              {data.secondary && (
                <Button href={data.secondary.href} variant="ghost" arrow className={s.ghost}>
                  {data.secondary.label}
                </Button>
              )}
            </div>
            <div className={s.ask}>
              <p className={s.label}>The question, as a buyer asked it</p>
              <p className={s.question}>“{QUESTION}”</p>
              <p className={s.who}>A facilities manager on a sales call (example)</p>
            </div>
          </div>

          <div className={s.right}>
            <p className={s.label}>The article we would build from it</p>
            <blockquote className={s.pull}>
              <p>“The warranty tells you what the manufacturer will pay for. It doesn’t tell you how long the roof will last.”</p>
            </blockquote>
            <div className={s.cols}>
              <div>
                <p className={s.colHead} id="cm-outline">
                  Outline
                </p>
                <ol className={s.outline} aria-labelledby="cm-outline">
                  {OUTLINE.map((o, i) => (
                    <li key={o.t}>
                      <button type="button" aria-pressed={sec === i} onClick={() => setSec(i)}>
                        <span className={s.num}>{i + 1}</span>
                        <span>
                          {o.t}
                          {o.src.map((n) => (
                            <sup key={n}>{n}</sup>
                          ))}
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
                <p className={s.answers} aria-live="polite">
                  <span>Section {sec + 1} answers:</span> {cur.a}
                </p>
              </div>
              <div className={s.sourcesCol}>
                <p className={s.colHead}>Sources</p>
                <ol className={s.sources}>
                  {SOURCES.map((src, i) => (
                    <li key={src} data-cited={cur.src.includes(i + 1) || undefined}>
                      <sup>{i + 1}</sup> {src}
                    </li>
                  ))}
                </ol>
                <p className={s.fine}>Illustrative brief for a fictional roofing firm.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
