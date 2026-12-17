"use client";

import type { CSSProperties } from "react";
import { brand } from "@/config/brand";
import { Film, type ActDef } from "../Film";
import s from "./demo.module.css";

/*
 * /services/custom-ai-development hero: an instrument maker's service
 * assistant, from question to model choice. Three acts:
 *
 *   Ask        a technician's question: passages retrieved from the
 *              manuals, two withheld by permission, an answer that cites
 *              the ones it used.
 *   Evaluate   three setups on the same 120 real questions: correct,
 *              grounded, refuses when unsure, speed and cost. The small
 *              model with retrieval is chosen.
 *   Fine-tune  for one narrow job (sorting tickets into 14 categories) a
 *              small model is fine-tuned: the loss curves, the checkpoint
 *              kept, and its score against the base model.
 */

const PASSAGES = [
  { doc: "WR-400 Service Manual", where: "§7.3 Sample chamber", text: "Tighten the lid bolts in a cross pattern to 4.5 N·m. Do not exceed 5 N·m.", score: 0.91, locked: false },
  { doc: "Field Bulletin FB-112", where: "Lid seal revision", text: "From serial 4400 on, use the gray seal; torque is unchanged.", score: 0.84, locked: false },
  { doc: "Engineering change ECO-2291", where: "Draft", text: "Proposed torque change under review.", score: 0.8, locked: true },
  { doc: "Supplier quote, bolts", where: "Purchasing", text: "Pricing for M5 stainless bolts.", score: 0.62, locked: true },
];

const SETUPS = [
  { name: "Small model + retrieval", correct: 108, grounded: 116, refuses: 14, p95: 1.4, cost: 0.9, pick: true },
  { name: "Large model + retrieval", correct: 111, grounded: 117, refuses: 15, p95: 3.8, cost: 7.2, pick: false },
  { name: "Fine-tuned, no retrieval", correct: 86, grounded: 0, refuses: 4, p95: 0.9, cost: 0.6, pick: false },
];
const METRICS = [
  { key: "correct", label: "Correct", of: 120, fmt: (v: number) => `${v}`, best: "high" },
  { key: "grounded", label: "Cites a source", of: 120, fmt: (v: number) => `${v}`, best: "high" },
  { key: "refuses", label: "Says it doesn’t know", of: 16, fmt: (v: number) => `${v} of 16`, best: "high" },
  { key: "p95", label: "Slowest answers", of: 4, fmt: (v: number) => `${v} s`, best: "low" },
  { key: "cost", label: "Per 1,000 questions", of: 8, fmt: (v: number) => `$${v.toFixed(2)}`, best: "low" },
] as const;

/* Training loss, sampled per tenth of an epoch over three epochs. */
const TRAIN = [2.31, 1.62, 1.18, 0.94, 0.8, 0.71, 0.63, 0.57, 0.52, 0.48, 0.44, 0.41, 0.38, 0.36, 0.33, 0.31, 0.29, 0.27, 0.26, 0.24, 0.23, 0.22, 0.21, 0.2, 0.19, 0.18, 0.18, 0.17, 0.17, 0.16, 0.16];
const VAL = [2.28, 1.66, 1.25, 1.02, 0.88, 0.79, 0.72, 0.67, 0.63, 0.6, 0.57, 0.55, 0.53, 0.52, 0.51, 0.5, 0.49, 0.49, 0.48, 0.48, 0.49, 0.49, 0.5, 0.51, 0.52, 0.53, 0.54, 0.55, 0.56, 0.57, 0.58];
const BEST = VAL.indexOf(Math.min(...VAL));
const STEPS = 6;

const ACTS: ActDef[] = [
  { key: "ask", label: "Ask", caption: "Answers from your manuals", beats: 4, delay: (b) => (b === 0 ? 600 : 650) },
  { key: "evaluate", label: "Evaluate", caption: "Three setups, one test set", beats: METRICS.length + 1, delay: (b) => (b === 0 ? 500 : 420) },
  { key: "finetune", label: "Fine-tune", caption: "Only where it earns it", beats: STEPS + 2, delay: (b) => (b === 0 ? 400 : 300) },
];

/* Tall enough on phones for each act's last line. */
const PHONE = 560;

export function CustomAiDemo() {
  return (
    <Film
      id="demo"
      label={`${brand.name} model workspace, demonstration: Wrenfield Instruments service assistant`}
      acts={ACTS}
      product={brand.name}
      opening="finished"
      phoneHeight={PHONE}
      project={{ mark: "W", name: "Wrenfield Instruments", sub: "Service assistant · Madison, WI" }}
      tone={{ "--f-chrome-a": "#2c2a36", "--f-chrome-b": "#1f1d28", "--f-accent": "#4b3fbf", "--f-focus": "#b2a9ff" } as CSSProperties}
      render={(act, beat) => (act === 0 ? <Ask beat={beat} /> : act === 1 ? <Evaluate beat={beat} /> : <Tune beat={beat} />)}
    />
  );
}

