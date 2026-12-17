"use client";

import { useState, useSyncExternalStore } from "react";
import type { WorkShot } from "@/content/work";
import { Lightbox } from "@/components/work/Lightbox";
import { Browser } from "../Parts";
import s from "./walk.module.css";

export type WalkStep = {
  label: string;
  title: string;
  caption: string;
  /** The desktop screen; a step without one shows the phone alone. */
  shot?: WorkShot;
  phone?: WorkShot;
};

/**
 * A product's captures as one window you step through: the screen in a
 * light browser frame (with the phone beside it when there is one), the
 * step's name and what it shows, and a rail of every step. Previous and
 * Next step, the rail and the arrow keys move it; the screen opens enlarged.
 * The first step is in the server HTML, complete.
 */
export function Walkthrough({ steps, rail, url, all }: { steps: WalkStep[]; rail: string; url: string; all: WorkShot[] }) {
  const [at, setAt] = useState(0);
  // The step buttons wait for hydration, so an early tap is never lost.
  const live = useSyncExternalStore(noop, () => true, () => false);
  const [big, setBig] = useState<number | null>(null);
  const step = steps[at]!;
  const last = steps.length - 1;
  const go = (i: number) => setAt(Math.max(0, Math.min(last, i)));
  const open = (shot: WorkShot) => setBig(Math.max(0, all.findIndex((x) => x.src === shot.src)));

  return (
    <div
      className={s.walk}
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).closest("dialog")) return;
        if (e.key === "ArrowRight") go(at + 1);
        else if (e.key === "ArrowLeft") go(at - 1);
      }}
    >
      <div className={s.stage} data-phone-only={step.shot ? undefined : ""}>
        {step.shot && (
        <Browser url={url} className={s.win}>
          <button type="button" className={s.screen} onClick={() => open(step.shot!)} aria-label={`Enlarge: ${step.title}`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- static, pre-sized captures */}
            <img
              key={step.shot.src}
              src={step.shot.srcSm ?? step.shot.src}
              srcSet={step.shot.srcSm ? `${step.shot.srcSm} 800w, ${step.shot.src} 1600w` : undefined}
              sizes="(min-width: 1240px) 1100px, 92vw"
              alt={step.shot.alt}
              width={1600}
              height={1000}
              decoding="async"
              fetchPriority={at === 0 ? "high" : undefined}
            />
          </button>
        </Browser>
        )}
        {step.phone && (
          <button type="button" className={s.phone} onClick={() => open(step.phone!)} aria-label={step.shot ? `Enlarge: ${step.title}, on a phone` : `Enlarge: ${step.title}`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- static, pre-sized captures */}
            <img key={step.phone.src} src={step.phone.srcSm ?? step.phone.src} alt={step.phone.alt} width={390} height={664} decoding="async" />
          </button>
        )}
      </div>

      <div className={s.bar}>
        <div className={s.now} aria-live="polite">
          <p className={s.count}>
            {at + 1} of {steps.length}
          </p>
          <p className={s.title}>{step.title}</p>
          <p className={s.caption}>{step.caption}</p>
        </div>
        <div className={s.controls}>
          <button type="button" className={s.arrow} onClick={() => go(at - 1)} disabled={!live || at === 0} aria-label="Previous step">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M13 8H4M7.5 4.5 4 8l3.5 3.5" />
            </svg>
          </button>
          <button type="button" className={s.arrow} onClick={() => go(at + 1)} disabled={!live || at === last} aria-label="Next step">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" />
            </svg>
          </button>
        </div>
      </div>

      <ol className={s.rail} aria-label={rail}>
        {steps.map((x, i) => (
          <li key={x.label + i}>
            <button type="button" onClick={() => go(i)} aria-current={i === at ? "step" : undefined}>
              {x.label}
            </button>
          </li>
        ))}
      </ol>

      <Lightbox shots={all} index={big} onClose={() => setBig(null)} onIndex={setBig} />
    </div>
  );
}

const noop = () => () => {};
