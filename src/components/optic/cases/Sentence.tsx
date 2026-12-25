"use client";

import { useId, useState } from "react";
import o from "../optic.module.css";
import s from "./concept.module.css";

const OWN = "Know what every contract commits you to";

/** One line of positioning, set as large as the page allows, and three places a buyer reads it. */
export function Sentence({ title }: { title: string }) {
  const [line, setLine] = useState(OWN);
  const id = useId();
  const text = line.trim() || "\u00a0";
  return (
    <div className={s.sentence}>
      <div className={`${o.wrap} ${s.write}`}>
        <h2 id="scene-title" className={o.body}>
          <label htmlFor={id}>{title}</label>
        </h2>
        {/* The line is set a second time behind the field, so the field is always as tall as its words. */}
        <div className={`${o.display} ${s.line}`} data-line={`${line} `}>
          <textarea id={id} rows={1} value={line} maxLength={56} autoComplete="off" spellCheck={false} onChange={(e) => setLine(e.target.value.replace(/\n/g, " "))} />
        </div>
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
