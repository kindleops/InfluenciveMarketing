"use client";

import { useEffect, useRef, useState } from "react";
import { StoryGolden, StoryPink, StoryStill } from "./artwork";
import h from "./how.module.css";

/*
 * "How it runs" on /services/paid-media: the three moments of an engagement
 * beside Hesper's story ad as its three cuts lie on the studio lightbox.
 * Choosing a moment marks the cuts it concerns in grease pencil and turns
 * the slip under them to that moment's figures: the first cut as found, the
 * two recuts tested against each other, the winner's budget moved.
 *
 * The figures agree with the hero board: the first cut at $46.90 a purchase
 * in week 1, the golden-hour cut at $26.30 by week 6, its budget $160 a day
 * in week 3 and $520 in week 6.
 *
 * The lightbox comes on and the prints are laid on it the first time the
 * section is seen. Without scripting or with reduced motion it is lit and
 * marked from the first frame.
 */

type Step = { when: string; title: string; body: string };

const CUTS = [
  { id: "a", name: "Cut A", Art: StoryStill },
  { id: "b", name: "Cut B", Art: StoryPink },
  { id: "c", name: "Cut C", Art: StoryGolden },
] as const;

/** Which cuts each moment marks, and its slip: label and figure pairs. */
const MOMENTS: { marks: string[]; slip: [string, string][] }[] = [
  { marks: ["a"], slip: [["Cut A, the platform’s count", "$31.20 a purchase"], ["Cut A, your orders", "$46.90 a purchase"]] },
  { marks: ["b", "c"], slip: [["Cut B, tested", "$41.10 a purchase"], ["Cut C, tested", "$26.30 a purchase"]] },
  { marks: ["c"], slip: [["Cut C, week 3", "$160 a day"], ["Cut C, week 6", "$520 a day"]] },
];

export function HowItRuns({ steps }: { steps: Step[] }) {
  const [at, setAt] = useState(0);
  const [lit, setLit] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    // Reduced motion: the stylesheet shows the box lit and marked; nothing to play.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        setLit(true);
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const now = MOMENTS[at]!;

  return (
    <div className={h.spread}>
      <div className={h.text}>
        <h2 id="how-title" className={h.h2}>
          How it runs
        </h2>
        <ol className={h.steps}>
          {steps.map((s, i) => (
            <li key={s.title} data-on={i === at ? "" : undefined}>
              <span className={h.when}>{s.when}</span>
              <h3 className={h.h3}>
                <button type="button" aria-pressed={i === at} onClick={() => setAt(i)}>
                  {s.title}
                </button>
              </h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
      </div>

      <div ref={box} className={h.box} data-lit={lit ? "" : undefined} data-at={at}>
        <div className={h.surface}>
          <div className={h.prints} aria-hidden="true">
            {CUTS.map(({ id, name, Art }, i) => {
              const marked = now.marks.includes(id);
              return (
                <div
                  key={id}
                  className={h.print}
                  data-cut={id}
                  data-marked={marked ? "" : undefined}
                  onClick={() => setAt(i)}
                  style={{ ["--n" as string]: i }}
                >
                  <div className={h.mount}>
                    <div className={h.film}>
                      <Art uid={`how-${id}`} />
                    </div>
                    <span className={h.name}>{name}</span>
                  </div>
                  <svg className={h.ring} viewBox="0 0 60 110" preserveAspectRatio="none" aria-hidden="true">
                    <path pathLength={1} d="M9 6C26 0 50 1 56 12C61 26 60 82 55 98C49 110 13 110 5 98C-1 84 0 30 3 14C6 7 15 3 24 3" />
                  </svg>
                </div>
              );
            })}
          </div>
          <dl className={h.slip} aria-live="polite">
            {now.slip.map(([k, v]) => (
              <div key={`${at}-${v}`}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
