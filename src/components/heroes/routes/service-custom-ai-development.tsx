"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Button } from "@/components/ui/Button";
import { useMediaQuery } from "@/lib/useMediaQuery";
import type { HeroData } from "../types";
import s from "./service-custom-ai-development.module.css";

/*
 * A retrieval pipeline drawn as a lab bench: documents become chunks, chunks
 * become an index, a query retrieves and reranks, and the answer passes an
 * evaluation gate before anyone sees it. A second query is not covered by the
 * documents, so the right result is a refusal. All values are examples.
 */

const DOCS = [
  { name: "refund-policy.pdf", meta: "12 pp", n: 10 },
  { name: "supplier-terms.docx", meta: "31 pp", n: 8 },
  { name: "support-handbook.md", meta: "4.2k words", n: 6 },
];
const DOC_OF = DOCS.flatMap((d, k) => Array.from({ length: d.n }, () => k));
// Fixed positions of the 24 chunk vectors in a 100 x 60 projection.
const DOTS: [number, number][] = [
  [12, 14],
  [22, 40],
  [31, 9],
  [70, 22],
  [48, 52],
  [8, 33],
  [64, 30],
  [39, 25],
  [74, 44],
  [58, 17],
  [17, 52],
  [61, 21],
  [86, 13],
  [28, 30],
  [92, 38],
  [80, 52],
  [44, 6],
  [6, 6],
  [72, 31],
  [35, 46],
  [52, 34],
  [90, 54],
  [24, 20],
  [58, 47],
];

type Q = {
  id: "a" | "b";
  tab: string;
  text: string;
  at: [number, number];
  hits: [number, number][];
  rerank: [number, number, string][];
  answer: string;
  checks: [string, string][];
  verdict: string;
};
const QUERIES: Q[] = [
  {
    id: "a",
    tab: "In the documents",
    text: "Is a damaged item refundable after 30 days?",
    at: [67, 26],
    hits: [
      [6, 0.82],
      [11, 0.79],
      [3, 0.74],
      [18, 0.71],
      [9, 0.66],
      [20, 0.61],
    ],
    rerank: [
      [11, 0.94, "↑1"],
      [6, 0.88, "↓1"],
      [18, 0.77, "↑1"],
    ],
    answer: "Yes, up to 60 days after delivery when reported with a photo [c12]. After 60 days it becomes a repair, not a refund [c07].",
    checks: [
      ["Grounded in sources", "0.96"],
      ["Citations resolve", "2 of 2"],
      ["Matches policy owner", "yes"],
    ],
    verdict: "Pass · can ship",
  },
  {
    id: "b",
    tab: "Not in the documents",
    text: "What did the supplier pay last year?",
    at: [40, 40],
    hits: [
      [19, 0.31],
      [4, 0.28],
      [13, 0.24],
    ],
    rerank: [],
    answer: "The documents don’t say. I won’t guess a figure; this goes to a person in finance.",
    checks: [
      ["Nothing above threshold", "0.55"],
      ["No invented figures", "yes"],
      ["Handed to a person", "yes"],
    ],
    verdict: "Pass · refused correctly",
  },
];
const STAGES = ["Documents", "Chunks", "Index", "Retrieve", "Rerank", "Answer", "Eval gate"];
const id = (n: number) => `c${String(n + 1).padStart(2, "0")}`;

