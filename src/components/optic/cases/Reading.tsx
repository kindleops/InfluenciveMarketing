"use client";

import { useState } from "react";
import { Choice } from "../controls";
import controls from "../controls.module.css";
import o from "../optic.module.css";
import s from "./biluxr.module.css";

/* The brief and the reading are the ones on the staff capture; the record is rebuilt to be tried. */
const FIELDS = [
  { key: "when", name: "When", value: "This week", from: "later this week" },
  { key: "party", name: "Party", value: "6 people", from: "Dinner for six" },
] as const;
type Key = (typeof FIELDS)[number]["key"];

export function Reading() {
  const [ticked, setTicked] = useState<Key[]>([]);
  const lit = (k: Key) => (ticked.includes(k) ? "" : undefined);
  const flip = (k: Key) => setTicked((t) => (t.includes(k) ? t.filter((x) => x !== k) : [...t, k]));
  return (
    <div className={`${o.wrap} ${s.reading}`}>
      <div className={s.readingHead}>
        <h2 id="reading-title" className={o.headline}>
          The AI reads, and a person ticks what is true
        </h2>
        <p className={o.lede}>Tick a line. Until you do, nothing it read reaches the request.</p>
      </div>
      <blockquote className={s.brief}>
        <mark data-lit={lit("party")}>Dinner for six</mark> <mark data-lit={lit("when")}>later this week</mark>, two of them are clients visiting from Zurich. Somewhere quiet enough to talk, excellent wine list. Around 8.
      </blockquote>
      <div className={s.desk}>
        <fieldset className={controls.choices}>
          <legend>Read from the brief, awaiting review</legend>
          {FIELDS.map((f) => (
            <Choice key={f.key} type="checkbox" checked={ticked.includes(f.key)} onChange={() => flip(f.key)} note={`from “${f.from}”`}>
              {f.name}: {f.value.toLowerCase()}
            </Choice>
          ))}
        </fieldset>
        <dl className={s.record} aria-live="polite">
          <div>
            <dt>Request</dt>
            <dd data-on="">Dining</dd>
          </div>
          {FIELDS.map((f) => (
            <div key={f.key}>
              <dt>{f.name}</dt>
              <dd data-on={lit(f.key)}>{ticked.includes(f.key) ? f.value : "Not set"}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className={o.small}>Rebuilt from the staff screen to try here. On the captured screen the reading comes from a labeled demo heuristic, because no AI key was present.</p>
    </div>
  );
}
