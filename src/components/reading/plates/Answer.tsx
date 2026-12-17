import type { CSSProperties } from "react";
import { Plate } from "../Plate";
import s from "./answer.module.css";

/*
 * /research/organic-search-after-ai-overviews: a results page for a complex
 * question, first as a list of links, then with a written answer above them
 * citing some of its sources. The report's point: the pages surfaced are
 * still chosen by the same fundamentals; what changes is where the click goes.
 */
const RESULTS = [
  { site: "example.com", title: "Heat pump sizing: why square footage is the wrong start", own: true },
  { site: "example.org", title: "How installers calculate heating load" },
  { site: "example.net", title: "Heat pumps in older homes: what changes" },
];

export function AnswerPlate({ bare }: { bare?: boolean }) {
  return (
    <Plate label="A results page with a written AI answer citing its sources" caption="The answer is written from pages the system could crawl, read and trust. Being one of them starts with the basics." bare={bare}>
      <div className={s.win}>
        <div className={s.query}>
          <svg width="14" height="14" viewBox="0 0 15 15" aria-hidden="true">
            <circle cx="6.5" cy="6.5" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <path d="M10 10l3.4 3.4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <span>what size heat pump for an older house</span>
        </div>
        <div className={s.body}>
          <div className={s.ai}>
            <div className={s.aiInner}>
              <span className={s.aiLabel}>AI answer</span>
              <p className={s.aiText}>
                Size comes from a heating load calculation, not floor area. In an older house, insulation, air leaks and window type can change the result a lot, so an installer should measure them before quoting.
              </p>
              <span className={s.cites}>
                {RESULTS.map((r, i) => (
                  <span key={r.site} className={s.cite} data-own={r.own ? "" : undefined} style={{ "--i": i } as CSSProperties}>
                    <i>{i + 1}</i>
                    {r.site}
                  </span>
                ))}
              </span>
            </div>
          </div>
          <ol className={s.results} role="list">
            {RESULTS.map((r) => (
              <li key={r.site} data-own={r.own ? "" : undefined}>
                <span className={s.site}>{r.site}</span>
                <span className={s.title}>{r.title}</span>
                {r.own && <span className={s.cited}>Cited in the answer</span>}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Plate>
  );
}
