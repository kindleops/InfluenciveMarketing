"use client";

import { useId, useState, type CSSProperties } from "react";
import { PLATFORMS, choose, type Who } from "./model";
import s from "./passage.module.css";

/*
 * "n8n, Make, Zapier or code?", answered from four facts about the visitor's
 * own workflow. The four names stay in one line; the one the facts point to
 * is lit, with the reason.
 */
export function Platform() {
  const id = useId();
  const [runs, setRuns] = useState(2000);
  const [branching, setBranching] = useState(true);
  const [own, setOwn] = useState(false);
  const [who, setWho] = useState<Who>("ops");
  const { pick, why } = choose(runs, branching, own, who);
  // A slider that gives small numbers as much room as large ones.
  const STEPS = [100, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000];
  return (
    <div className={s.platform} id="platform">
      <h3 className={s.pt}>n8n, Make, Zapier or code?</h3>
      <ul className={s.names} role="list" data-testid="platforms">
        {PLATFORMS.map((o) => (
          <li key={o.id} data-pick={o.id === pick ? "" : undefined}>
            <b>{o.name}</b>
            <span>{o.good}</span>
          </li>
        ))}
      </ul>
      <div className={s.facts}>
        <div className={s.runs}>
          <label htmlFor={`${id}-runs`}>
            Runs a month <output>{runs.toLocaleString("en-US")}</output>
          </label>
          <input id={`${id}-runs`} type="range" min={0} max={STEPS.length - 1} step={1} value={STEPS.indexOf(runs)} aria-valuetext={`${runs.toLocaleString("en-US")} runs a month`} style={{ "--v": STEPS.indexOf(runs) / (STEPS.length - 1) } as CSSProperties} onChange={(e) => setRuns(STEPS[Number(e.target.value)])} />
        </div>
        <label className={s.check}>
          <input type="checkbox" checked={branching} onChange={(e) => setBranching(e.target.checked)} />
          <span>It branches, loops or retries</span>
        </label>
        <label className={s.check}>
          <input type="checkbox" checked={own} onChange={(e) => setOwn(e.target.checked)} />
          <span>Data stays in our own cloud</span>
        </label>
        <label className={s.check}>
          <input type="checkbox" checked={who === "dev"} onChange={(e) => setWho(e.target.checked ? "dev" : "ops")} />
          <span>Developers will maintain it</span>
        </label>
      </div>
      <p className={s.why} role="status">
        <b>{PLATFORMS.find((o) => o.id === pick)!.name}.</b> {why}
      </p>
      <p className={s.fine}>Product names belong to their owners. No integration or partnership is implied.</p>
    </div>
  );
}
