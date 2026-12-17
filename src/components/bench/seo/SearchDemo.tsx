"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AI_ANSWER, AI_ANSWER_BRIEF, CLIENT, MONTHS, QUERY, STEPS, VISITS, fmt, positionAt, resultsAt, sourcesAt, type Result, type Step } from "./model";
import s from "./search-demo.module.css";

/*
 * The /services/seo hero: a results page for one query, an organic traffic
 * chart and a three-step plan. Applying a step moves the firm's result up
 * the page, rewrites its snippet and, at the last step, adds it to the
 * sources of the AI answer; the chart redraws to match.
 *
 * Server-rendered at "before". The first step plays once when the frame is
 * seen; after that only the visitor moves it. Under reduced motion nothing
 * plays: the frame rests on the finished plan, and every step still works.
 */

const MOVE_MS = 450;
const EASE = "cubic-bezier(0.2, 0.7, 0.2, 1)";
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

export function SearchDemo({ id }: { id: string }) {
  const [step, setStep] = useState<Step>(0);
  const frame = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const tops = useRef(new Map<string, number>());
  const touched = useRef(false);

  /* The first step, once, when most of the frame is on screen. */
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    if (reduced()) {
      /* No sequence to watch: show where the plan ends, at once. */
      const raf = requestAnimationFrame(() => {
        if (!touched.current) setStep(3);
      });
      return () => cancelAnimationFrame(raf);
    }
    let timer: number | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        timer = window.setTimeout(() => {
          if (!touched.current) setStep((v) => (v === 0 ? 1 : v));
        }, 900);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  /* Rows change places in the document, then slide from where they were. */
  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    const next = new Map<string, number>();
    const still = reduced();
    for (const li of Array.from(el.children) as HTMLElement[]) {
      const key = li.dataset.row ?? "";
      const top = li.offsetTop;
      const was = tops.current.get(key);
      next.set(key, top);
      if (still || was === undefined || was === top) continue;
      for (const a of li.getAnimations()) a.cancel();
      li.animate([{ transform: `translateY(${was - top}px)` }, { transform: "translateY(0)" }], { duration: MOVE_MS, easing: EASE });
    }
    tops.current = next;
  }, [step]);

  const choose = useCallback((n: Step) => {
    touched.current = true;
    setStep((v) => (v === n ? ((n - 1) as Step) : n));
  }, []);
  const reset = useCallback(() => {
    touched.current = true;
    setStep(0);
  }, []);

  const results = resultsAt(step);
  const sources = sourcesAt(step);
  const cited = step === 3;
  const position = positionAt(step);
  const gained = VISITS[step][11] - VISITS[0][11];

  return (
    <div ref={frame} id={id} className={s.frame} role="group" aria-label={`Search results for “${QUERY}”, with organic traffic and an improvement plan`} data-step={step}>
      <div className={s.results}>
        <p className={s.query}>
          <svg width="15" height="15" viewBox="0 0 15 15" aria-hidden="true">
            <circle cx="6.5" cy="6.5" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <path d="M10 10l3.4 3.4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <span className="sr-only">Search: </span>
          <span className={s.queryText}>{QUERY}</span>
          <span className={s.where}>United Kingdom</span>
        </p>

        <div className={s.ai}>
          <p className={s.aiHead}>
            <span className={s.aiLabel}>AI answer</span>
            <span key={String(cited)} className={s.aiStatus} data-cited={cited ? "" : undefined}>
              {cited ? `Cites ${CLIENT}` : `${CLIENT} not cited`}
            </span>
          </p>
          <p className={s.aiText}>
            <span className={s.full}>{AI_ANSWER}</span>
            <span className={s.brief}>{AI_ANSWER_BRIEF}</span>
          </p>
          <ul className={s.sources} role="list" aria-label="Sources">
            {sources.map((src) => (
              <li key={src.id} className={s.source} data-mine={src.id === "client" ? "" : undefined}>
                <Mark name={src.site} mine={src.id === "client"} />
                {src.site}
              </li>
            ))}
          </ul>
        </div>

        <ol ref={list} className={s.list} aria-label="Results">
          {results.map((r, i) => (
            <Row key={r.id} r={r} rank={i + 1} />
          ))}
        </ol>
      </div>

      <Traffic step={step} gained={gained} />

      <div className={s.plan}>
        <p className={s.planHead}>
          <span>Improvement plan</span>
          <button type="button" className={s.reset} onClick={reset} disabled={step === 0}>
            Reset
          </button>
        </p>
        <ul className={s.steps} role="list">
          {STEPS.map((st, i) => {
            const n = (i + 1) as Step;
            const done = step >= n;
            return (
              <li key={st.label}>
                <button type="button" className={s.step} aria-pressed={done} data-next={step === i ? "" : undefined} onClick={() => choose(n)}>
                  <span className={s.tick} aria-hidden="true">
                    <svg width="10" height="10" viewBox="0 0 10 10">
                      <path d="M2 5.2l2.1 2.1L8 3.2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <span className={s.month} aria-hidden="true">
                    {MONTHS[st.month]}
                  </span>
                  <span className={s.stepText}>
                    <span className={s.stepLabel}>
                      <span className={s.long}>{st.label}</span>
                      <span className={s.short} aria-hidden="true">
                        {st.short}
                      </span>
                    </span>
                    <span className={s.stepNote}>
                      {st.note}
                      <span className={s.apply} aria-hidden="true">
                        Apply
                      </span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <p className="sr-only" role="status">
        {step === 0
          ? `Before any work: ${CLIENT} is result ${position} of ${results.length} and is not cited in the AI answer.`
          : `${STEPS[step - 1].label}: ${CLIENT} is result ${position} of ${results.length}${cited ? " and is cited in the AI answer" : ""}. Organic visits in December: ${fmt(VISITS[step][11])}.`}
      </p>
    </div>
  );
}

/** A site's mark: its initial in a small disc. */
function Mark({ name, mine }: { name: string; mine: boolean }) {
  return (
    <span className={s.mark} data-mine={mine ? "" : undefined} aria-hidden="true">
      {name.replace(/^The /, "").charAt(0)}
    </span>
  );
}

const marked = (text: string) => text.split("*").map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part));

function Row({ r, rank }: { r: Result; rank: number }) {
  const mine = r.id === "client";
  const up = mine ? positionAt(0) - rank : 0;
  return (
    <li className={s.row} data-row={r.id} data-mine={mine ? "" : undefined}>
      <span className={s.rank}>
        <span className="sr-only">Position </span>
        {rank}
        {up > 0 && (
          <span className={s.up}>
            <span aria-hidden="true">↑</span>
            <span className="sr-only">, up </span>
            {up}
          </span>
        )}
      </span>
      <div className={s.body}>
        <p className={s.site}>
          <Mark name={r.site} mine={mine} />
          <span className={s.siteName}>{r.site}</span>
          <span key={r.crumbs} className={s.url}>
            {r.host}
            {r.crumbs && <span className={s.full}> › {r.crumbs}</span>}
          </span>
          {mine && <span className={s.yours}>Your page</span>}
        </p>
        <p key={r.title} className={s.title}>
          {r.title}
        </p>
        <p key={r.snippet} className={s.snippet}>
          <span className={s.full}>{marked(r.snippet)}</span>
          <span className={s.brief}>{marked(r.brief)}</span>
        </p>
      </div>
    </li>
  );
}

/* ---- organic traffic -------------------------------------------------- */

const Y_MAX = 6000;
const Y_TICKS = [0, 2000, 4000, 6000];
const X_LABELS = [0, 3, 6, 9];

type Box = { w: number; h: number; l: number; r: number; t: number; b: number };
const FULL: Box = { w: 224, h: 214, l: 26, r: 6, t: 8, b: 22 };

function scale(box: Box) {
  const x = (i: number) => box.l + (i / 11) * (box.w - box.l - box.r);
  const y = (v: number) => box.t + (1 - v / Y_MAX) * (box.h - box.t - box.b);
  return { x, y };
}
const line = (vals: number[], box: Box) => {
  const { x, y } = scale(box);
  return vals.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
};
const between = (vals: number[], base: number[], box: Box) => {
  const { x, y } = scale(box);
  const back = base.map((v, i) => `L${x(i).toFixed(1)} ${y(v).toFixed(1)}`).reverse().join("");
  return `${line(vals, box)}${back}Z`;
};

/*
 * The phone's chart spans the frame, so its width is not known on the
 * server. The plot is drawn in a 1000-wide box stretched to fit (strokes
 * keep their weight); the end point and the labels are HTML, placed by the
 * same height scale, so nothing is distorted at any width.
 */
const WIDE: Box = { w: 1000, h: 60, l: 0, r: 0, t: 4, b: 2 };
const wideY = (v: number) => scale(WIDE).y(v);

/** The numbers on screen, eased from the last set to the next. */
function useTween(target: number[]) {
  const [vals, setVals] = useState(target);
  const shown = useRef(target);
  useEffect(() => {
    const from = shown.current;
    if (from === target) return;
    const ms = reduced() ? 0 : MOVE_MS + 150;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = ms ? Math.min(1, (now - t0) / ms) : 1;
      const k = ease(t);
      const next = t === 1 ? target : target.map((v, i) => from[i] + (v - from[i]) * k);
      shown.current = next;
      setVals(next);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return vals;
}

function Traffic({ step, gained }: { step: Step; gained: number }) {
  const vals = useTween(VISITS[step]);
  const base = VISITS[0];
  const now = vals[11];
  const full = scale(FULL);
  return (
    <div className={s.traffic}>
      <div className={s.trafficText}>
        <p className={s.trafficHead}>
          <span>
            Organic visits<span className={s.perMonth}> a month</span>
          </span>
          <span className={s.legend} aria-hidden="true">
            <i /> Before
          </span>
        </p>
        <p className={s.trafficValue}>
          <span className={s.value} aria-hidden="true">
            {fmt(now)}
          </span>
          <span className={s.gained} data-on={step > 0 ? "" : undefined} aria-hidden="true">
            +{fmt(Math.max(0, now - base[11]))}
            <span className={s.gainedWord}> gained</span>
          </span>
          <span className="sr-only">
            {fmt(VISITS[step][11])} in December{gained > 0 ? `, ${fmt(gained)} more than before` : ""}.
          </span>
        </p>
      </div>

      <svg className={s.chart} width={FULL.w} height={FULL.h} viewBox={`0 0 ${FULL.w} ${FULL.h}`} role="img" aria-label="Organic visits by month, January to December, against the year with nothing changed.">
        {Y_TICKS.map((v) => (
          <g key={v}>
            <line className={s.grid} x1={FULL.l} x2={FULL.w - FULL.r} y1={full.y(v)} y2={full.y(v)} />
            <text className={s.axis} x={FULL.l - 6} y={full.y(v) + 4} textAnchor="end">
              {v ? `${v / 1000}k` : "0"}
            </text>
          </g>
        ))}
        {X_LABELS.map((i) => (
          <text key={i} className={s.axis} x={full.x(i)} y={FULL.h - 4} textAnchor={i === 0 ? "start" : "middle"}>
            {MONTHS[i]}
          </text>
        ))}
        {STEPS.map((st, i) => (
          <line key={st.label} className={s.marker} data-on={step > i ? "" : undefined} x1={full.x(st.month)} x2={full.x(st.month)} y1={FULL.t} y2={full.y(0)} />
        ))}
        <path className={s.area} d={between(vals, base, FULL)} />
        <path className={s.before} d={line(base, FULL)} />
        <path className={s.line} d={line(vals, FULL)} />
        <circle className={s.dot} cx={full.x(11)} cy={full.y(now)} r="3" />
      </svg>

      <div className={s.wide} aria-hidden="true">
        <div className={s.widePlot} style={{ height: WIDE.h }}>
          <svg width="100%" height={WIDE.h} viewBox={`0 0 ${WIDE.w} ${WIDE.h}`} preserveAspectRatio="none">
            {[0, 3000, 6000].map((v) => (
              <line key={v} className={s.grid} x1={0} x2={WIDE.w} y1={wideY(v)} y2={wideY(v)} vectorEffect="non-scaling-stroke" />
            ))}
            <path className={s.area} d={between(vals, base, WIDE)} />
            <path className={s.before} d={line(base, WIDE)} vectorEffect="non-scaling-stroke" />
            <path className={s.line} d={line(vals, WIDE)} vectorEffect="non-scaling-stroke" />
          </svg>
          <span className={s.wideDot} style={{ top: wideY(now) }} />
          {[0, 3000, 6000].map((v) => (
            <span key={v} className={s.wideTick} style={{ top: wideY(v) }}>
              {v ? `${v / 1000}k` : "0"}
            </span>
          ))}
          <span className={s.wideLegend}>
            <i /> Before
          </span>
        </div>
        <p className={s.wideMonths}>
          <span>Jan</span>
          <span>Dec</span>
        </p>
      </div>
    </div>
  );
}
