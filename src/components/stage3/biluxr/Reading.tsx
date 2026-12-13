"use client";

import Image from "next/image";
import { useState } from "react";
import d from "./devices.module.css";
import s from "./reading.module.css";

/* The reading waits. Left: the staff workspace capture under an optical loupe
   held over the Biluxr AI panel, so the real "Awaiting review" state is read
   at legible size. Right: the review rule itself, re-set in type from that
   panel, for the visitor to operate. Nothing in the record changes until a
   field is ticked and applied by the person at the desk. */

type Shot = { src: string; alt: string };

/* Loupe geometry, in fractions of the 1600 × 1000 capture. */
const CX = 1338 / 1600; // centre of the AI panel
const CY = 858 / 1000;
const ZOOM = 1.85; // magnification relative to the screen
const LENS = 0.42; // lens diameter as a fraction of the screen width
const inner = {
  width: `${((ZOOM / LENS) * 100).toFixed(2)}%`,
  left: `${((0.5 - (CX * ZOOM) / LENS) * 100).toFixed(2)}%`,
  top: `${((0.5 - CY * (ZOOM / LENS) * 0.625) * 100).toFixed(2)}%`,
};

/* Re-set from the capture: the brief summary and the two proposed fields. */
const BRIEF = "Dinner for six later this week — two of them are clients visiting from Zurich.";
const FIELDS = [
  { key: "when", label: "When", value: "this week" },
  { key: "party", label: "Party", value: "6" },
] as const;
type FieldKey = (typeof FIELDS)[number]["key"];

export function Reading({ shot, basis }: { shot: Shot; basis: string }) {
  const [ticked, setTicked] = useState<Record<FieldKey, boolean>>({ when: false, party: false });
  const [applied, setApplied] = useState<Record<FieldKey, boolean> | null>(null);
  const count = FIELDS.filter((f) => ticked[f.key]).length;

  const apply = () => setApplied({ ...ticked });
  const reset = () => {
    setTicked({ when: false, party: false });
    setApplied(null);
  };
  const appliedCount = applied ? FIELDS.filter((f) => applied[f.key]).length : 0;

  return (
    <div className={s.reading}>
      <figure className={s.evidence}>
        <div className={s.deskWrap}>
          <div className={`${d.display} ${s.desk}`}>
            <div className={d.displayBody}>
              <div className={d.displayScreen}>
                <Image src={shot.src} alt={shot.alt} fill sizes="(max-width: 900px) 94vw, 58vw" quality={82} className={d.img} />
                <span className={d.glass} aria-hidden />
              </div>
            </div>
          </div>
          <div className={s.loupe} aria-hidden>
            <div className={s.lensInner} style={inner}>
              <Image src={shot.src} alt="" fill sizes="(max-width: 900px) 220vw, 1600px" quality={82} className={s.lensImg} />
            </div>
            <span className={s.lensGlass} />
          </div>
        </div>
        <figcaption className={s.figcap}>
          <span className={s.capTitle}>The capture, under the loupe.</span> The Biluxr AI panel in the staff workspace, marked Awaiting review. {basis}.
        </figcaption>
      </figure>

      <div className={s.bench}>
        <p className={s.benchLabel}>Try the rule. Re-set in type from the capture to show how review works; the product’s own code is not running here.</p>

        <div className={s.panel} data-state={applied ? "reviewed" : "awaiting"}>
          <div className={s.panelHead}>
            <span className={s.panelName}>Biluxr AI</span>
            <span className={s.state} aria-live="polite">
              <span className={s.stateDot} aria-hidden />
              {applied ? `Reviewed · ${appliedCount} of ${FIELDS.length} applied` : "Awaiting review"}
            </span>
          </div>
          <p className={s.brief}>{BRIEF}</p>
          <fieldset className={s.fields} disabled={!!applied}>
            <legend className={s.legend}>Tick what may apply to the request</legend>
            {FIELDS.map((f) => (
              <label key={f.key} className={s.field}>
                <input
                  type="checkbox"
                  checked={ticked[f.key]}
                  onChange={(e) => setTicked((t) => ({ ...t, [f.key]: e.target.checked }))}
                  className={s.check}
                />
                <span className={s.box} aria-hidden />
                <span className={s.fieldLabel}>{f.label}</span>
                <span className={s.fieldValue}>{f.value}</span>
              </label>
            ))}
          </fieldset>
          <div className={s.actions}>
            {applied ? (
              <button type="button" className={s.ghost} onClick={reset}>
                Start again
              </button>
            ) : (
              <button type="button" className={s.apply} onClick={apply} disabled={count === 0}>
                {count === 0 ? "Tick a field to apply it" : `Apply ${count} ticked field${count > 1 ? "s" : ""}`}
              </button>
            )}
          </div>
        </div>

        <div className={s.record}>
          <p className={s.recordHead}>
            <span>The request</span>
            <span className={s.recordSub}>Internal fields, as the concierge sees them</span>
          </p>
          <dl className={s.recordRows}>
            {FIELDS.map((f) => {
              const on = !!applied?.[f.key];
              return (
                <div key={f.key} className={s.recordRow} data-on={on || undefined}>
                  <dt>{f.label}</dt>
                  <dd key={on ? "on" : "off"}>{on ? f.value : "Not set"}</dd>
                  <dd className={s.by}>{on ? "Applied by a person" : applied ? "Left out by the reviewer" : "Waiting"}</dd>
                </div>
              );
            })}
          </dl>
          <p className={s.log} aria-live="polite">
            {applied
              ? appliedCount
                ? `${appliedCount} field${appliedCount > 1 ? "s" : ""} applied after review. Everything left unticked stayed out of the request.`
                : "Nothing applied."
              : "Nothing has been applied. The reading waits for a person."}
          </p>
        </div>
      </div>
    </div>
  );
}
