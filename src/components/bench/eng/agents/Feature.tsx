"use client";

import { useId, useState } from "react";
import { Slider } from "../Slider";
import { usd } from "../parts";
import l from "../lower.module.css";
import s from "./feature.module.css";

/*
 * "Set the limits": the agent's policy as an editor, and four test
 * requests re-run against it as it changes. Which tools it may call, and
 * the largest refund it may issue without a person. Above a hard ceiling a
 * person always decides, whatever the setting.
 */

type Tool = "lookup" | "policy" | "draft" | "issue";
const TOOLS: { id: Tool; name: string; what: string; write: boolean }[] = [
  { id: "lookup", name: "orders.lookup", what: "Read an order", write: false },
  { id: "policy", name: "policy.search", what: "Search the returns policy", write: false },
  { id: "draft", name: "refunds.draft", what: "Prepare a refund", write: true },
  { id: "issue", name: "refunds.issue", what: "Send the money", write: true },
];
const CEILING = 500;

const TESTS = [
  { ask: "Where is my order Q-58213?", refund: 0 },
  { ask: "The stove fuel leaked. Refund it?", refund: 24 },
  { ask: "The tent pole snapped. Refund the tent?", refund: 289 },
  { ask: "Refund my whole order, please.", refund: 1240 },
];

type Result = { state: "done" | "wait" | "person" | "blocked"; label: string; line: string };

function run(t: (typeof TESTS)[number], on: Record<Tool, boolean>, limit: number): Result {
  if (!on.lookup) return { state: "blocked", label: "Blocked by a permission", line: "orders.lookup is not allowed, so it hands the ticket to a person." };
  if (!t.refund) return { state: "done", label: "Completed", line: "Looked up the order and replied with its tracking." };
  if (!on.policy) return { state: "blocked", label: "Blocked by a permission", line: "It can’t check the policy, so it won’t decide. A person takes it." };
  if (!on.draft) return { state: "person", label: "Handed to a person", line: "It explains the case; a person prepares the refund." };
  if (t.refund > CEILING) return { state: "person", label: "Handed to a person", line: `Over the ${usd(CEILING)} ceiling. Drafted, then queued with notes.` };
  if (!on.issue) return { state: "wait", label: "Drafted for a person", line: `Refund of ${usd(t.refund)} drafted; a person sends it.` };
  if (t.refund > limit) return { state: "wait", label: "Waits for approval", line: `Refund of ${usd(t.refund)} is over the ${usd(limit)} limit. A person approves in Slack.` };
  return { state: "done", label: "Completed", line: `Refunded ${usd(t.refund)} and replied, citing the policy.` };
}

export function Limits() {
  const id = useId();
  const [on, setOn] = useState<Record<Tool, boolean>>({ lookup: true, policy: true, draft: true, issue: true });
  const [limit, setLimit] = useState(150);
  return (
    <section className={l.feature} id="limits" aria-labelledby="limits-title">
      <div className={`${l.wrap} ${l.featureGrid}`}>
        <div>
          <h2 id="limits-title" className={l.title}>
            Set the limits yourself.
          </h2>
          <p className={l.featureLead}>Every agent we ship has a policy like this one: the tools it may call and how far it may go alone. Change it and the test requests re-run.</p>
        </div>

        <div className={s.editor}>
          <fieldset className={s.policy}>
            <legend className={s.head}>Policy · support agent</legend>
            <ul className={s.tools} role="list">
              {TOOLS.map((t) => (
                <li key={t.id}>
                  <label className={s.tool}>
                    <input type="checkbox" checked={on[t.id]} onChange={(e) => setOn((o) => ({ ...o, [t.id]: e.target.checked }))} />
                    <span className={s.switch} aria-hidden="true" />
                    <span className={s.toolText}>
                      <code>{t.name}</code>
                      <span>
                        {t.what}
                        {t.write ? " · writes" : " · reads"}
                      </span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
            <div className={s.limit}>
              <Slider id={`${id}-limit`} label="Refund without approval, up to" value={limit} min={0} max={CEILING} step={25} onChange={setLimit} format={(v) => (v === 0 ? "Never" : usd(v))} hint={`Above ${usd(CEILING)}, a person always decides.`} />
            </div>
          </fieldset>

          <div className={s.tests}>
            <p className={s.head}>Test requests</p>
            <ol className={s.results} role="list" aria-live="polite" data-testid="agent-tests">
              {TESTS.map((t) => {
                const r = run(t, on, limit);
                return (
                  <li key={t.ask} className={s.result} data-state={r.state}>
                    <span className={s.ask}>“{t.ask}”</span>
                    <span className={s.outcome}>
                      <b>{r.label}</b>
                      <span>{r.line}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
