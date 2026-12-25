"use client";

import type { ReactNode } from "react";
import { Transport, useFilm, type Act } from "../../film";
import { Segments } from "../../controls";
import o from "../../optic.module.css";
import s from "./request.module.css";

/*
 * One booking request at a clinic, on two sheets of paper: the one the front
 * desk gets, and the copy that slides out from under it on its way to the ad
 * platform. With a default pixel the copy says what the visit is for, and the
 * marker finds it; after the privacy review the same lines are inked out
 * before the sheet leaves. An invented request, no real data.
 */
type Line = {
  label: string;
  value: ReactNode;
  /** What gives the patient away, and is struck from the copy. */ told?: string;
  first?: string;
};
const LINES: Line[] = [
  { label: "Reason for visit", value: "Knee pain", told: "Knee pain" },
  { label: "With", value: "Dr. Osei", told: "Dr. Osei" },
  { label: "When", value: "Tuesday, 9:40 am", told: "Tuesday, 9:40 am" },
  {
    label: "Page address",
    value: "/book/knee-pain",
    first: "/book",
    told: "/knee-pain",
  },
  { label: "Where", value: "Location 3" },
  { label: "What happened", value: "Appointment booked" },
];
const STRUCK = LINES.filter((l) => l.told).length;

const ACTS: Act[] = [
  {
    key: "pixel",
    label: "Default pixel",
    beats: STRUCK + 1,
    delay: (b) => (b === 0 ? 500 : b === 1 ? 950 : 420),
  },
  {
    key: "review",
    label: "After a review",
    beats: STRUCK,
    delay: (b) => (b === 0 ? 520 : 420),
  },
];
const SAYS = [
  "The ad platform can read what the visit is for, with whom and when",
  "The ad platform learns that somebody booked at location 3, but not with whom, when or why",
];

export function Request() {
  const film = useFilm("request", ACTS, {
    opening: "finished",
    starts: 0.5,
    between: 1900,
  });
  const review = film.act === 1;
  const out = review || film.beat > 0;
  const marked = (k: number) => film.beat >= k + (review ? 1 : 2);
  return (
    <div
      {...film.rootProps}
      className={s.request}
      aria-label="An example booking request, and what an ad platform receives of it"
      data-instrument=""
    >
      <div className={s.desk} data-out={out ? "" : undefined}>
        <div className={`${s.sheet} ${s.desks}`}>
          <p id="request-desk">What the front desk gets</p>
          <dl aria-labelledby="request-desk">
            {LINES.map((l) => (
              <div key={l.label}>
                <dt>{l.label}</dt>
                <dd>{l.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className={`${s.sheet} ${s.copy}`}>
          <p id="request-copy">What the ad platform gets</p>
          <dl aria-labelledby="request-copy">
            {LINES.map((l, k) => (
              <div key={l.label}>
                <dt>{l.label}</dt>
                <dd>
                  {l.told ? (
                    <>
                      {l.first}
                      <span
                        className={s.told}
                        data-part={l.first ? "" : undefined}
                        data-as={
                          marked(k) ? (review ? "ink" : "marker") : undefined
                        }
                      >
                        <span aria-hidden={review || undefined}>{l.told}</span>
                        {review && (
                          <span className="sr-only">
                            <span>removed before it leaves</span>
                          </span>
                        )}
                      </span>
                    </>
                  ) : (
                    l.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className={s.under}>
        <div className={s.keys}>
          <Segments
            label="How the site measures"
            options={ACTS.map((a) => ({ key: a.key, label: a.label }))}
            value={ACTS[film.act].key}
            onChange={(k) => film.choose(ACTS.findIndex((a) => a.key === k))}
          />
          <Transport film={film} />
        </div>
        <p className={`${o.title} ${s.says}`} aria-live="polite">
          {SAYS[film.act]}
        </p>
      </div>
      <p className={`${o.fine} ${s.note}`}>
        An example request. What may leave your site is settled with your
        privacy officer or counsel before a campaign launches.
      </p>
    </div>
  );
}
