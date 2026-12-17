"use client";

import { useId, useState } from "react";
import { Logo } from "../parts";
import { Slider } from "../Slider";
import l from "../lower.module.css";
import s from "./feature.module.css";

/*
 * "n8n, Make, Zapier or code?": the page's first question, answered the way
 * we answer it, from four facts about the visitor's workflow. The four
 * options stay on the table; the one the facts point to is lifted, with
 * the reason. The reasoning is the FAQ's, nothing more.
 */

type Who = "ops" | "dev";
type Pick = "zapier" | "make" | "n8n" | "code";

const OPTIONS: { id: Pick; name: string; logo?: "n8n"; good: string }[] = [
  { id: "zapier", name: "Zapier", good: "Quickest to start, with the largest catalog of apps." },
  { id: "make", name: "Make", good: "A visual builder with fine control over mapping and branches." },
  { id: "n8n", name: "n8n", logo: "n8n", good: "Self-hostable, with code inside a workflow when you need it." },
  { id: "code", name: "Custom code", good: "Tests, code review and no per-task pricing on the critical path." },
];

function choose(runs: number, branching: boolean, ownCloud: boolean, who: Who): { pick: Pick; why: string } {
  if (ownCloud) return who === "dev" && runs >= 50000 ? { pick: "code", why: "The data stays in your cloud and the volume is high: code your developers own, in your own account." } : { pick: "n8n", why: "The data has to stay in your cloud, and n8n can be self-hosted there." };
  if (who === "dev" && (runs >= 50000 || branching)) return { pick: "code", why: "Your developers will maintain it, and at this volume or complexity a canvas gets hard to read and per-task pricing adds up." };
  if (runs >= 50000) return { pick: "n8n", why: "At this volume, per-task pricing becomes significant. n8n counts a whole run as one execution, not each step as a task." };
  if (branching) return { pick: "make", why: "Branches and retries you can see, maintained by the people who run the process." };
  return { pick: "zapier", why: "A straight line between a few apps, at a modest volume. The quickest to build and to hand over." };
}

export function Platform() {
  const id = useId();
  const [runs, setRuns] = useState(2000);
  const [branching, setBranching] = useState(true);
  const [ownCloud, setOwnCloud] = useState(false);
  const [who, setWho] = useState<Who>("ops");
  const { pick, why } = choose(runs, branching, ownCloud, who);
  return (
    <section className={l.feature} id="platform" aria-labelledby="platform-title">
      <div className={`${l.wrap} ${l.featureGrid}`}>
        <div>
          <h2 id="platform-title" className={l.title}>
            n8n, Make, Zapier or code?
          </h2>
          <p className={l.featureLead}>We choose by volume, complexity, where the data must live and who will maintain it. Describe yours.</p>
          <p className={l.featureNote}>Many teams run both: a platform for simple glue, code for the critical paths.</p>
        </div>

        <div className={s.sheet}>
          <div className={s.facts}>
            <Slider id={`${id}-runs`} label="Runs a month" value={runs} min={0} max={100000} step={500} onChange={setRuns} format={(v) => v.toLocaleString("en-US")} />
            <label className={s.check}>
              <input type="checkbox" checked={branching} onChange={(e) => setBranching(e.target.checked)} />
              <span className={s.box} aria-hidden="true" />
              <span>Branches, loops or retries</span>
            </label>
            <label className={s.check}>
              <input type="checkbox" checked={ownCloud} onChange={(e) => setOwnCloud(e.target.checked)} />
              <span className={s.box} aria-hidden="true" />
              <span>Data must stay in our own cloud</span>
            </label>
            <fieldset className={s.who}>
              <legend>Who will maintain it</legend>
              <div className={s.seg}>
                {(
                  [
                    ["ops", "Operations"],
                    ["dev", "Developers"],
                  ] as const
                ).map(([v, label]) => (
                  <label key={v}>
                    <input type="radio" name={`${id}-who`} value={v} checked={who === v} onChange={() => setWho(v)} />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
          <div className={s.options}>
            <ul className={s.cols} role="list">
              {OPTIONS.map((o) => (
                <li key={o.id} className={s.col} data-pick={o.id === pick ? "" : undefined}>
                  <span className={s.name}>
                    {o.logo ? <Logo slug="n8n" size={15} color="#ea4b71" /> : null}
                    {o.name}
                  </span>
                  <span className={s.good}>{o.good}</span>
                </li>
              ))}
            </ul>
            <p className={s.why} aria-live="polite">
              <b>{OPTIONS.find((o) => o.id === pick)!.name}.</b> {why}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