export default function Hero({ data }: { data: HeroData }) {
  const [qi, setQi] = useState(0);
  // The server renders the finished bench (reduced = true); with motion allowed the sweep starts from 0.
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)", true);
  const [sweep, setP] = useState<number | null>(null);
  const [inView, setInView] = useState(false);
  const root = useRef<HTMLElement>(null);
  const p = reduced ? STAGES.length : (sweep ?? 0);
  const q = QUERIES[qi];
  const hit = new Map(q.hits);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), {
      threshold: 0.25,
    });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  // One sweep through the stages, then the bench holds its result.
  useEffect(() => {
    if (reduced || !inView || p >= STAGES.length) return;
    const t = window.setTimeout(() => setP(p + 1), p === 0 ? 500 : 820);
    return () => window.clearTimeout(t);
  }, [p, inView, reduced]);

  const pick = (n: number) => {
    setQi(n);
    if (!reduced) setP(2);
  };
  const st = (k: number) => (k < p ? "done" : k === p ? "now" : "wait");

  return (
    <section ref={root} aria-labelledby="page-title" className={s.hero}>
      <div className={s.head}>
        <HeroCrumbs crumbs={data.crumbs} className={s.crumbs} />
        <p className={s.spec}>Bench 07 · retrieval pipeline · example data</p>

        <dl className={s.rail}>
          <div>
            <dt>Discipline</dt>
            <dd>{data.name}</dd>
          </div>
          {data.facts?.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>

        <h1 id="page-title" className={s.title}>
          <span className={s.l1}>{data.title[0]}</span> <span className={s.l2}>{data.title[1]}</span>
        </h1>
        <p className={s.lead}>{data.lead}</p>
        <div className={s.cta}>
          <Button href={data.primary.href} arrow>
            {data.primary.label}
          </Button>
          {data.secondary && (
            <Button href={data.secondary.href} variant="secondary">
              {data.secondary.label}
            </Button>
          )}
        </div>
      </div>

      <div className={s.band} role="group" aria-label="Illustrative retrieval pipeline with example data">
        <div className={s.query}>
          <p className={s.qtext}>
            <span>Query</span>“{q.text}”
          </p>
          <div className={s.tabs}>
            {QUERIES.map((x, n) => (
              <button key={x.id} type="button" aria-pressed={n === qi} onClick={() => pick(n)}>
                {x.tab}
              </button>
            ))}
          </div>
        </div>

        <ol className={s.stages}>
          <li data-s={st(0)}>
            <p className={s.sh}>
              <span>01</span>
              {STAGES[0]}
            </p>
            <ul className={s.docs}>
              {DOCS.map((d) => (
                <li key={d.name}>
                  <span>{d.name}</span>
                  <em>{d.meta}</em>
                </li>
              ))}
            </ul>
          </li>

          <li data-s={st(1)}>
            <p className={s.sh}>
              <span>02</span>
              {STAGES[1]}
            </p>
            <div className={s.chunks} aria-hidden="true">
              {DOC_OF.map((d, n) => (
                <i key={n} data-doc={d} data-hit={hit.has(n) || undefined} style={{ "--n": n } as CSSProperties} />
              ))}
            </div>
            <p className={s.note}>24 chunks · ~400 tokens each</p>
          </li>

          <li data-s={st(2)}>
            <p className={s.sh}>
              <span>03</span>
              {STAGES[2]}
            </p>
            <svg className={s.space} viewBox="0 0 100 60" aria-hidden="true">
              <circle cx={q.at[0]} cy={q.at[1]} r={qi === 0 ? 15 : 9} className={s.radius} />
              {DOTS.map(([x, y], n) => (
                <circle key={n} cx={x} cy={y} r={hit.has(n) ? 2.4 : 1.6} data-hit={hit.has(n) || undefined} data-doc={DOC_OF[n]} />
              ))}
              <path d={`M${q.at[0] - 3} ${q.at[1]}h6M${q.at[0]} ${q.at[1] - 3}v6`} className={s.qmark} />
            </svg>
            <p className={s.note}>query vector · nearest neighbours</p>
          </li>

          <li data-s={st(3)}>
            <p className={s.sh}>
              <span>04</span>
              {STAGES[3]}
            </p>
            <ul className={s.bars}>
              {q.hits.map(([n, v]) => (
                <li key={n} data-low={v < 0.55 || undefined}>
                  <code>{id(n)}</code>
                  <i style={{ "--v": v } as CSSProperties} />
                  <span>{v.toFixed(2)}</span>
                </li>
              ))}
            </ul>
          </li>

          <li data-s={st(4)}>
            <p className={s.sh}>
              <span>05</span>
              {STAGES[4]}
            </p>
            {q.rerank.length ? (
              <ol className={s.rank}>
                {q.rerank.map(([n, v, move], k) => (
                  <li key={n}>
                    <span>{k + 1}</span>
                    <code>{id(n)}</code>
                    <em>{move}</em>
                    <span>{v.toFixed(2)}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className={s.empty}>Nothing clears the 0.55 threshold. No context is passed on.</p>
            )}
          </li>

          <li data-s={st(5)} className={s.answerCol}>
            <p className={s.sh}>
              <span>06</span>
              {STAGES[5]}
            </p>
            <p className={s.answer}>
              {q.answer.split(/(\[c\d+\])/).map((t, k) =>
                /^\[c\d+\]$/.test(t) ? (
                  <sup key={k} className={s.cite}>
                    {t.slice(1, -1)}
                  </sup>
                ) : (
                  t
                ),
              )}
            </p>
          </li>

          <li data-s={st(6)} className={s.gateCol}>
            <p className={s.sh}>
              <span>07</span>
              {STAGES[6]}
            </p>
            <ul className={s.checks}>
              {q.checks.map(([k, v]) => (
                <li key={k}>
                  <span>{k}</span>
                  <b>{v}</b>
                </li>
              ))}
            </ul>
            <p className={s.verdict}>{q.verdict}</p>
          </li>
        </ol>
      </div>
    </section>
  );
}