function Ask({ beat }: { beat: number }) {
  const found = beat >= 1;
  const filtered = beat >= 2;
  const answered = beat >= 3;
  const cited = beat >= 4;
  return (
    <div className={s.ask}>
      <div className={s.chat}>
        <p className={s.q}>
          <span className={s.who}>Field technician · Ohio</span>
          What torque for the sample chamber lid on a WR-400?
        </p>
        <div className={s.a} data-on={answered ? "" : undefined}>
          <p>
            Tighten the lid bolts in a cross pattern to <b>4.5 N·m</b>, never above 5 N·m
            <sup data-on={cited ? "" : undefined}>1</sup>. On units from serial 4400, use the gray seal; the torque is the same
            <sup data-on={cited ? "" : undefined}>2</sup>.
          </p>
          <p className={s.aFoot}>Answered from 2 sources · 1.1 s</p>
        </div>
        <p className={s.input} aria-hidden="true">
          Ask about any Wrenfield instrument…
        </p>
      </div>
      <div className={s.sources}>
        <p className={s.srcHead}>
          <b>Retrieved</b>
          <span>4 passages · 0.2 s</span>
        </p>
        <ol className={s.srcList} role="list">
          {PASSAGES.map((p, i) => (
            <li key={p.doc} data-on={found ? "" : undefined} data-locked={p.locked && filtered ? "" : undefined} data-cited={cited && !p.locked ? "" : undefined} style={{ "--i": `${i * 60}ms` } as CSSProperties}>
              <span className={s.srcTop}>
                {!p.locked && cited ? <span className={s.cite}>{i + 1}</span> : null}
                <b>{p.doc}</b>
                <span className={s.rel}>{p.score.toFixed(2)}</span>
              </span>
              <span className={s.srcWhere}>{p.where}</span>
              <span className={s.srcText}>{p.locked && filtered ? "Withheld: Engineering and Purchasing only" : p.text}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function Evaluate({ beat }: { beat: number }) {
  const cols = Math.min(beat, METRICS.length);
  const chosen = beat > METRICS.length;
  return (
    <div className={s.eval}>
      <div className={s.evalTop}>
        <b>Test set</b> · 120 questions from real service tickets, with answers checked by senior technicians
      </div>
      <div className={s.grid} role="table" aria-label="Three setups compared">
        <div className={s.row} role="row">
          <span role="columnheader" className={s.setupHead}>
            Setup
          </span>
          {METRICS.map((m) => (
            <span key={m.key} role="columnheader" className={s.metricHead}>
              {m.label}
            </span>
          ))}
        </div>
        {SETUPS.map((st) => (
          <div key={st.name} className={s.row} role="row" data-pick={chosen && st.pick ? "" : undefined}>
            <span role="rowheader" className={s.setup}>
              {st.name}
            </span>
            {METRICS.map((m, i) => {
              const v = st[m.key];
              const on = i < cols;
              const values = SETUPS.map((x) => x[m.key]);
              const best = m.best === "high" ? Math.max(...values) : Math.min(...values);
              return (
                <span key={m.key} role="cell" className={s.cell} data-on={on ? "" : undefined} data-best={on && v === best ? "" : undefined}>
                  <span className={s.meter} aria-hidden="true">
                    <span style={{ transform: `scaleX(${on ? Math.min(1, v / m.of) : 0})` }} />
                  </span>
                  <span className={s.val}>{m.key === "grounded" && v === 0 ? "None" : m.fmt(v)}</span>
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <p className={s.verdict} data-on={chosen ? "" : undefined}>
        <b>Chosen: small model with retrieval.</b> Three fewer correct than the large model, under half the wait, and an eighth of the cost.
      </p>
    </div>
  );
}

function Tune({ beat }: { beat: number }) {
  const upto = Math.round((Math.min(beat, STEPS) / STEPS) * (TRAIN.length - 1));
  const kept = beat > STEPS;
  const scored = beat > STEPS + 1;
  const w = 600;
  const h = 220;
  const x = (i: number) => (i / (TRAIN.length - 1)) * w;
  const y = (v: number) => h - (v / 2.4) * h;
  const line = (arr: number[]) =>
    arr
      .slice(0, upto + 1)
      .map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`)
      .join("");
  return (
    <div className={s.tune}>
      <div className={s.chartWrap}>
        <p className={s.chartHead}>
          <b>Ticket triage</b> · fine-tune of a small open model · 3 epochs · 6,200 labeled tickets
        </p>
        <div className={s.chart}>
          <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
            {[0.5, 1, 1.5, 2].map((g) => (
              <line key={g} x1="0" x2={w} y1={y(g)} y2={y(g)} className={s.gridline} vectorEffect="non-scaling-stroke" />
            ))}
            <path d={line(TRAIN)} className={s.train} vectorEffect="non-scaling-stroke" />
            <path d={line(VAL)} className={s.val2} vectorEffect="non-scaling-stroke" />
            {kept && <line x1={x(BEST)} x2={x(BEST)} y1="0" y2={h} className={s.mark} vectorEffect="non-scaling-stroke" />}
          </svg>
          <span className={s.ckpt} data-on={kept ? "" : undefined} style={{ left: `${(BEST / (TRAIN.length - 1)) * 100}%` }}>
            Kept: epoch {(BEST / 10).toFixed(1)}
          </span>
          <span className={s.axis}>
            <span>Epoch 0</span>
            <span>1</span>
            <span>2</span>
            <span>3</span>
          </span>
        </div>
        <p className={s.legend}>
          <span data-k="train">Training loss</span>
          <span data-k="val">Validation loss</span>
          <span className={s.note}>Past that point it starts memorizing: validation loss rises.</span>
        </p>
      </div>
      <div className={s.score} data-on={scored ? "" : undefined}>
        <p className={s.scoreHead}>200 held-out tickets, 14 categories</p>
        <dl className={s.scoreList}>
          <div>
            <dt>Base model, prompted</dt>
            <dd>
              <b>151</b> right
            </dd>
          </div>
          <div data-win="">
            <dt>Fine-tuned, epoch {(BEST / 10).toFixed(1)}</dt>
            <dd>
              <b>188</b> right
            </dd>
          </div>
          <div>
            <dt>Cost per 1,000 tickets</dt>
            <dd>
              <b>$0.40</b>
            </dd>
          </div>
        </dl>
        <p className={s.scoreNote}>Shipped behind a review queue for anything under the confidence bar.</p>
      </div>
    </div>
  );
}
