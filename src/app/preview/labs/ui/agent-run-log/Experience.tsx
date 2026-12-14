"use client";

import { useId, useMemo } from "react";
import { AgentRunLog, type ApprovalStep, type RunStep } from "@/labs/ui/agent-run-log/AgentRunLog";
import { useRunReplay } from "@/labs/ui/agent-run-log/run-replay";
import { KILN, PRELUDE, QUESTION, RUN_TITLE, SCRIPT, SOURCES } from "./script";
import { geistMono, inter } from "./fonts";
import s from "./experience.module.css";

/* Experience mode: the agent run log inside an operations workspace for
   Larkspur & Vane (a fictional stoneware maker). Example data throughout.
   - The run replays from its second step to the approval, then waits for a
     person. The evidence board on the right fills in as steps finish, so the
     log is read beside what it has established.
   - `still` opens at the approval with every earlier step in place and no
     motion (posters, reduced motion). The log itself also follows the
     visitor's reduced-motion setting.
   - Sizes to its container; under 760 px of its own width it becomes the
     phone composition: question, evidence, then the log. */

const INVESTIGATIONS = [
  { name: "Returns of the Ash Glaze Mug", note: "Running now", current: true },
  { name: "Kiln 2 energy use, November", note: "Finished 9 Dec" },
  { name: "Wholesale reorder forecast", note: "Waiting for data" },
];
const RECORDS = ["Returns ledger", "Firing diary", "Glaze lots", "Warehouse stock"];

const has = (steps: RunStep[], id: string, done = true) =>
  steps.some((x) => x.id === id && (!done || (x.type === "tool" ? x.status === "ok" : x.type === "message" || x.type === "answer" ? !x.streaming : true)));

