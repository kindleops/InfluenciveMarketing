"use client";

import { useState } from "react";
import { radioKeys } from "./radio-keys";
import s from "./redact.module.css";

/* The redacted JSON, elevated: the same payload as it arrives and as the
   model is allowed to see it. Personal data is replaced with typed tokens
   before any model call; the schema check runs on the way back. Fictional
   person, example data. */

type Tok = { k: string; v: string; pii?: string; str?: boolean; indent?: number; close?: boolean };

const LINES: Tok[] = [
  { k: "intent", v: "refund", str: true },
  { k: "order", v: "ORD-55102", str: true },
  { k: "amount", v: "42.00" },
  { k: "customer", v: "{", indent: 0 },
  { k: "name", v: "Mara Ellison", pii: "[name_1]", str: true, indent: 1 },
  { k: "email", v: "mara.ellison@example.com", pii: "[email_1]", str: true, indent: 1 },
  { k: "phone", v: "+1 415 555 0182", pii: "[phone_1]", str: true, indent: 1 },
  { k: "", v: "}", indent: 0, close: true },
  { k: "message", v: "Card ending 4417 was charged twice, ship to 18 Alder Row", pii: "Card ending [card_1] was charged twice, ship to [address_1]", str: true },
];

export function Redaction() {
  const [view, setView] = useState<"raw" | "model">("model");
  const model = view === "model";
  return (
    <div className={s.panel} data-view={view}>
      <div className={s.bar}>
        <p className={s.name}>
          <b>refund_request</b>
          <span>Fictional customer · example data</span>
        </p>
        <div className={s.switch} role="radiogroup" aria-label="Show the payload" onKeyDown={(e) => radioKeys(e, (n) => setView(n === 0 ? "raw" : "model"))}>
          <button type="button" role="radio" aria-checked={!model} tabIndex={model ? -1 : 0} onClick={() => setView("raw")}>
            As received
          </button>
          <button type="button" role="radio" aria-checked={model} tabIndex={model ? 0 : -1} onClick={() => setView("model")}>
            As the model sees it
          </button>
        </div>
      </div>
      {/* One short line is announced on a switch, not the whole payload. */}
      <p className={s.sr} role="status">
        {model ? "Showing the payload as the model sees it: five personal values replaced with tokens." : "Showing the payload as received, with personal data."}
      </p>
      <pre className={s.code}>
        <code>
          <span className={s.p}>{"{"}</span>
          {"\n"}
          {LINES.map((l, i) => {
            const pad = "  ".repeat((l.indent ?? 0) + 1);
            if (l.close)
              return (
                <span key={i}>
                  {pad}
                  <span className={s.p}>{"},"}</span>
                  {"\n"}
                </span>
              );
            const isObj = l.v === "{";
            return (
              <span key={i} className={s.line} data-pii={l.pii ? "" : undefined}>
                {pad}
                <span className={s.k}>&quot;{l.k}&quot;</span>
                <span className={s.p}>: </span>
                {isObj ? (
                  <span className={s.p}>{"{"}</span>
                ) : l.pii ? (
                  <span key={view} className={s.swap} data-view={view}>
                    {model ? `"${l.pii}"` : `"${l.v}"`}
                  </span>
                ) : (
                  <span className={l.str ? s.str : s.num}>{l.str ? `"${l.v}"` : l.v}</span>
                )}
                {!isObj && i < LINES.length - 1 && <span className={s.p}>,</span>}
                {"\n"}
              </span>
            );
          })}
          <span className={s.p}>{"}"}</span>
        </code>
      </pre>
      <div className={s.foot}>
        <span className={s.check} data-ok="">
          <i aria-hidden="true" /> schema refund_request.v3 · valid
        </span>
        <span className={s.check}>
          <i aria-hidden="true" data-k={model ? "ok" : "warn"} />
          {model ? "5 fields tokenised before the model call" : "Never sent to a model in this form"}
        </span>
      </div>
    </div>
  );
}
