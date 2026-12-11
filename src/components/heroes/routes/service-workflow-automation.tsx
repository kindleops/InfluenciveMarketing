"use client";

import { useState, type CSSProperties } from "react";
import { HeroCrumbs } from "@/components/landing/Landing";
import { Button } from "@/components/ui/Button";
import type { HeroData } from "../types";
import s from "./service-workflow-automation.module.css";

/*
 * A process-map editor, open on an example order-to-invoice process. The
 * visitor automates the bottleneck and the map redraws: steps move into the
 * systems lane, two manual steps disappear, and the counts are recomputed
 * from the map itself rather than written in.
 */

const LANES = ["Customer", "Sales", "Finance", "Systems"];
const PEOPLE = new Set([1, 2]);
type Step = {
  id: string;
  lane: number;
  col: number;
  text: string;
  auto?: boolean;
};
const AS_IS: Step[] = [
  { id: "sign", lane: 0, col: 0, text: "Signs order\nform" },
  { id: "won", lane: 1, col: 1, text: "Emails PDF\nto finance" },
  { id: "sync", lane: 2, col: 2, text: "Re-keys order\ninto accounts" },
  { id: "chase", lane: 2, col: 3, text: "Chases sales\nfor PO number" },
  { id: "reply", lane: 1, col: 4, text: "Replies\nwith PO" },
  { id: "draft", lane: 2, col: 5, text: "Creates\ninvoice" },
  { id: "send", lane: 2, col: 6, text: "Emails\ninvoice" },
  { id: "recv", lane: 0, col: 7, text: "Receives\ninvoice" },
];
const TO_BE: Step[] = [
  { id: "sign", lane: 0, col: 0, text: "Signs order\nform" },
  { id: "won", lane: 1, col: 1, text: "Marks deal\nwon in CRM" },
  {
    id: "sync",
    lane: 3,
    col: 2,
    text: "Order synced,\nPO checked",
    auto: true,
  },
  { id: "draft", lane: 3, col: 3, text: "Invoice\ndrafted", auto: true },
  { id: "approve", lane: 2, col: 4, text: "Approves\ninvoice" },
  { id: "send", lane: 3, col: 5, text: "Sends invoice,\nlogs it", auto: true },
  { id: "recv", lane: 0, col: 6, text: "Receives\ninvoice" },
];
const ALL_IDS = [
  "sign",
  "won",
  "sync",
  "chase",
  "reply",
  "draft",
  "approve",
  "send",
  "recv",
];
const BOTTLENECK = "sync";

const L = {
  d: {
    W: 1100,
    H: 480,
    box: [106, 54],
    at: (lane: number, col: number) => [122 + col * 122, lane * 120 + 33],
  },
  m: {
    W: 360,
    H: 488,
    box: [82, 46],
    at: (lane: number, col: number) => [lane * 90 + 4, 40 + col * 56],
  },
} as const;
type LK = keyof typeof L;

function counts(map: Step[]) {
  let hand = 0;
  for (let k = 1; k < map.length; k++)
    if (map[k].lane !== map[k - 1].lane && PEOPLE.has(map[k].lane)) hand++;
  return {
    steps: map.length,
    hand,
    manual: map.filter((x) => PEOPLE.has(x.lane)).length,
  };
}
const BEFORE = counts(AS_IS);

function edge(k: LK, a: Step, b: Step) {
  const { box, at } = L[k];
  const [ax, ay] = at(a.lane, a.col);
  const [bx, by] = at(b.lane, b.col);
  if (k === "d") {
    const [x1, y1, x2, y2] = [
      ax + box[0],
      ay + box[1] / 2,
      bx - 6,
      by + box[1] / 2,
    ];
    const xm = (x1 + x2 + 6) / 2;
    return y1 === y2 ? `M${x1} ${y1}H${x2}` : `M${x1} ${y1}H${xm}V${y2}H${x2}`;
  }
  const [x1, y1, x2, y2] = [
    ax + box[0] / 2,
    ay + box[1],
    bx + box[0] / 2,
    by - 5,
  ];
  const ym = (y1 + y2 + 5) / 2;
  return x1 === x2 ? `M${x1} ${y1}V${y2}` : `M${x1} ${y1}V${ym}H${x2}V${y2}`;
}

