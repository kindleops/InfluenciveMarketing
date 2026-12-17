"use client";

import { useState, type CSSProperties } from "react";
import { useEntry } from "../shared-b/useEntry";
import s from "./week.module.css";

/*
 * How the services connect for a dental practice: one schedule that every
 * service writes to and is judged by. Each consult on the week carries the
 * procedure, where the patient came from and what happened, so the site,
 * search, the ads, the text agent and the follow-up are all counted in
 * chairs filled and plans accepted. The visitor picks a procedure.
 * Marenhill Dental is fictional; no patient is named.
 */

type Proc = "Implants" | "Aligners" | "New patients";
const PROCS: Proc[] = ["Implants", "Aligners", "New patients"];
type C = { p: Proc; src: string; out: "Accepted" | "Thinking it over" | "Booked" };
const DAYS: { d: string; c: C[] }[] = [
  { d: "Mon", c: [{ p: "New patients", src: "Maps", out: "Booked" }, { p: "Aligners", src: "Instagram", out: "Accepted" }] },
  { d: "Tue", c: [{ p: "Implants", src: "Search ad", out: "Thinking it over" }, { p: "New patients", src: "Website", out: "Booked" }, { p: "New patients", src: "Maps", out: "Booked" }] },
  { d: "Wed", c: [{ p: "Aligners", src: "Referral", out: "Thinking it over" }] },
  { d: "Thu", c: [{ p: "Implants", src: "Text agent", out: "Accepted" }, { p: "New patients", src: "Recall email", out: "Booked" }] },
  { d: "Fri", c: [{ p: "Aligners", src: "Instagram", out: "Accepted" }, { p: "New patients", src: "Maps", out: "Booked" }] },
  { d: "Sat", c: [{ p: "Implants", src: "Website", out: "Accepted" }, { p: "Implants", src: "Text agent", out: "Booked" }, { p: "New patients", src: "Search ad", out: "Booked" }] },
];

export function Week() {
  const [ref, state] = useEntry<HTMLElement>();
  const [on, setOn] = useState<Proc>("Implants");
  const all = DAYS.flatMap((d) => d.c).filter((c) => c.p === on);
  const accepted = all.filter((c) => c.out === "Accepted").length;
  return (
    <article ref={ref} className={s.wk} data-stage={state} aria-label="The week's consults">
      <header className={s.head}>
        <p className={s.house}>Marenhill Dental · week of Apr 27</p>
        <p className={s.count} aria-live="polite">
          {on}: <b>{all.length}</b> visits · <b>{accepted}</b> plans accepted
        </p>
      </header>
      <div className={s.filters} role="group" aria-label="Procedure">
        {PROCS.map((p) => (
          <button key={p} type="button" className={s.filter} aria-pressed={on === p} onClick={() => setOn(p)}>
            {p}
          </button>
        ))}
      </div>
      <div className={s.days}>
        {DAYS.map((d, i) => (
          <div key={d.d} className={s.day} style={{ "--i": i } as CSSProperties}>
            <p className={s.dn}>{d.d}</p>
            {d.c.map((c, k) => (
              <p key={k} className={s.chip} data-dim={c.p !== on ? "" : undefined} data-out={c.out}>
                <b>{c.src}</b>
                <small>{c.out}</small>
              </p>
            ))}
          </div>
        ))}
      </div>
      <p className={s.foot}>Every channel, counted in chairs filled.</p>
    </article>
  );
}
