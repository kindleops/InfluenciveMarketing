"use client";

import { useState } from "react";
import { Slider } from "../controls";
import o from "../optic.module.css";
import s from "./concept.module.css";

const REQUESTS = [
  { sure: 98, says: "Where is my invoice for May?", owner: "Accounting" },
  { sure: 95, says: "Please move Thursday’s visit to Friday", owner: "Scheduling" },
  { sure: 91, says: "We have a new office address", owner: "Client care" },
  { sure: 84, says: "Can you quote a second location?", owner: "Sales" },
  { sure: 76, says: "The technician left a panel open", owner: "Service desk" },
  { sure: 62, says: "We may not renew, can someone call?", owner: "Account owner" },
  { sure: 48, says: "Is this covered, or do we pay?", owner: "Service desk" },
  { sure: 31, says: "Following up on what we discussed", owner: "Unclear" },
];

export function Threshold() {
  const [line, setLine] = useState(80);
  const alone = REQUESTS.filter((r) => r.sure >= line).length;
  const waits = REQUESTS.length - alone;
  return (
    <div className={`${o.wrap} ${s.threshold}`}>
      <div className={s.set}>
        <Slider label="A person reads it when the agent is less sure than" value={line} min={20} max={100} format={(n) => `${n} of 100`} onChange={setLine} />
        <p aria-live="polite">
          {alone === 0 ? "Nothing goes" : alone === REQUESTS.length ? "All eight go" : `${alone} of ${REQUESTS.length} ${alone === 1 ? "goes" : "go"}`} straight to an owner, and {waits === 0 ? "nobody has to look" : `${waits} ${waits === 1 ? "waits" : "wait"} for a person`}.
        </p>
      </div>
      <ul className={s.requests} role="list">
        {REQUESTS.map((r) => (
          <li key={r.says} data-waits={r.sure < line ? "" : undefined}>
            <span className={s.sure}>{r.sure}</span>
            <span className={s.request}>{r.says}</span>
            <span className={s.owner}>{r.sure < line ? "A person reads it" : r.owner}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
