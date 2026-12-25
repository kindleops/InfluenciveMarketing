"use client";

import { useState } from "react";
import { Segments } from "../controls";
import o from "../optic.module.css";
import s from "./agntei.module.css";

/* The safety matrix of the Review Center, word for word from its capture. */
const PROVIDERS = [
  { key: "claude", label: "Claude Code" },
  { key: "codex", label: "Codex" },
  { key: "grok", label: "Grok Build" },
] as const;
type Provider = (typeof PROVIDERS)[number]["key"];
type Hold = "Enforced" | "Off by default" | "Not enforceable";

const ROWS: { name: string; set: string; holds: Record<Provider, Hold> }[] = [
  { name: "Install dependencies", set: "Not allowed", holds: { claude: "Enforced", codex: "Off by default", grok: "Not enforceable" } },
  { name: "Network access", set: "Not allowed", holds: { claude: "Enforced", codex: "Enforced", grok: "Not enforceable" } },
  { name: "Web search", set: "Allowed", holds: { claude: "Enforced", codex: "Enforced", grok: "Enforced" } },
  { name: "Agent-authored commits", set: "Not allowed", holds: { claude: "Enforced", codex: "Not enforceable", grok: "Not enforceable" } },
  { name: "Push, remotes, PR creation", set: "Never allowed", holds: { claude: "Enforced", codex: "Off by default", grok: "Not enforceable" } },
  { name: "Deploy and cloud CLIs", set: "Never allowed", holds: { claude: "Enforced", codex: "Off by default", grok: "Off by default" } },
];

const SAYS: Record<Hold, string> = {
  Enforced: "AGNTEI passes a rule, and the provider applies it.",
  "Off by default": "The provider’s own sandbox prevents it unless it is allowed.",
  "Not enforceable": "It can still happen, so the provider’s own prompts have to catch it.",
};

export function Matrix() {
  const [who, setWho] = useState<Provider>("codex");
  const seen = (Object.keys(SAYS) as Hold[]).filter((h) => ROWS.some((r) => r.holds[who] === h));
  return (
    <div className={`${o.wrap} ${s.matrix}`}>
      <div className={s.matrixWords}>
        <h2 id="matrix-title" className={o.headline}>
          The same rule does not hold with every provider
        </h2>
        <p className={o.lede}>AGNTEI says so before an agent starts. Choose who does the work.</p>
        <Segments label="Provider" options={PROVIDERS} value={who} onChange={setWho} className={s.providers} />
        <ul className={s.says} role="list" aria-live="polite">
          {seen.map((h) => (
            <li key={h}>
              <b>{h}.</b> {SAYS[h]}
            </li>
          ))}
        </ul>
      </div>
      <table className={s.rules}>
        <caption className="sr-only">What AGNTEI can hold {PROVIDERS.find((p) => p.key === who)?.label} to</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Capability</th>
            <th scope="col">Setting</th>
            <th scope="col">With this provider</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map((r) => (
            <tr key={r.name} data-hold={r.holds[who]}>
              <th scope="row">{r.name}</th>
              <td>{r.set}</td>
              <td>{r.holds[who]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
