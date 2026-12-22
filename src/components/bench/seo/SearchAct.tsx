"use client";

import { use, useLayoutEffect, useRef } from "react";
import { ANSWER, ANSWER_CITED, OUR_SOURCE, OURS, QUERY, RANK_AFTER, RANK_BEFORE, RANK_WEEKS, RESULTS, SOURCES, type Result } from "./model";
import { EASE, Held, reduced, useTween } from "./motion";
import s from "./serp.module.css";

/*
 * Act two: the results page for the query, lifted off the workspace as a
 * sheet of its own (a plain, generic search engine: a query, an AI answer
 * with its sources, the results), with the workspace's rank tracker laid
 * over its edge. At first the site is on page two (the tracker reads 14 and
 * draws a flat line). It climbs into third: the result rises into place and
 * the two under it make room. Then the AI answer cites it: its source moves
 * to the head of the sources and the answer gains the sentence the
 * citation supports.
 */

const measure = (p: HTMLElement | null, l: HTMLElement | null) => {
  if (p && l) p.style.setProperty("--down", `${-Math.max(0, l.offsetTop - 8)}px`);
};

export function SearchAct({ serp }: { serp: 0 | 1 | 2 }) {
  const rows = serp === 0 ? RESULTS : [RESULTS[0], RESULTS[1], OURS, RESULTS[2], RESULTS[3]];
  const sources = serp === 2 ? [OUR_SOURCE, SOURCES[0], SOURCES[1]] : SOURCES;
  const list = useRef<HTMLOListElement>(null);
  const aside = useRef<HTMLOListElement>(null);
  const tops = useRef(new Map<string, number>());
  const page = useRef<HTMLDivElement>(null);

  /* The camera's stop on the way down: the first result just under the page's top edge. Read
     as each beat lands, so it follows the page as it is laid out then. */
  useLayoutEffect(() => {
    const on = () => measure(page.current, list.current);
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);

  /* Rows and sources move from where they were (FLIP); the newcomer rises into place. */
  useLayoutEffect(() => {
    measure(page.current, list.current);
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
      if (was === undefined) el.animate([{ transform: "translateY(40px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 460, easing: EASE, delay: 60 });
      else if (was !== now) el.animate([{ transform: `translateY(${was - now}px)` }, { transform: "none" }], { duration: 400, easing: EASE });
    }
  }, [serp]);

  return (
    <div className={s.act} data-serp={serp}>
      <div className={s.sheet}>
        <div ref={page} className={s.page}>
          <div className={s.head}>
            <div className={s.box}>
              <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">
                <circle cx="6.8" cy="6.8" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <path d="M10.3 10.3 14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <span className={s.q}>{QUERY}</span>
            </div>
          </div>
          <div className={s.body}>
            <section className={s.answer} aria-label="AI answer">
              <p className={s.answerHead}>AI answer</p>
              <div className={s.answerGrid}>
                <div className={s.answerText}>
                  {ANSWER.map((p) => (
                    <p key={p.slice(0, 12)}>{p}</p>
                  ))}
                  <p className={s.cited} data-on={serp === 2 ? "" : undefined} aria-hidden={serp === 2 ? undefined : true}>
                    {ANSWER_CITED}
                    <span className={s.chip}>
                      <span className={s.mark} style={{ background: OURS.tint }} aria-hidden="true">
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

      <Tracker serp={serp} />
    </div>
  );
}

function Row({ r }: { r: Result }) {
  const mine = r.id === "ours";
  return (
    <li className={s.row} data-row={r.id} data-mine={mine ? "" : undefined}>
      <span className={s.rowSite}>
        <span className={s.mark} style={{ background: r.tint }} aria-hidden="true">
          {r.mark}
        </span>
        <span className={s.rowSiteText}>
          <span className={s.rowName}>{r.site}</span>
          <span className={s.rowUrl}>
            {r.host} › {r.crumbs}
          </span>
        </span>
        {mine && <span className={s.tag}>Tracked</span>}
      </span>
      <p className={s.rowTitle}>{r.title}</p>
      <p className={s.rowSnippet}>{r.snippet}</p>
    </li>
  );
}

/** The workspace's rank card: the number and its page always read from the same tweened value. */
function Tracker({ serp }: { serp: 0 | 1 | 2 }) {
  const shown = Math.round(useTween(serp === 0 ? RANK_BEFORE : RANK_AFTER, 700, use(Held)));
  const where = shown > 10 ? "Page 2" : shown <= 3 ? "Page 1, top 3" : "Page 1";
  return (
    <div className={s.tracker} role="group" aria-label="Rank tracking" data-up={shown <= 10 ? "" : undefined}>
      <p className={s.tLabel}>Rank tracking</p>
      <p className={s.tQuery}>{QUERY}</p>
      <div className={s.tRank}>
        <span className={s.tPos}>{shown}</span>
        <span className={s.tPage}>
          <span>Position</span>
          <span>{where}</span>
        </span>
      </div>
      <Spark climbed={serp > 0} />
      <dl className={s.tRows}>
        <div>
          <dt>AI answer</dt>
          <dd data-on={serp === 2 ? "" : undefined}>{serp === 2 ? "Cited" : "Not cited"}</dd>
        </div>
        <div>
          <dt>Page</dt>
          <dd>/roof-replacement/cost</dd>
        </div>
      </dl>
    </div>
  );
}

/* The query's position by week: a flat line on page two, then the climb, drawn as it happens. */
const W = 200;
const H = 48;
const sx = (i: number) => (i / (RANK_WEEKS.length - 1)) * W;
const sy = (r: number) => 4 + ((r - 1) / 14) * (H - 8);
const FLAT = `M0 ${sy(RANK_BEFORE).toFixed(1)}H${W}`;
const CLIMB = RANK_WEEKS.map((r, i) => `${i ? "L" : "M"}${sx(i).toFixed(1)} ${sy(r).toFixed(1)}`).join("");

function Spark({ climbed }: { climbed: boolean }) {
  return (
    <svg className={s.spark} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" data-on={climbed ? "" : undefined}>
      <line x1="0" x2={W} y1={sy(10.5)} y2={sy(10.5)} className={s.sparkFold} />
      <path d={FLAT} className={s.sparkFlat} />
      <path d={CLIMB} pathLength={1} className={s.sparkLine} />
    </svg>
  );
}