function Canvas({ k, map, onFix }: { k: LK; map: Step[]; onFix: () => void }) {
  const { W, H, box, at } = L[k];
  const byId = new Map(map.map((x) => [x.id, x]));
  const fixed = map === TO_BE;
  return (
    <svg
      className={`${s.svg} ${s[k]}`}
      viewBox={`0 0 ${W} ${H}`}
      aria-hidden="true"
    >
      <defs>
        <marker
          id={`wf-ar-${k}`}
          viewBox="0 0 8 8"
          refX="7"
          refY="4"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M0 0L8 4L0 8z" fill="#4a4e56" />
        </marker>
        <marker
          id={`wf-ah-${k}`}
          viewBox="0 0 8 8"
          refX="7"
          refY="4"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M0 0L8 4L0 8z" fill="#b4440f" />
        </marker>
      </defs>
      {LANES.map((name, n) =>
        k === "d" ? (
          <g key={name} className={s.laneG} data-sys={n === 3 || undefined}>
            <rect x="0" y={n * 120} width={W} height="120" />
            <text x="18" y={n * 120 + 64}>
              {name}
            </text>
          </g>
        ) : (
          <g key={name} className={s.laneG} data-sys={n === 3 || undefined}>
            <rect x={n * 90} y="0" width="90" height={H} />
            <text x={n * 90 + 45} y="22" textAnchor="middle">
              {name}
            </text>
          </g>
        ),
      )}
      <g key={fixed ? "to" : "as"} className={s.edges}>
        {map.slice(1).map((b, n) => {
          const hand = b.lane !== map[n].lane && PEOPLE.has(b.lane);
          return (
            <path
              key={b.id}
              d={edge(k, map[n], b)}
              data-hand={hand || undefined}
              markerEnd={`url(#wf-${hand ? "ah" : "ar"}-${k})`}
            />
          );
        })}
      </g>
      {ALL_IDS.map((id) => {
        const st = byId.get(id);
        const last =
          st ??
          AS_IS.find((x) => x.id === id) ??
          TO_BE.find((x) => x.id === id)!;
        const [x, y] = at(last.lane, last.col);
        const neck = id === BOTTLENECK && !fixed;
        return (
          <g
            key={id}
            className={s.step}
            style={{ transform: `translate(${x}px, ${y}px)` } as CSSProperties}
            data-on={!!st || undefined}
            data-auto={st?.auto || undefined}
            data-neck={neck || undefined}
            onClick={neck ? onFix : undefined}
          >
            <rect width={box[0]} height={box[1]} rx="5" />
            <text x="9" y={k === "d" ? 22 : 18}>
              {last.text.split("\n").map((t, n) => (
                <tspan key={n} x="9" dy={n ? (k === "d" ? 15 : 13) : 0}>
                  {t}
                </tspan>
              ))}
            </text>
            {st?.auto && (
              <text
                className={s.autoTag}
                x={box[0] - 8}
                y={k === "d" ? box[1] - 7 : box[1] - 5}
                textAnchor="end"
              >
                auto
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export default function Hero({ data }: { data: HeroData }) {
  const [fixed, setFixed] = useState(false);
  const map = fixed ? TO_BE : AS_IS;
  const now = counts(map);
  const rows: [string, number, number][] = [
    ["Steps", BEFORE.steps, now.steps],
    ["Handoffs to a person", BEFORE.hand, now.hand],
    ["Manual steps", BEFORE.manual, now.manual],
  ];

  return (
    <section aria-labelledby="page-title" className={s.hero}>
      <div className={s.window} data-fixed={fixed || undefined}>
        <header className={s.bar}>
          <div className={s.barTop}>
            <HeroCrumbs crumbs={data.crumbs} className={s.crumbs} />
            <p className={s.file}>
              order-to-invoice.flow <span>Example process · illustrative</span>
            </p>
          </div>
          <div className={s.barMain}>
            <h1 id="page-title" className={s.title}>
              <span className={s.l1}>{data.title[0]}</span>{" "}
              <span className={s.l2}>{data.title[1]}</span>
            </h1>
            <div className={s.cta}>
              {data.secondary && (
                <Button href={data.secondary.href} variant="secondary">
                  {data.secondary.label}
                </Button>
              )}
              <Button href={data.primary.href} arrow>
                {data.primary.label}
              </Button>
            </div>
          </div>
        </header>

        <div className={s.tabs}>
          <span className={s.tabsLabel}>View</span>
          <button
            type="button"
            aria-pressed={!fixed}
            onClick={() => setFixed(false)}
          >
            As it runs today
          </button>
          <button
            type="button"
            aria-pressed={fixed}
            onClick={() => setFixed(true)}
          >
            Automated
          </button>
          <p className={s.hint} aria-live="polite">
            {fixed
              ? "Re-keying and emailing run in the systems lane. Chasing is gone: the PO is checked on entry."
              : "Finance re-keys every order by hand. Click the bottleneck to automate it."}
          </p>
        </div>

        <div className={s.body}>
          <div className={s.canvas}>
            <div className={s.map}>
              <Canvas k="d" map={map} onFix={() => setFixed(true)} />
              <Canvas k="m" map={map} onFix={() => setFixed(true)} />
              {!fixed && (
                <>
                  <span className={s.neckTag} aria-hidden="true">
                    Bottleneck · queue builds here
                  </span>
                  <button
                    type="button"
                    className={s.fix}
                    onClick={() => setFixed(true)}
                  >
                    Automate<span className={s.fixMore}> this step</span>
                  </button>
                </>
              )}
            </div>
            <p className={s.legend} aria-hidden="true">
              <span className={s.lgFlow}>flow</span>
              <span className={s.lgHand}>handoff to a person</span>
              <span className={s.lgAuto}>runs in a system</span>
            </p>
          </div>

          <aside className={s.side} aria-label="About this map">
            <p className={s.k}>About this map</p>
            <p className={s.lead}>{data.lead}</p>
            <dl className={s.metrics}>
              {rows.map(([label, was, is]) => (
                <div key={label} data-changed={was !== is || undefined}>
                  <dt>{label}</dt>
                  <dd>
                    <b>{is}</b>
                    {was !== is && <span>was {was}</span>}
                  </dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </div>
    </section>
  );
}