function KilnChart() {
  const lo = 1180;
  const hi = 1250;
  const x = (c: number) => 56 + ((c - lo) / (hi - lo)) * 232;
  return (
    <figure className={s.chart}>
      <svg viewBox="0 0 300 128" aria-hidden="true" focusable="false">
        {[1180, 1200, 1220, 1240].map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={14} y2={104} className={s.gridLine} />
            <text x={x(t)} y={120} className={s.tick} textAnchor="middle">
              {t}
            </text>
          </g>
        ))}
        <line x1={x(KILN.target)} x2={x(KILN.target)} y1={12} y2={104} className={s.target} />
        <text x={x(KILN.target)} y={9} className={s.tick} textAnchor="middle">
          target
        </text>
        {KILN.batches.map((b, i) => {
          const y = 26 + i * 22;
          const low = b.peak < KILN.target - 10;
          return (
            <g key={b.id}>
              <text x={0} y={y + 4} className={low ? s.labelLow : s.label}>
                {b.id}
              </text>
              <line x1={x(lo)} x2={x(b.peak)} y1={y} y2={y} className={low ? s.stemLow : s.stem} />
              <circle cx={x(b.peak)} cy={y} r={low ? 5.5 : 4.5} className={low ? s.dotLow : s.dot} />
              {low ? (
                <text x={x(b.peak) + 10} y={y + 4} className={s.labelLow}>
                  {b.peak} °C
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
      <figcaption>
        Peak kiln temperature by batch, °C, against the {KILN.target} °C target.
        <span className={s.sr}> {KILN.batches.map((b) => `${b.id}: ${b.peak} °C`).join("; ")}.</span>
      </figcaption>
    </figure>
  );
}

export function Experience({ still = false }: { still?: boolean }) {
  const run = useRunReplay(SCRIPT, { start: still ? "first-approval" : "beginning", speed: 1.15 });
  const steps = useMemo(() => [...PRELUDE, ...run.steps], [run.steps]);
  const uid = useId();
  const status = run.status;

  const findings = [
    { id: "f1", ready: true, label: "Returns rose", text: "41 in November against 12 in October.", src: "S1" },
    { id: "f2", ready: has(steps, "m-reasons"), label: "Mostly glaze cracks", text: "29 of 41 describe crazing, a firing or glaze fault.", src: "S1 · S3" },
    { id: "f3", ready: has(steps, "t-kiln-2"), label: "Batch K-118 under-fired", text: "Peaked at 1198 °C; the target is 1240 °C.", src: "S2", chart: true },
    { id: "f4", ready: has(steps, "t-lot"), label: "New glaze lot", text: "K-118 was the first batch from lot G-0453.", src: "S4" },
  ];
  const ready = findings.filter((f) => f.ready).length;

  const approval = (step: ApprovalStep) =>
    step.status === "waiting" ? (
      <div className={s.ask}>
        <p className={s.askWho}>Needs a person · quality lead or operations</p>
        <p className={s.askTitle}>{step.title}</p>
        {step.detail ? <p className={s.askDetail}>{step.detail}</p> : null}
        <div className={s.askActions}>
          <button type="button" className={s.primary} onClick={() => run.respond(step.id, "approved")}>
            Approve the hold
          </button>
          <button type="button" className={s.secondary} onClick={() => run.respond(step.id, "declined")}>
            Decline
          </button>
        </div>
      </div>
    ) : (
      <p className={s.decided}>
        {step.title}: <b>{step.status === "approved" ? "approved by a person" : "declined by a person"}</b>.
      </p>
    );

  return (
    <div className={`${s.root} ${inter.variable} ${geistMono.variable}`} data-still={still ? "" : undefined}>
      <header className={s.bar}>
        <span className={s.brand}>
          <span className={s.mono} aria-hidden="true">
            L&amp;V
          </span>
          <span>Larkspur &amp; Vane</span>
          <span className={s.space}>Operations</span>
        </span>
        <span className={s.crumb}>Investigations / {RUN_TITLE}</span>
        <span className={s.example}>Example data · fictional company</span>
      </header>

      <div className={s.body}>
        <nav className={s.rail} aria-label="Investigations (example data)">
          <p className={s.railHead}>Investigations</p>
          <ul className={s.list}>
            {INVESTIGATIONS.map((i) => (
              <li key={i.name} aria-current={i.current ? "true" : undefined}>
                <span>{i.name}</span>
                <span className={s.note}>{i.current ? (status === "waiting" ? "Waiting for a person" : status === "done" ? "Finished" : "Running now") : i.note}</span>
              </li>
            ))}
          </ul>
          <p className={s.railHead}>Connected records</p>
          <ul className={s.records}>
            {RECORDS.map((r) => (
              <li key={r}>
                <span className={s.recDot} aria-hidden="true" />
                {r}
                <span className={s.note}>read only</span>
              </li>
            ))}
          </ul>
        </nav>

        <main className={s.main}>
          <div className={s.head}>
            <p className={s.eyebrow}>Investigation · agent run 0412</p>
            <h2 className={s.question}>{QUESTION}</h2>
            <div className={s.headRow}>
              <p className={s.scope}>
                Scope <b>Ash Glaze Mug, 350 ml</b> · <b>November 2026</b> · {RECORDS.length} records, read only
              </p>
              <button type="button" className={s.secondary} onClick={run.restart}>
                Replay the run
              </button>
            </div>
          </div>

          <section className={s.board} aria-labelledby={`${uid}-ev`}>
            <h3 id={`${uid}-ev`} className={s.boardHead}>
              What the run has established <span className={s.count}>{ready} of 4</span>
            </h3>
            <ol className={s.findings}>
              {findings.map((f) => (
                <li key={f.id} data-ready={f.ready ? "" : undefined} data-chart={f.chart ? "" : undefined}>
                  {f.ready ? (
                    <>
                      <p className={s.fLabel}>{f.label}</p>
                      <p className={s.fText}>{f.text}</p>
                      {f.chart ? <KilnChart /> : null}
                      <p className={s.fSrc}>Source {f.src}</p>
                    </>
                  ) : (
                    <p className={s.fWait}>Not established yet</p>
                  )}
                </li>
              ))}
            </ol>
            {ready < findings.length ? (
              <p className={s.more}>
                {findings.length - ready} more to establish as the run continues
              </p>
            ) : null}
          </section>

          <AgentRunLog
            className={s.log}
            title="Run log"
            steps={steps}
            status={status}
            sources={SOURCES}
            renderApproval={approval}
            headingLevel={3}
            scheme="light"
            forceReducedMotion={still}
          />
        </main>
      </div>
    </div>
  );
}
