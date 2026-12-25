"use client";

import { useState } from "react";
import { Slider } from "@/components/optic/controls";
import c from "@/components/optic/controls.module.css";
import o from "@/components/optic/optic.module.css";
import { PLATFORMS, choose, type Who } from "./model";
import s from "./platform.module.css";

/*
 * "n8n, Make, Zapier or code?", answered from four facts about the visitor's
 * own workflow. The four names stand under one another, enormous; the one
 * the facts point to is lit, and the sentence beside it says why.
 */
// Small numbers get as much of the slider as large ones.
const STEPS = [100, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000];

export function Platform() {
  const [runs, setRuns] = useState(2000);
  const [branching, setBranching] = useState(true);
  const [own, setOwn] = useState(false);
  const [who, setWho] = useState<Who>("ops");
  const { pick, why } = choose(runs, branching, own, who);
  const facts: [string, boolean, (on: boolean) => void][] = [
    ["It branches, loops or retries", branching, setBranching],
    ["Data stays in our own cloud", own, setOwn],
    ["Developers will maintain it", who === "dev", (on) => setWho(on ? "dev" : "ops")],
  ];
  return (
    <div className={`${o.wrap} ${s.platform}`}>
      <h2 id="platform-title" className={`${o.headline} ${s.title}`}>
        n8n, Make, Zapier or code?
      </h2>
      <div className={s.facts}>
        <Slider label="Runs a month" value={STEPS.indexOf(runs)} min={0} max={STEPS.length - 1} format={(i) => STEPS[i].toLocaleString("en-US")} onChange={(i) => setRuns(STEPS[i])} />
        <fieldset className={c.choices}>
          <legend className="sr-only">About the workflow</legend>
          {facts.map(([label, on, set]) => (
            <label key={label} className={s.fact}>
              <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>
      </div>
      <ul className={s.names} role="list" data-testid="platforms">
        {PLATFORMS.map((p) => (
          <li key={p.id} data-pick={p.id === pick ? "" : undefined}>
            <b>{p.name}</b>
            <span>{p.good}</span>
          </li>
        ))}
      </ul>
      <p className={s.why} role="status">
        <span className="sr-only">{PLATFORMS.find((p) => p.id === pick)!.name}. </span>
        {why}
      </p>
      <p className={`${o.fine} ${s.fine}`}>Product names belong to their owners. No integration or partnership is implied.</p>
    </div>
  );
}
