"use client";

import { useId, useState } from "react";
import l from "../lower.module.css";
import s from "./feature.module.css";

/*
 * "Same question, different access": the assistant answers from what the
 * person asking may read. Choose who is asking and what; the sources it
 * may use, the ones withheld, and the answer (or the refusal) change with
 * them. A model that can't find it in the sources says so.
 */

type Role = "tech" | "sales" | "hr";
const ROLES: { id: Role; name: string }[] = [
  { id: "tech", name: "Field technician" },
  { id: "sales", name: "Sales rep" },
  { id: "hr", name: "HR manager" },
];

type Doc = { name: string; for: Role[] };
const QUESTIONS: { q: string; docs: Doc[]; answer: Partial<Record<Role, string>>; none: string }[] = [
  {
    q: "Can a customer recalibrate the WR-400 themselves?",
    docs: [
      { name: "WR-400 Service Manual §9", for: ["tech"] },
      { name: "Customer FAQ, calibration", for: ["tech", "sales"] },
    ],
    answer: {
      tech: "Yes, for the routine two-point check (Service Manual §9). A full recalibration needs the reference kit and a technician visit.",
      sales: "Yes, the routine two-point check is in the customer FAQ. Anything beyond that is a service visit.",
    },
    none: "I can’t find this in the documents you have access to. Ask the service team.",
  },
  {
    q: "What is the discount ceiling for a three-unit order?",
    docs: [
      { name: "Pricing policy 2027", for: ["sales"] },
      { name: "Board pricing memo", for: [] },
    ],
    answer: { sales: "Up to the regional tier in the 2027 pricing policy; beyond it needs the sales director’s approval." },
    none: "That isn’t in the documents you can read. Pricing questions go to your sales lead.",
  },
  {
    q: "How many vacation days carry over into 2027?",
    docs: [
      { name: "Employee handbook §4.2", for: ["tech", "sales", "hr"] },
      { name: "Individual leave balances", for: ["hr"] },
    ],
    answer: {
      tech: "Up to five days carry over (Employee handbook §4.2). Your own balance is in the HR portal.",
      sales: "Up to five days carry over (Employee handbook §4.2). Your own balance is in the HR portal.",
      hr: "Up to five days carry over (handbook §4.2). Balances for your team are in the leave report, which you can open.",
    },
    none: "",
  },
];

export function Access() {
  const id = useId();
  const [role, setRole] = useState<Role>("tech");
  const [qi, setQi] = useState(0);
  const q = QUESTIONS[qi];
  const answer = q.answer[role];
  return (
    <section className={l.feature} id="access" aria-labelledby="access-title">
      <div className={`${l.wrap} ${l.featureGrid}`}>
        <div>
          <h2 id="access-title" className={l.title}>
            Same question, different access.
          </h2>
          <p className={l.featureLead}>An assistant should answer from what the person asking may read, and say so when the answer isn’t there. Change who is asking.</p>
        </div>

        <div className={s.app}>
          <div className={s.controls}>
            <fieldset className={s.roles}>
              <legend>Asking as</legend>
              <div className={s.seg}>
                {ROLES.map((r) => (
                  <label key={r.id}>
                    <input type="radio" name={`${id}-role`} checked={role === r.id} onChange={() => setRole(r.id)} />
                    <span>{r.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className={s.qs}>
              <legend>Question</legend>
              {QUESTIONS.map((x, i) => (
                <label key={x.q} className={s.qOpt}>
                  <input type="radio" name={`${id}-q`} checked={qi === i} onChange={() => setQi(i)} />
                  <span>{x.q}</span>
                </label>
              ))}
            </fieldset>
          </div>
          <div className={s.result} aria-live="polite">
            <ul className={s.docs} role="list" aria-label="Sources">
              {q.docs.map((d) => {
                const ok = d.for.includes(role);
                return (
                  <li key={d.name} data-ok={ok ? "" : undefined}>
                    <b>{d.name}</b>
                    <span>{ok ? "Readable" : "Withheld"}</span>
                  </li>
                );
              })}
            </ul>
            <p className={s.answer} data-none={answer ? undefined : ""} key={`${role}-${qi}`}>
              {answer ?? q.none}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
