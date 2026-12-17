import type { CSSProperties } from "react";
import { Plate } from "../Plate";
import { Tag, Win } from "./Win";
import s from "./inbox.module.css";

/*
 * /insights/ai-is-infrastructure: AI as one step inside a workflow. Inbound
 * requests are classified and routed, with a confidence threshold that sends
 * the edge case to a person, which is the essay's first example. The first
 * state is the inbox as it arrives, unsorted: who wrote, when, and what.
 */
const ITEMS: { from: string; at: string; text: string; label: string; conf: number; route: string; tone: "ok" | "warn" }[] = [
  { from: "Web form", at: "8:02 AM", text: "Quote for cleaning two floors, about 40 desks", label: "Sales", conf: 0.96, route: "Routed to sales", tone: "ok" },
  { from: "Email", at: "8:09 AM", text: "Charged twice on the last invoice", label: "Billing", conf: 0.93, route: "Routed to finance", tone: "ok" },
  { from: "Chat", at: "8:15 AM", text: "Can you also do the warehouse next door?", label: "Sales or support", conf: 0.61, route: "A person decides", tone: "warn" },
  { from: "Email", at: "8:21 AM", text: "When is the crew coming on Thursday?", label: "Scheduling", conf: 0.97, route: "Answered from the calendar", tone: "ok" },
];

export function InboxPlate({ bare }: { bare?: boolean }) {
  return (
    <Plate label="Inbound requests classified and routed, with edge cases sent to a person" caption="The model is one step with an owner and a fallback: below the threshold, a person decides." bare={bare}>
      <Win title="Inbound" meta="Threshold 0.80" glyph={<Glyph />}>
        <ul className={s.list} role="list">
          {ITEMS.map((it, i) => (
            <li key={it.text} className={s.item} style={{ "--i": i } as CSSProperties} data-tone={it.tone}>
              <span className={s.from}>{it.from}</span>
              <span className={s.text}>{it.text}</span>
              <span className={s.out}>
                <span className={s.wait}>{it.at}</span>
                <span className={s.done}>
                  <span className={s.label}>
                    {it.label} <b>{it.conf.toFixed(2)}</b>
                  </span>
                  <Tag tone={it.tone}>{it.route}</Tag>
                </span>
              </span>
            </li>
          ))}
        </ul>
      </Win>
    </Plate>
  );
}

function Glyph() {
  return (
    <svg width="11" height="11" viewBox="0 0 12 12">
      <path d="M1.5 7h2.5l1 1.5h2L8 7h2.5M1.5 7l1.5-5h6l1.5 5v3h-9z" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  );
}
