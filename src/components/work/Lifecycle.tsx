"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import type { WorkShot, WorkShowcase } from "@/content/work";
import { Lightbox } from "./Lightbox";
import { ShotImg, shotNamed } from "./Shot";
import s from "./Lifecycle.module.css";

type Lifecycle = Extract<WorkShowcase, { type: "lifecycle" }>;

/**
 * SignPro's walkthrough: a lifecycle rail of real buttons over one stage.
 * The rail is a set of steps (aria-current="step"); the arrow keys move
 * along it, Home and End jump to either end. Every screen opens enlarged.
 */
export function Lifecycle({ showcase, shots }: { showcase: Lifecycle; shots: WorkShot[] }) {
  const [i, setI] = useState(0);
  const [box, setBox] = useState<number | null>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const steps = showcase.steps;
  const n = steps.length;
  const step = steps[i];

  /* Every screen in the walkthrough, in order, for the lightbox. */
  const all: WorkShot[] = [];
  for (const st of steps) {
    for (const name of [st.shot, st.mobile]) {
      const x = shotNamed(shots, name);
      if (x && !all.includes(x)) all.push(x);
    }
  }
  const desk = shotNamed(shots, step.shot);
  const phone = shotNamed(shots, step.mobile);

  const go = (k: number, focus = false) => {
    const next = Math.max(0, Math.min(n - 1, k));
    setI(next);
    if (focus) buttons.current[next]?.focus();
  };
  const onRailKey = (e: KeyboardEvent) => {
    const map: Record<string, number> = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: n - 1 };
    if (e.key in map) {
      e.preventDefault();
      go(map[e.key], true);
    }
  };

  return (
    <div className={s.sheet}>
      <div className={s.head}>
        <p className={s.kicker}>{showcase.title}</p>
        <p className={s.intro}>{showcase.intro}</p>
      </div>

      <div className={s.railWrap}>
        <ol className={s.rail} aria-label="Agreement lifecycle" onKeyDown={onRailKey}>
          {steps.map((st, k) => (
            <li key={st.station} data-done={k < i || undefined} data-current={k === i || undefined}>
              <button
                ref={(el) => {
                  buttons.current[k] = el;
                }}
                type="button"
                aria-current={k === i ? "step" : undefined}
                tabIndex={k === i ? 0 : -1}
                onClick={() => go(k)}
              >
                {st.station}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <p className={s.sr} aria-live="polite">
        Step {i + 1} of {n}: {step.title}
      </p>

      <div className={s.stage}>
        <figure key={i} className={`${s.figure} ${s.page}`} data-phone={phone ? "" : undefined}>
          {desk && (
            <button type="button" className={s.frame} onClick={() => setBox(all.indexOf(desk))} aria-label={`Enlarge: ${desk.caption}`}>
              <ShotImg shot={desk} sizes="(min-width: 1480px) 1000px, (min-width: 1000px) 66vw, 90vw" eager={i === 0} />
            </button>
          )}
          {phone && (
            <button type="button" className={s.phone} onClick={() => setBox(all.indexOf(phone))} aria-label={`Enlarge: ${phone.caption}`}>
              <ShotImg shot={phone} sizes="(min-width: 720px) 176px, 46vw" eager={i === 0} />
            </button>
          )}
        </figure>

        <div key={`note-${i}`} className={s.note}>
          <p className={s.step}>
            {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")} · {step.station}
          </p>
          <h3 className={s.title}>{step.title}</h3>
          <p className={s.caption}>{step.caption}</p>
          {desk?.redacted && <p className={s.redacted}>{desk.redacted}</p>}
          <div className={s.controls}>
            <button type="button" className={s.btn} onClick={() => go(i - 1)} disabled={i === 0}>
              Previous
            </button>
            <button type="button" className={s.btn} data-primary="" onClick={() => go(i + 1)} disabled={i === n - 1}>
              Next step
            </button>
          </div>
        </div>
      </div>

      <Lightbox shots={all} index={box} onClose={() => setBox(null)} onIndex={setBox} />
    </div>
  );
}
