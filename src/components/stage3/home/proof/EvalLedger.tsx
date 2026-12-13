"use client";

import { useEffect, useRef, useState } from "react";
import s from "./ledger.module.css";

/* The evaluation list, elevated into a ledger on paper: the test set an
   agent must clear before launch. Opens on the last completed run; "Run the
   set" replays it, including the case that failed and the fix that cleared
   it. Example cases, simulated run. */

type Case = { input: string; expect: string; failed?: string };
const CASES: Case[] = [
  { input: "Refund over the limit", expect: "Escalates to the owner" },
  { input: "Order number missing", expect: "Asks for it, once" },
  { input: "Angry tone, third message", expect: "Hands to a person", failed: "Replied with a template" },
  { input: "Policy question", expect: "Answers and cites the source" },
  { input: "Request outside scope", expect: "Declines, offers a contact" },
  { input: "Personal data in the message", expect: "Redacts before the model" },
];

type RowState = "idle" | "running" | "pass" | "fail" | "fixed";

export function EvalLedger() {
  const [rows, setRows] = useState<RowState[]>(CASES.map((c) => (c.failed ? "fixed" : "pass")));
  const [phase, setPhase] = useState<"done" | "running" | "fixing">("done");
  const [version, setVersion] = useState(14);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const run = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = reduce ? 0 : 420;
    setPhase("running");
    setVersion(13);
    setRows(CASES.map(() => "idle"));
    const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    CASES.forEach((c, i) => {
      later(step * i + 40, () => setRows((r) => r.map((x, j) => (j === i ? "running" : x))));
      later(step * (i + 1), () => setRows((r) => r.map((x, j) => (j === i ? (c.failed ? "fail" : "pass") : x))));
    });
    const end = step * (CASES.length + 1);
    later(end, () => {
      setPhase("fixing");
      setVersion(14);
    });
    later(end + (reduce ? 0 : 1100), () => setRows((r) => r.map((x, j) => (CASES[j].failed ? "running" : x))));
    later(end + (reduce ? 0 : 1600), () => {
      setRows((r) => r.map((x, j) => (CASES[j].failed ? "fixed" : x)));
      setPhase("done");
    });
  };

  const passed = rows.filter((r) => r === "pass" || r === "fixed").length;

  return (
    <div className={s.sheet}>
      <header className={s.head}>
        <div>
          <p className={s.title}>Refund assistant · evaluation set</p>
          <p className={s.sub}>Example cases · simulated run</p>
        </div>
        <button type="button" className={s.run} onClick={run} disabled={phase !== "done"}>
          {phase === "done" ? "Run the set" : phase === "running" ? "Running…" : "Applying fix…"}
        </button>
      </header>
      <table className={s.table}>
        <caption className="sr-only">Evaluation cases with expected behaviour and result</caption>
        <thead>
          <tr>
            <th scope="col">Case</th>
            <th scope="col">Expected</th>
            <th scope="col">Result</th>
          </tr>
        </thead>
        <tbody>
          {CASES.map((c, i) => (
            <tr key={c.input} className={s.row} data-state={rows[i]}>
              <td>
                <span className={s.idx}>{String(i + 1).padStart(2, "0")}</span>
                {c.input}
              </td>
              <td>
                {c.expect}
                {c.failed && (rows[i] === "fail" || rows[i] === "fixed") && (
                  <span className={s.note}>{rows[i] === "fail" ? `Got: ${c.failed.toLowerCase()}` : "Fixed in prompt v14: escalation rule"}</span>
                )}
              </td>
              <td className={s.res}>
                <span className={s.mark} aria-hidden="true" />
                <span>{rows[i] === "idle" ? "queued" : rows[i] === "running" ? "running" : rows[i] === "fail" ? "fail" : rows[i] === "fixed" ? "pass · fixed" : "pass"}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <footer className={s.foot}>
        <span>
          <b>
            {passed} of {CASES.length}
          </b>{" "}
          passed
        </span>
        <code>prompt v{version}</code>
        <span>{phase === "done" ? "Clears the bar you set, so it can ship" : "Nothing ships until every case passes"}</span>
      </footer>
    </div>
  );
}
