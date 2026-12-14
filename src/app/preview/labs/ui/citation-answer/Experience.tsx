"use client";

import { useId, useMemo } from "react";
import { CitationAnswer, formatDate } from "@/labs/ui/citation-answer/CitationAnswer";
import { ANSWER, GAP, KINDS, PARAGRAPHS, QUESTION, SOURCES } from "./content";
import { instrument, newsreaderItalic } from "./fonts";
import s from "./experience.module.css";

/* Experience mode: the citation answer as the reading view of a practice
   library. Fenwright is a fictional architecture practice; the question,
   sources and passages are example data written for this page.
   - The answer is the shipped component, set as a long read. The margin is
     information design computed from the same data: which paragraph rests on
     which source, what kind of evidence each is, when it was written, and
     what none of them covers.
   - Nothing animates except the component's own preview rise, which `still`
     (and reduced motion) turns off.
   - Sizes to its container; under 880 px the margin moves below the answer,
     and under 560 px it becomes the phone composition. */

/** Sources numbered by first citation, as the component numbers them, and where each is cited. */
function useEvidence() {
  return useMemo(() => {
    const order: string[] = [];
    const cites = ANSWER.map((p) => {
      const ids = [...p.matchAll(/\[([A-Za-z][\w-]*)\]/g)].map((m) => m[1]);
      for (const id of ids) if (!order.includes(id)) order.push(id);
      return ids;
    });
    for (const x of SOURCES) if (!order.includes(x.id)) order.push(x.id);
    const byId = new Map(SOURCES.map((x) => [x.id, x]));
    return { order: order.map((id) => byId.get(id)!), cites };
  }, []);
}

const year = (iso?: string) => (iso ? Number(iso.slice(0, 4)) + (Number(iso.slice(5, 7)) - 1) / 12 : 0);

export function Experience({ still = false }: { still?: boolean }) {
  const { order, cites } = useEvidence();
  const uid = useId();
  const y0 = 2023;
  const y1 = 2027;
  const total = cites.reduce((n, c) => n + c.length, 0);

  return (
    <div className={`${s.root} ${instrument.variable} ${newsreaderItalic.variable}`}>
      <header className={s.bar}>
        <span className={s.brand}>
          <span className={s.word}>Fenwright</span>
          <span className={s.room}>Library</span>
        </span>
        <span className={s.search} aria-hidden="true">
          <svg viewBox="0 0 16 16">
            <circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <path d="M10.4 10.4 L14 14" stroke="currentColor" strokeWidth="1.4" />
          </svg>
          <span>solid brick, internal insulation, moisture</span>
        </span>
        <span className={s.example}>Example data · fictional practice</span>
      </header>

      <div className={s.page}>
        <article className={s.read} aria-labelledby={`${uid}-q`}>
          <p className={s.kicker}>
            Project question · The Weighhouse · <span className={s.nowrap}>asked by the project team</span>
          </p>
          <h2 id={`${uid}-q`} className={s.question}>
            {QUESTION}
          </h2>
          <p className={s.byline}>
            Drafted from {order.length} library sources, {total} citations. Read the passages before you rely on it.
          </p>
          <CitationAnswer
            className={s.answer}
            answer={ANSWER}
            sources={SOURCES}
            headingLevel={3}
            sourcesTitle="Sources, in order of first citation"
            scheme="light"
            forceReducedMotion={still}
          />
        </article>

        <aside className={s.margin} aria-label="Evidence">
          <section className={s.block} aria-labelledby={`${uid}-m`}>
            <h3 id={`${uid}-m`} className={s.h3}>
              Where each paragraph comes from
            </h3>
            <table className={s.matrix}>
              <caption className={s.sr}>Paragraphs of the answer against the sources they cite. A mark means the paragraph cites that source.</caption>
              <thead>
                <tr>
                  <th scope="col">
                    <span className={s.sr}>Paragraph</span>
                  </th>
                  {order.map((x, i) => (
                    <th key={x.id} scope="col" title={x.title}>
                      <span aria-hidden="true">{i + 1}</span>
                      <span className={s.sr}>Source {i + 1}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PARAGRAPHS.map((name, p) => (
                  <tr key={name}>
                    <th scope="row">
                      <span className={s.pn} aria-hidden="true">
                        ¶{p + 1}
                      </span>
                      {name}
                    </th>
                    {order.map((x) => {
                      const n = cites[p].filter((id) => id === x.id).length;
                      return (
                        <td key={x.id} data-n={n}>
                          {n ? <span className={s.dot} data-n={n} aria-hidden="true" /> : null}
                          <span className={s.sr}>{n ? (n === 1 ? "cited" : `cited ${n} times`) : "not cited"}</span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={s.note}>A filled mark is one citation; a ringed mark, two in the same paragraph.</p>
          </section>

          <section className={s.block} aria-labelledby={`${uid}-k`}>
            <h3 id={`${uid}-k`} className={s.h3}>
              The sources
            </h3>
            <ol className={s.kinds}>
              {order.map((x, i) => (
                <li key={x.id}>
                  <span className={s.num}>{i + 1}</span>
                  <span className={s.kindText}>
                    <span className={s.kind}>{KINDS[x.id]}</span>
                    <span className={s.pub}>{x.publisher.replace(/ \(fictional[^)]*\)/, "")}</span>
                  </span>
                  <time className={s.when} dateTime={x.date}>
                    {x.date ? formatDate(x.date.slice(0, 7)) : ""}
                  </time>
                </li>
              ))}
            </ol>
            <div className={s.timeline} aria-hidden="true">
              <span className={s.axis} />
              {order.map((x, i) => (
                <span key={x.id} className={s.tick} style={{ left: `${((year(x.date) - y0) / (y1 - y0)) * 100}%` }}>
                  {i + 1}
                </span>
              ))}
              {[2023, 2024, 2025, 2026].map((y) => (
                <span key={y} className={s.yr} style={{ left: `${((y - y0) / (y1 - y0)) * 100}%` }}>
                  {y}
                </span>
              ))}
            </div>
            <p className={s.note}>Every publisher here is fictional.</p>
          </section>

          <section className={s.gap} aria-labelledby={`${uid}-g`}>
            <h3 id={`${uid}-g`} className={s.h3}>
              What the sources do not cover
            </h3>
            <p>{GAP}</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
