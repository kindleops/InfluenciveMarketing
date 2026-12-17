"use client";

import { useLayoutEffect, useRef } from "react";
import { KEYWORDS, OUR_SOURCE, OURS, OVERVIEW, OVERVIEW_CITED, QUERY, RANK_AFTER, RANK_BEFORE, RESULTS, SOURCES, type Result } from "./model";
import { Count, EASE, reduced } from "./motion";
import s from "./serp.module.css";

/*
 * Act two: the results page for the query, as a searcher sees it, with the
 * rank tracker that reads it laid over its edge. At first the business is on
 * page two (the tracker says 14). It climbs into third: the result rises from
 * below the fold and the two under it make room. Then the AI Overview cites
 * it: its source card slides to the head of the sources and the answer gains
 * the sentence the citation supports.
 */

const G = [
  ["G", "#4285f4"],
  ["o", "#ea4335"],
  ["o", "#fbbc05"],
  ["g", "#4285f4"],
  ["l", "#34a853"],
  ["e", "#ea4335"],
] as const;

export function SearchAct({ serp }: { serp: 0 | 1 | 2 }) {
  const rows = serp === 0 ? RESULTS : [RESULTS[0], RESULTS[1], OURS, RESULTS[2], RESULTS[3]];
  const sources = serp === 2 ? [OUR_SOURCE, SOURCES[0], SOURCES[1]] : SOURCES;
  const list = useRef<HTMLOListElement>(null);
  const aside = useRef<HTMLOListElement>(null);
  const tops = useRef(new Map<string, number>());
  const page = useRef<HTMLDivElement>(null);

  /* Where the camera stops on the way down: the first result just under the page's top edge. */
  useLayoutEffect(() => {
    const measure = () => {
      const p = page.current;
      const l = list.current;
      if (p && l) p.style.setProperty("--down", `${-Math.max(0, l.offsetTop - 10)}px`);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  /* Rows and source cards move from where they were (FLIP); the newcomer rises into place. */
  useLayoutEffect(() => {
    const els = [...(list.current?.children ?? []), ...(aside.current?.children ?? [])] as HTMLElement[];
    const before = tops.current;
    const after = new Map<string, number>();
    for (const el of els) after.set(el.dataset.row ?? "", el.offsetTop);
    tops.current = after;
    if (reduced() || before.size === 0) return;
    for (const el of els) {
      const key = el.dataset.row ?? "";
      const was = before.get(key);
      const now = after.get(key)!;
      if (was === undefined) el.animate([{ transform: "translateY(56px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 520, easing: EASE, delay: 80 });
      else if (was !== now) el.animate([{ transform: `translateY(${was - now}px)` }, { transform: "none" }], { duration: 440, easing: EASE });
    }
  }, [serp]);

  const rank = serp === 0 ? RANK_BEFORE : RANK_AFTER;
  return (
    <div className={s.act} data-serp={serp}>
      <div className={s.sheet}>
        <div ref={page} className={s.page}>
        <div className={s.head}>
          <span className={s.logo} role="img" aria-label="Google">
            {G.map(([c, col], i) => (
              <span key={i} style={{ color: col }} aria-hidden="true">
                {c}
              </span>
            ))}
          </span>
          <div className={s.box}>
            <span className={s.q}>{QUERY}</span>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className={s.mic}>
              <rect x="6" y="1.5" width="4" height="8" rx="2" fill="#4285f4" />
              <path d="M3.8 7.5a4.2 4.2 0 0 0 8.4 0M8 11.8v2.4" fill="none" stroke="#34a853" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <circle cx="6.8" cy="6.8" r="4.6" fill="none" stroke="#4285f4" strokeWidth="1.6" />
              <path d="M10.3 10.3 14 14" stroke="#4285f4" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </div>
        </div>
        <ul className={s.tabs} role="list" aria-hidden="true">
          {["All", "Images", "Videos", "Maps", "News", "Shopping"].map((t, i) => (
            <li key={t} data-on={i === 0 ? "" : undefined}>
              {t}
            </li>
          ))}
        </ul>
        <div className={s.body}>
          <section className={s.overview} aria-label="AI Overview">
            <p className={s.ovHead}>
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M7 0.8c.5 3.2 2.9 5.6 6.2 6.2-3.3.6-5.7 3-6.2 6.2C6.4 10 4 7.6.8 7 4 6.4 6.4 4 7 .8z" fill="#4285f4" />
              </svg>
              AI Overview
            </p>
            <div className={s.ovGrid}>
              <div className={s.ovText}>
                {OVERVIEW.map((p) => (
                  <p key={p.slice(0, 12)}>{p}</p>
                ))}
                <p className={s.cited} data-on={serp === 2 ? "" : undefined} aria-hidden={serp === 2 ? undefined : true}>
                  {OVERVIEW_CITED}
                  <span className={s.chip}>
                    <span className={s.chipMark} style={{ background: OURS.tint }} aria-hidden="true">
                      {OURS.mark}
                    </span>
                    {OURS.site}
                  </span>
                </p>
              </div>
              <ol ref={aside} className={s.sources} role="list" aria-label="Sources">
                {sources.map((src) => (
                  <li key={src.id} data-row={`src-${src.id}`} className={s.source} data-mine={src.id === "ours" ? "" : undefined}>
                    <span className={s.srcTitle}>{src.title}</span>
                    <span className={s.srcSite}>
                      <span className={s.mark} style={{ background: src.tint }} aria-hidden="true">
                        {src.mark}
                      </span>
                      {src.site}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </section>
          <ol ref={list} className={s.results} role="list" aria-label="Results">
            {rows.map((r) => (
              <Row key={r.id} r={r} />
            ))}
          </ol>
        </div>
        </div>
      </div>

      <div className={s.tracker} role="group" aria-label="Rank tracking">
        <p className={s.tLabel}>Rank tracking</p>
        <p className={s.tQuery}>{QUERY}</p>
        <div className={s.tRank}>
          <span className={s.tPos}>
            <Count value={rank} ms={700} />
          </span>
          <span className={s.tPage}>
            <span>Position</span>
            <span>{serp === 0 ? "Page 2" : "Page 1, top 3"}</span>
          </span>
        </div>
        <Spark climbed={serp > 0} />
        <dl className={s.tRows}>
          <div>
            <dt>AI Overview</dt>
            <dd data-on={serp === 2 ? "" : undefined}>{serp === 2 ? "Cited" : "Not cited"}</dd>
          </div>
          <div>
            <dt>Page</dt>
            <dd>/roof-replacement/cost</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

function Row({ r }: { r: Result }) {
  const mine = r.id === "ours";
  return (
    <li className={s.row} data-row={r.id} data-mine={mine ? "" : undefined}>
      {mine && <span className={s.tag}>Tracked</span>}
      <span className={s.rowSite}>
        <span className={s.mark} style={{ background: r.tint }} aria-hidden="true">
          {r.mark}
        </span>
        <span className={s.rowSiteText}>
          <span className={s.rowName}>{r.site}</span>
          <span className={s.rowUrl}>
            https://{r.host} › {r.crumbs}
          </span>
        </span>
      </span>
      <p className={s.rowTitle}>{r.title}</p>
      <p className={s.rowSnippet}>{r.snippet}</p>
    </li>
  );
}

/** The query's position, week by week, drawn as it climbs. */
function Spark({ climbed }: { climbed: boolean }) {
  const ranks = KEYWORDS[0].ranks.slice(0, 7);
  const x = (i: number) => (i / (ranks.length - 1)) * 200;
  const y = (r: number) => 4 + ((r - 1) / 14) * 40;
  const d = ranks.map((r, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(r).toFixed(1)}`).join("");
  return (
    <svg className={s.spark} viewBox="0 0 200 48" preserveAspectRatio="none" aria-hidden="true" data-on={climbed ? "" : undefined}>
      <line x1="0" x2="200" y1={y(10.5)} y2={y(10.5)} className={s.sparkFold} />
      <path d={d} pathLength={1} className={s.sparkLine} />
    </svg>
  );
}
