"use client";

import { useState } from "react";
import s from "./boundary.module.css";

/*
 * How the services connect, shown as what holds them apart: one sheet
 * that says what each system is allowed to see. The site, the ads, the
 * emails, the text agent and the reports all work from the same patients,
 * and none of them sees more than its job needs. The visitor picks a
 * system and reads its row. Tollenby Health is fictional; this is how a
 * practice might set it, agreed with its own privacy officer.
 */

const KINDS = ["Contact details", "Appointment time", "Clinic", "Reason for visit", "Clinical notes"];
type Row = { name: string; by: string; sees: boolean[]; note: string };
const ROWS: Row[] = [
  { name: "Website & booking", by: "Web design & development", sees: [true, true, true, false, false], note: "Takes the booking and hands it to the schedule. The reason for the visit is asked inside the clinic\u2019s own system." },
  { name: "Ad platforms", by: "Paid media", sees: [false, false, false, false, false], note: "At most, that a booking happened, sent from the server, if the privacy officer allows it. No page address, no visit type, no person." },
  { name: "Email & texts", by: "Email & automation", sees: [true, true, true, false, false], note: "Reminders and recalls name a time and a place, never a reason or a specialty." },
  { name: "Text agent", by: "AI agents", sees: [true, true, true, false, false], note: "Moves appointments inside the clinic\u2019s rules. Anything about care goes to the care team, unanswered." },
  { name: "Reports", by: "Analytics", sees: [false, false, true, false, false], note: "Counts by clinic and source, never a person; any count under ten is hidden." },
  { name: "Schedule service", by: "Web apps & backend", sees: [true, true, true, true, false], note: "Reads and writes appointments through the clinical system\u2019s standard interface; notes stay in that system." },
];

export function Boundary() {
  const [pick, setPick] = useState(1);
  const r = ROWS[pick];
  return (
    <article className={s.sheet} aria-label="What each system is allowed to see">
      <header className={s.head}>
        <p className={s.word}>Tollenby Health</p>
        <p className={s.meta}>Data boundaries · agreed with the practice&rsquo;s privacy officer</p>
      </header>

      <div className={s.systems} role="group" aria-label="System">
        {ROWS.map((row, i) => (
          <button key={row.name} type="button" className={s.sys} aria-pressed={i === pick} onClick={() => setPick(i)}>
            {row.name}
          </button>
        ))}
      </div>

      <ul key={pick} className={s.kinds} role="list">
        {KINDS.map((kind, i) => (
          <li key={kind} className={s.kind} data-sees={r.sees[i] ? "" : undefined}>
            <span>{kind}</span>
            <span className={s.verdict}>{r.sees[i] ? "Sees" : "Never sees"}</span>
          </li>
        ))}
      </ul>

      <p className={s.note}>
        <span className={s.by}>{r.by}</span>
        <span>{r.note}</span>
      </p>
    </article>
  );
}
