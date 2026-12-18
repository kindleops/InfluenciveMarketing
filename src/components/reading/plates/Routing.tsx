import type { CSSProperties } from "react";
import { Plate } from "../Plate";
import { Tag, Win } from "./Win";
import s from "./routing.module.css";

/*
 * /playbooks/speed-to-lead: one quote request as it arrives, then routed by
 * the playbook's rules (match first, then territory, then rotation) to a
 * named owner, with the follow-up cadence the playbook sets out for a
 * high-intent lead.
 */
const RULES = [
  { rule: "Existing account or open deal?", result: "No match" },
  { rule: "Territory from ZIP code", result: "East team" },
  { rule: "Rotation within the team", result: "Next rep in line" },
  { rule: "Notify on phone, one tap to call", result: "Sent" },
];
const TOUCHES = [
  { when: "Immediately", how: "Phone, then email" },
  { when: "Later the same day", how: "Phone and text" },
  { when: "Next business day", how: "Email" },
  { when: "Later that week", how: "Phone" },
  { when: "The following week", how: "Email" },
];

export function RoutingPlate({ bare }: { bare?: boolean }) {
  return (
    <Plate label="An inbound lead routed to an owner, with its follow-up cadence" caption="Routed by a few written rules, owned by a named person, followed up on a set cadence." bare={bare}>
      <Win title="New quote request" meta="Web form" glyph={<Glyph />}>
        <div className={s.grid}>
          <div className={s.lead}>
            <dl className={s.fields}>
              <div>
                <dt>Service</dt>
                <dd>Managed IT</dd>
              </div>
              <div>
                <dt>Company size</dt>
                <dd>40 people</dd>
              </div>
              <div>
                <dt>ZIP code</dt>
                <dd>02116</dd>
              </div>
            </dl>
            <p className={s.owner}>
              <span>Owner</span>
              <span className={s.ownerState}>
                <Tag tone="bad" className={s.oA}>
                  Unassigned
                </Tag>
                <Tag tone="ok" className={s.oB}>
                  East team, next rep
                </Tag>
              </span>
            </p>
          </div>
          <ol className={s.rules} role="list">
            {RULES.map((r, i) => (
              <li key={r.rule} style={{ "--i": i } as CSSProperties}>
                <span className={s.tick} aria-hidden="true">
                  <svg width="9" height="9" viewBox="0 0 12 12">
                    <path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className={s.rule}>{r.rule}</span>
                <span className={s.result}>{r.result}</span>
              </li>
            ))}
          </ol>
        </div>
        <ol className={s.cadence} role="list" aria-label="Follow-up cadence">
          {TOUCHES.map((t, i) => (
            <li key={t.when} data-first={i === 0 ? "" : undefined}>
              <span className={s.pip} aria-hidden="true" />
              <b>{t.when}</b>
              <span>{t.how}</span>
            </li>
          ))}
        </ol>
      </Win>
    </Plate>
  );
}

function Glyph() {
  return (
    <svg width="11" height="11" viewBox="0 0 12 12">
      <path d="M1.5 6h6M5.5 3l3 3-3 3M10.5 1.5v9" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
