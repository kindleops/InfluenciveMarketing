"use client";

import { useState } from "react";
import { Field } from "../controls";
import o from "../optic.module.css";
import s from "./thiswebsite.module.css";

/* The limits of src/seo/quality.ts, applied to what is typed here. */
type Props = { name: string; title: string; description: string; words: number; least: number; faqs: number };

const chars = (n: number) => `${n} ${n === 1 ? "character" : "characters"}`;

export function Gate({ name, title: ownTitle, description: ownText, words, least, faqs }: Props) {
  const [title, setTitle] = useState(ownTitle);
  const [text, setText] = useState(ownText);
  const t = title.trim().length;
  const d = text.trim().length;
  const titleOk = t > 0 && t <= 60;
  const textOk = d >= 110 && d <= 165;
  const why = [
    t === 0 ? "it has no title" : t > 60 ? `the title is ${chars(t - 60)} too long` : "",
    d < 110 ? `the description is ${chars(110 - d)} too short` : d > 165 ? `the description is ${chars(d - 165)} too long` : "",
  ].filter(Boolean);
  const passes = titleOk && textOk;
  const changed = title !== ownTitle || text !== ownText;
  return (
    <div className={`${o.wrap} ${s.gate}`} data-passes={passes ? "" : undefined}>
      <p className={s.verdict} aria-live="polite">
        {passes ? "This page is published" : "This page stays unpublished"}
        <span>{passes ? `It has ${words.toLocaleString("en-US")} words where ${least} are asked for, and ${faqs} questions answered.` : `${why.join(", and ").replace(/^./, (c) => c.toUpperCase())}.`}</span>
      </p>
      <div className={s.fields}>
        <Field label={`Title of our page on ${name}`} large bad={!titleOk}>
          {(id) => <textarea id={id} rows={2} value={title} maxLength={120} onChange={(e) => setTitle(e.target.value.replace(/\n/g, " "))} />}
        </Field>
        <p className={s.length} data-ok={titleOk ? "" : undefined}>
          {t} of 60 characters
        </p>
        <Field label="Its description" bad={!textOk}>
          {(id) => <textarea id={id} rows={4} value={text} maxLength={260} onChange={(e) => setText(e.target.value)} />}
        </Field>
        <p className={s.length} data-ok={textOk ? "" : undefined}>
          {d} characters, between 110 and 165
        </p>
        <button
          type="button"
          className={`${o.link} ${s.back}`}
          data-on={changed ? "" : undefined}
          onClick={() => {
            setTitle(ownTitle);
            setText(ownText);
          }}
        >
          Put our own words back
        </button>
      </div>
    </div>
  );
}
