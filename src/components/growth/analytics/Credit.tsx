"use client";

import { useId, useState } from "react";
import { Field } from "../Field";
import t from "../tool.module.css";
import s from "./credit.module.css";

/*
 * "Who gets the credit?": one sale and the journey before it, the visitor's
 * own, credited five ways. Last click and first click give it all to one
 * touch; linear splits it evenly; position-based gives the first and last
 * touch two fifths each and shares the rest; time decay halves a touch's
 * weight for every seven days before the sale. Worked out in the page.
 * The point it makes: the model is a choice, and each choice tells a
 * different channel it is working.
 */

const CHANNELS = ["Paid social", "Paid search", "Organic search", "Email", "Direct", "Referral"] as const;
type Channel = (typeof CHANNELS)[number];
const START = { value: 1240, touches: 4, path: ["Paid social", "Organic search", "Email", "Direct"] as Channel[] };
const DAYS = [21, 9, 3, 0];
const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const MODELS = ["Last click", "First click", "Linear", "Position-based", "Time decay"];

function weights(model: string, n: number, days: number[]) {
  if (model === "Last click") return days.map((_, i) => (i === n - 1 ? 1 : 0));
  if (model === "First click") return days.map((_, i) => (i === 0 ? 1 : 0));
  if (model === "Linear") return days.map(() => 1 / n);
  if (model === "Position-based") {
    if (n === 2) return [0.5, 0.5];
    return days.map((_, i) => (i === 0 || i === n - 1 ? 0.4 : 0.2 / (n - 2)));
  }
  const raw = days.map((d) => Math.pow(0.5, d / 7));
  const sum = raw.reduce((a, b) => a + b, 0);
  return raw.map((r) => r / sum);
}

export function Credit({ guide }: { guide: string }) {
  const id = useId();
  const [v, setV] = useState(START);
  const days = DAYS.slice(4 - v.touches);
  const path = v.path.slice(4 - v.touches);
  const totals = (model: string) => {
    const w = weights(model, v.touches, days);
    const by = new Map<Channel, number>();
    path.forEach((c, i) => by.set(c, (by.get(c) ?? 0) + w[i] * v.value));
    return by;
  };
  const used = Array.from(new Set(path));
  const spread = used.map((c) => {
    const xs = MODELS.map((m) => totals(m).get(c) ?? 0);
    return { c, lo: Math.min(...xs), hi: Math.max(...xs) };
  });
  const widest = spread.reduce((a, b) => (b.hi - b.lo > a.hi - a.lo ? b : a), spread[0]);
  const setTouch = (i: number, c: Channel) => setV((x) => ({ ...x, path: x.path.map((p, j) => (j === i ? c : p)) }));
  return (
    <div className={t.frame}>
      <div className={t.bar}>
        <span className={t.barTitle}>Attribution</span>
        <span className={t.barNote}>Worked out in your browser</span>
        <button type="button" className={t.reset} onClick={() => setV(START)}>
          Reset
        </button>
      </div>
      <div className={t.body}>
        <div className={t.fields}>
          <Field label="Order value" value={v.value} min={20} max={3000} step={10} format={usd} onChange={(n) => setV((x) => ({ ...x, value: n }))} />
          <Field label="Touches before the sale" value={v.touches} min={2} max={4} step={1} format={(n) => String(n)} onChange={(n) => setV((x) => ({ ...x, touches: n }))} />
          <fieldset className={s.path}>
            <legend>The journey, oldest first</legend>
            {path.map((c, i) => {
              const slot = 4 - v.touches + i;
              return (
                <label key={slot} className={s.touch} htmlFor={`${id}-${slot}`}>
                  <span>{days[i] === 0 ? "Day of the sale" : `${days[i]} days before`}</span>
                  <select id={`${id}-${slot}`} value={c} onChange={(e) => setTouch(slot, e.target.value as Channel)}>
                    {CHANNELS.map((ch) => (
                      <option key={ch}>{ch}</option>
                    ))}
                  </select>
                </label>
              );
            })}
          </fieldset>
        </div>
        <div className={t.out}>
          <p className={t.kicker}>The same sale, credited five ways</p>
          <ul className={s.models} role="list">
            {MODELS.map((m) => {
              const by = totals(m);
              return (
                <li key={m}>
                  <span className={s.modelName}>{m}</span>
                  <span className={s.stack} role="img" aria-label={used.map((c) => `${c} ${usd(by.get(c) ?? 0)}`).join(", ")}>
                    {used.map((c) => (
                      <span key={c} data-ch={c} style={{ flexGrow: Math.max(0.0001, by.get(c) ?? 0) }} />
                    ))}
                  </span>
                </li>
              );
            })}
          </ul>
          <span className={s.legend} aria-hidden="true">
            {used.map((c) => (
              <span key={c} data-ch={c}>
                <i />
                {c}
              </span>
            ))}
          </span>
          <p className={t.sentence} aria-live="polite">
            Depending on the model, <b>{widest.c.toLowerCase()}</b> earned anywhere from <b>{usd(widest.lo)}</b> to <b>{usd(widest.hi)}</b> of this sale. A model picks the answer; a holdout test checks it.
          </p>
          <p className={t.cta}>
            <a href={guide}>How the common models differ</a>
          </p>
        </div>
      </div>
    </div>
  );
}
