"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type AnimationEvent } from "react";
import { AI_ANSWER, AI_ANSWER_BRIEF, CLIENT, MONTHS, QUERY, STEPS, STEP_EVENT, VISITS, fmt, positionAt, resultsAt, sourcesAt, type Result, type Step } from "./model";
import s from "./search-demo.module.css";

/*
 * The /services/seo hero: a search intelligence product for one tracked
 * query. A graphite shell holds two layers: the results page as the
 * searcher sees it (a light sheet, with the AI answer as its own surface)
 * and an instrument rail that reads it: position, the AI answer's sources,
 * organic visits, and the three-step plan.
 *
 * Applying a step lifts the firm's result past the ones above it, rewrites
 * its snippet, rolls the position, counts the visits to their new value and
 * redraws the line; at the last step the firm's mark travels from its
 * result into the answer's sources.
 *
 * Server-rendered at "before". The first step plays once when the frame is
 * seen; after that only the visitor moves it (or the plan further down the
 * page, through STEP_EVENT). Under reduced motion nothing plays: the frame
 * rests on the finished plan, and every step still works, at once.
 */

const MOVE_MS = 380;
const EASE = "cubic-bezier(0.2, 0.7, 0.2, 1)";
const LIFT = "0 14px 28px -12px rgb(20 22 28 / 0.35), 0 0 0 1px rgb(20 22 28 / 0.06)";
const FLAT = "0 0 0 0 rgb(20 22 28 / 0), 0 0 0 0 rgb(20 22 28 / 0)";
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

