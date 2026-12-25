"use client";

import { useState } from "react";
import { Field } from "../controls";
import o from "../optic.module.css";
import s from "./concept.module.css";

const OWN = "Know what every contract commits you to";

/** One line of positioning, and three places a buyer reads it. */
export function Sentence() {
  const [line, setLine] = useState(OWN);
  const text = line.trim() || " ";
  return (
    <div className={s.sentence}>
      <div className={`${o.wrap} ${s.write}`}>
        <Field label="The sentence" large>
          {(id) => <input id={id} value={line} maxLength={56} autoComplete="off" onChange={(e) => setLine(e.target.value)} />}
        </Field>
      </div>
      <div className={s.places} aria-hidden="true">
        <div className={s.site}>
          <p>{text}</p>
          <span>Clauses, dates and renewals in one place, for the people who answer for them.</span>
          <i>See it with your own contract</i>
        </div>
        <div className={s.slide}>
          <p>{text}</p>
          <span>Page one of the sales deck</span>
        </div>
        <div className={s.ad}>
          <p>{text}</p>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        The website, the sales deck and the ad now read: {text}
      </p>
    </div>
  );
}
