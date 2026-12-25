"use client";

import { useState } from "react";
import { Segments } from "../controls";
import o from "../optic.module.css";
import s from "./thiswebsite.module.css";

/*
 * What the intake does when something behind it fails, as its route decides
 * it (src/app/api/inquiry) and as the form tells the visitor (IntakeFlow).
 */
const FAILS = [
  { key: "none", label: "Nothing" },
  { key: "mail", label: "Email" },
  { key: "store", label: "Records" },
  { key: "both", label: "Both" },
] as const;
type Fails = (typeof FAILS)[number]["key"];

const TOLD: Record<Fails, { visitor: string; brief: string; team: string }> = {
  none: { visitor: "Your brief was delivered. Here is what happens next.", brief: "Saved in our records", team: "Told by email" },
  mail: { visitor: "Your brief is saved in our system and waiting for review. Here is what happens next.", brief: "Saved in our records", team: "Alerted in our workspace instead" },
  store: { visitor: "Your brief was delivered. Here is what happens next.", brief: "Kept in the email", team: "Told by email" },
  both: { visitor: "We couldn’t deliver your brief, so nothing reached us. Please try again, or email us.", brief: "Still in the form", team: "Not told, so the visitor is" },
};

export function Brief() {
  const [fails, setFails] = useState<Fails>("mail");
  const t = TOLD[fails];
  return (
    <div className={`${o.wrap} ${s.brief}`}>
      <div className={s.fails}>
        <p className={o.sub} aria-hidden="true">
          What fails
        </p>
        <Segments label="What fails" options={FAILS} value={fails} onChange={setFails} wide />
      </div>
      <div className={s.told} aria-live="polite" data-lost={fails === "both" ? "" : undefined}>
        <p className={s.visitor}>
          <span>The visitor reads</span>“{t.visitor}”
        </p>
        <dl>
          <div>
            <dt>The brief</dt>
            <dd>{t.brief}</dd>
          </div>
          <div>
            <dt>The team</dt>
            <dd>{t.team}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