export function SearchDemo({ id }: { id: string }) {
  const [step, setStep] = useState<Step>(0);
  /* A step under the pointer, not yet applied: the chart sketches what it would do. */
  const [preview, setPreview] = useState<Step | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const tops = useRef(new Map<string, number>());
  const was = useRef<Step>(0);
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
        }, 800);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  /*
   * Desktop, with a mouse: the frame rests turned a little toward the copy
   * (CSS). While the pointer is elsewhere in the hero it follows it by a
   * degree or two, and the results sheet drifts a few pixels against the
   * turn, so the layers read as layers. Over the frame it squares up, so it
   * is flat to the eye while it is used. Set as custom properties; CSS eases
   * them. Nothing under reduced motion.
   */
  useEffect(() => {
    const el = frame.current;
    const hero = el?.closest("section");
    if (!el || !hero || reduced() || !window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1160px)").matches) return;
    let raf = 0;
    let x = 0;
    let y = 0;
    const apply = () => {
      raf = 0;
      const b = el.getBoundingClientRect();
      const inside = x >= b.left && x <= b.right && y >= b.top && y <= b.bottom;
      const dx = inside ? 0 : Math.max(-1, Math.min(1, (x - (b.left + b.width / 2)) / b.width));
      const dy = inside ? 0 : Math.max(-1, Math.min(1, (y - (b.top + b.height / 2)) / b.height));
      el.style.setProperty("--tilt-y", inside ? "0deg" : `${(-3 + dx * 2).toFixed(2)}deg`);
      el.style.setProperty("--tilt-x", inside ? "0deg" : `${(1.5 - dy * 1.4).toFixed(2)}deg`);
      el.style.setProperty("--drift-x", (-dx * 4).toFixed(2));
      el.style.setProperty("--drift-y", (-dy * 3).toFixed(2));
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const leave = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      for (const k of ["--tilt-x", "--tilt-y", "--drift-x", "--drift-y"]) el.style.removeProperty(k);
    };
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", leave);
    return () => {
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
    };
  }, []);

  /* The plan further down the page can show the step a finding belongs to. */
  useEffect(() => {
    const on = (e: Event) => {
      const n = Number((e as CustomEvent<number>).detail);
      if (n < 0 || n > 3) return;
      touched.current = true;
      setStep(n as Step);
    };
    window.addEventListener(STEP_EVENT, on);
    return () => window.removeEventListener(STEP_EVENT, on);
  }, []);

  /*
   * Rows change places in the document, then slide from where they were.
   * The firm's own result lifts off the page as it passes the others. At
   * the last step its mark travels from the result into the answer.
   */
  useLayoutEffect(() => {
    const el = list.current;
    const root = frame.current;
    if (!el || !root) return;
    const from = was.current;
    was.current = step;
    const next = new Map<string, number>();
    const still = reduced();
    for (const li of Array.from(el.children) as HTMLElement[]) {
      const key = li.dataset.row ?? "";
      const top = li.offsetTop;
      const before = tops.current.get(key);
      next.set(key, top);
      if (still || before === undefined || before === top) continue;
      for (const a of li.getAnimations()) a.cancel();
      const dy = before - top;
      if (key === "client") {
        li.animate(
          [
            { transform: `translateY(${dy}px) scale(1)`, boxShadow: FLAT },
            { transform: `translateY(${dy * 0.45}px) scale(1.02)`, boxShadow: LIFT, offset: 0.5 },
            { transform: "translateY(0) scale(1)", boxShadow: FLAT },
          ],
          { duration: MOVE_MS + 40, easing: EASE },
        );
      } else {
        li.animate([{ transform: `translateY(${dy}px)` }, { transform: "translateY(0)" }], { duration: MOVE_MS, easing: EASE });
      }
    }
    tops.current = next;

    /* What changed in the firm's result settles in rather than snapping. */
    if (!still && from !== step) {
      root.querySelectorAll<HTMLElement>("[data-row='client'] [data-changes]").forEach((n) =>
        n.animate([{ opacity: 0.2, transform: "translateY(2px)" }, { opacity: 1, transform: "none" }], { duration: 360, easing: EASE }),
      );
      root.querySelector<HTMLElement>("[data-status]")?.animate([{ opacity: 0, transform: "translateY(3px)" }, { opacity: 1, transform: "none" }], { duration: 260, delay: step === 3 ? 160 : 0, easing: EASE, fill: "backwards" });
    }

    if (!still && step === 3 && from < 3) {
      const chip = root.querySelector<HTMLElement>("[data-source='client']");
      const mark = root.querySelector<HTMLElement>("[data-row='client'] [data-mark]");
      if (chip && mark) {
        const a = chip.getBoundingClientRect();
        const b = mark.getBoundingClientRect();
        if (a.width && b.width) {
          chip.animate(
            [
              { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px)`, clipPath: `inset(0 ${a.width - b.width}px 0 0 round 999px)`, opacity: 1 },
              { transform: "translate(0, 0)", clipPath: "inset(0 0 0 0 round 999px)", opacity: 1 },
            ],
            { duration: MOVE_MS, easing: EASE },
          );
        }
      }
    }
  }, [step]);

  /* A step always goes to that step: pressing one already done keeps it. Only Reset undoes. */
  const choose = useCallback((n: Step) => {
    touched.current = true;
    setStep(n);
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
    <div ref={frame} id={id} className={s.frame} onAnimationEnd={retire} role="group" aria-label={`Search visibility for “${QUERY}”: the results page, organic traffic and an improvement plan`} data-step={step}>
      <div className={s.bar}>
        <span className={s.client}>
          <Mark name={CLIENT} mine />
          <span className={s.clientName}>{CLIENT}</span>
          <span className={s.view}>Search visibility</span>
        </span>
        <p className={s.query}>
          <svg width="14" height="14" viewBox="0 0 15 15" aria-hidden="true">
            <circle cx="6.5" cy="6.5" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <path d="M10 10l3.4 3.4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <span className="sr-only">Search: </span>
          <span className={s.queryText}>{QUERY}</span>
          <span className={s.where}>United Kingdom</span>
        </p>
      </div>

      <div className={s.sheet}>
        <div className={s.ai}>
          <p className={s.aiHead}>
            <span className={s.aiLabel}>
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                <path d="M6 .8l1.2 3.4L10.6 5.4 7.2 6.6 6 10 4.8 6.6 1.4 5.4l3.4-1.2z" fill="currentColor" />
              </svg>
              AI answer
            </span>
            <span className={s.aiStatus} data-status="" data-cited={cited ? "" : undefined}>
              {cited ? `Cites ${CLIENT}` : `${CLIENT} not cited`}
            </span>
          </p>
          <p className={s.aiText}>
            <span className={s.full}>{AI_ANSWER}</span>
            <span className={s.brief}>{AI_ANSWER_BRIEF}</span>
          </p>
          <ul className={s.sources} role="list" aria-label="Sources">
            {sources.map((src) => (
              <li key={src.id} className={s.source} data-source={src.id} data-mine={src.id === "client" ? "" : undefined}>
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

      <div className={s.rail}>
        <div className={s.cells}>
          <div className={s.cell}>
            <p className={s.cellLabel}>Position</p>
            <p className={s.cellValue}>
              <Roll value={position} />
              <span className={s.delta} data-on={position < 4 ? "" : undefined}>
                <span aria-hidden="true">↑</span>
                {Math.max(1, 4 - position)}
              </span>
            </p>
          </div>
          <div className={s.cell}>
            <p className={s.cellLabel}>Answer sources</p>
            <p className={s.cellValue}>
              <Roll value={cited ? 1 : 0} />
              <span className={s.of}>of {sources.length}</span>
            </p>
            <span className={s.meter} aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <i key={i} data-on={i < sources.length ? "" : undefined} data-mine={cited && i === 2 ? "" : undefined} />
              ))}
            </span>
          </div>
        </div>

        <Traffic step={step} gained={gained} preview={preview !== null && preview > step ? preview : null} />

        <div className={s.plan}>
          <p className={s.planHead}>
            <span>Plan</span>
            <button type="button" className={s.reset} onClick={reset} disabled={step === 0}>
              Reset
            </button>
          </p>
          <ul className={s.steps} role="list" style={{ ["--done" as string]: step <= 1 ? 0 : (step - 1) / 2 }}>
            {STEPS.map((st, i) => {
              const n = (i + 1) as Step;
              const done = step >= n;
              return (
                <li key={st.label}>
                  <button type="button" className={s.step} aria-pressed={done} data-next={step === i ? "" : undefined} onClick={() => choose(n)} onPointerEnter={(e) => e.pointerType === "mouse" && setPreview(n)} onPointerLeave={() => setPreview(null)}>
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
                      <span className={s.stepNote}>{st.note}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <p className="sr-only" role="status">
        {step === 0
          ? `Before any work: ${CLIENT} is result ${position} of ${results.length} and is not cited in the AI answer.`
          : `${STEPS[step - 1].label}: ${CLIENT} is result ${position} of ${results.length}${cited ? " and is cited in the AI answer" : ""}. Organic visits in December: ${fmt(VISITS[step][11])}.`}
      </p>
    </div>
  );
}

/*
 * The frame's arrival is CSS, so it is there on the first paint. Once a part
 * has arrived its animation is retired: a finished CSS animation can replay
 * when the page is captured whole, and nothing should keep a layer for it.
 */
const retire = (e: AnimationEvent<HTMLDivElement>) => {
  (e.target as HTMLElement).style.animation = "none";
};

/** A number that rolls to its new value: the new figure comes up from below. */
function Roll({ value }: { value: number }) {
  const el = useRef<HTMLSpanElement>(null);
  const last = useRef(value);
  useLayoutEffect(() => {
    if (last.current === value) return;
    last.current = value;
    if (reduced()) return;
    el.current?.animate([{ transform: "translateY(65%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 340, easing: EASE });
  }, [value]);
  return (
    <span className={s.roll} aria-hidden="true">
      <span ref={el} className={s.rollIn}>
        {value}
      </span>
    </span>
  );
}

/** A site's mark: its initial in a small disc. */
function Mark({ name, mine }: { name: string; mine: boolean }) {
  return (
    <span className={s.mark} data-mark="" data-mine={mine ? "" : undefined} aria-hidden="true">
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
          <span className={s.url} data-changes="">
            {r.host}
            {r.crumbs && <span className={s.full}> › {r.crumbs}</span>}
          </span>
          {mine && <span className={s.yours}>Your page</span>}
        </p>
        <p className={s.title} data-changes="">
          {r.title}
        </p>
        <p className={s.snippet} data-changes="">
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

type Box = { w: number; h: number; l: number; r: number; t: number; b: number };
const FULL: Box = { w: 224, h: 132, l: 24, r: 4, t: 6, b: 20 };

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

/*
 * The numbers on screen, eased from what is shown now to the next set. The
 * clock starts on the first frame and progress is held to 0..1: a frame
 * stamped before the start would otherwise ease backwards, past the value
 * on screen, before turning (1,960 up to 2,145, then down to 1,180).
 */
function useTween(target: number[]) {
  const [vals, setVals] = useState(target);
  const shown = useRef(target);
  useEffect(() => {
    const from = shown.current;
    if (from === target) return;
    const ms = reduced() ? 0 : MOVE_MS + 60;
    let t0 = -1;
    let raf = 0;
    const tick = (now: number) => {
      if (t0 < 0) t0 = now;
      const t = ms ? Math.min(1, Math.max(0, (now - t0) / ms)) : 1;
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

function Traffic({ step, gained, preview }: { step: Step; gained: number; preview: Step | null }) {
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
          </span>
          <span className="sr-only">
            {fmt(VISITS[step][11])} in December{gained > 0 ? `, ${fmt(gained)} more than before` : ""}.
          </span>
        </p>
      </div>

      <svg className={s.chart} width="100%" viewBox={`0 0 ${FULL.w} ${FULL.h}`} role="img" aria-label="Organic visits by month, January to December, against the year with nothing changed.">
        {Y_TICKS.map((v) => (
          <g key={v}>
            <line className={s.grid} x1={FULL.l} x2={FULL.w - FULL.r} y1={full.y(v)} y2={full.y(v)} />
            <text className={s.axis} x={FULL.l - 6} y={full.y(v) + 4} textAnchor="end">
              {v ? `${v / 1000}k` : "0"}
            </text>
          </g>
        ))}
        {STEPS.map((st, i) => (
          <line key={st.label} className={s.marker} data-on={step > i ? "" : undefined} x1={full.x(st.month)} x2={full.x(st.month)} y1={FULL.t} y2={full.y(0)} />
        ))}
        {MONTHS.map((m, i) => (
          <text key={m} className={s.monthTick} x={full.x(i)} y={FULL.h - 4} textAnchor="middle" data-on={STEPS.some((st, k) => st.month === i && step > k) ? "" : undefined}>
            {m.charAt(0)}
          </text>
        ))}
        <path className={s.area} d={between(vals, base, FULL)} />
        <path className={s.ghost} data-on={preview ? "" : undefined} d={line(VISITS[preview ?? step], FULL)} />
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
