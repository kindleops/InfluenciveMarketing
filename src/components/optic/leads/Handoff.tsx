"use client";

import { Fragment, useState, type CSSProperties, type ReactNode } from "react";
import { Transport, useFilm, type Act } from "../film";
import o from "../optic.module.css";
import s from "./handoff.module.css";
import hand from "./typing.module.css";

/*
 * One question, from the buyer to the meeting.
 *
 * The question is on the page once, outside every panel, and nothing here
 * ever moves it, hides it or draws it again. What changes is around it: one
 * white sheet is first the field it was typed in, then the customer's
 * record, then the message to one salesperson, then half an hour of
 * Wednesday. The sheet, its accent and its rules keep their identity from
 * state to state and travel between them; only the words beside the question
 * are replaced, and they are replaced where they stand.
 *
 * The four moments hang from the horizon, and the light stands behind the
 * one being shown.
 */

/** Milliseconds of typing still to come: the stylesheet plays it from the first paint, with or without script. */
const typing = () => {
  const running = document.getElementById("handoff")?.getAnimations({ subtree: true }) ?? [];
  return Math.max(0, ...running.filter((a) => a instanceof CSSAnimation).map((a) => Number(a.effect?.getComputedTiming().endTime ?? 0) - Number(a.currentTime ?? 0)));
};

const ACTS: Act[] = [
  { key: "asked", label: "Asked", beats: 1, delay: () => 900 + typing() },
  { key: "known", label: "Known", beats: 5, delay: (b) => [1000, 460, 460, 460, 1300][b] },
  { key: "sent", label: "Sent", beats: 5, delay: (b) => [900, 650, 2300, 320, 1100][b] },
  { key: "booked", label: "Booked", beats: 1, delay: () => 1100 },
];
const AT = ["9:10", "9:10", "9:11", "9:21"];

/** What was looked up about the person asking, before anyone spoke to them. */
const FOUND = ["Logistics, Ohio", "420 people at three sites", "Read the accrual guide on Tuesday", "Fits what sales and marketing agreed counts"];
const OWNERS = ["New England", "Ohio", "The Southeast", "Texas"];
/** The question, in the four pieces a phone sets on lines of their own. A wide screen breaks it once, at the full stop. */
const WORDS = ["We run three", "shift patterns.", "Can accrual", "differ by site?"];
const HAND = [hand.a, hand.b, hand.c, hand.d];

export function Handoff({ children }: { children: ReactNode }) {
  const film = useFilm("handoff", ACTS, { between: 760 });
  const at = ACTS[film.act].key;
  const on = (n: number) => (film.beat >= n ? "" : undefined);
  /* The question is typed once. After that it is simply there, whatever is played again. */
  const [typed, setTyped] = useState(false);
  if (!typed && (film.act > 0 || film.beat > 0)) setTyped(true);

  return (
    <div className={s.scene} data-at={at}>
      <div className={s.masthead}>
        <div className={s.sky} aria-hidden="true">
          <i className={s.sun} />
        </div>
        {children}
      </div>

      <div {...film.rootProps} aria-label="One question, from the form to the meeting" className={s.stage} data-stage="">
        <div className={s.ground} aria-hidden="true">
          <i className={s.spill} />
        </div>
        <div className={`${o.wrap} ${s.rail}`}>
          <div {...film.listProps} aria-label="Four moments" className={s.tabs}>
            {ACTS.map((a, i) => (
              <button key={a.key} {...film.tabProps(i)} style={{ "--p": i < film.act ? 1 : i > film.act ? 0 : film.progress(i) } as CSSProperties}>
                <b>{a.label}</b>
                <span className={o.num}>{AT[i]}</span>
              </button>
            ))}
          </div>
          <Transport film={film} />
        </div>

        <div className={s.shapes} aria-hidden="true">
          <i className={s.cross} />
          <i className={s.foot} />
          <i className={s.sheet} />
          <i className={s.email} />
          <i className={s.size} />
          <i className={s.line} />
          <i className={s.side} />
          <i className={s.accent} data-down={(film.act === 0 && film.beat === 1) || (film.act === 2 && film.beat === 3) ? "" : undefined}>
            <i />
          </i>
        </div>

        <p id="handoff-question" className={s.words}>
          {WORDS.map((w, i) => (
            <Fragment key={w}>
              <span className={`${s.seg} ${typed ? "" : HAND[i]}`}>
                <span>{w}</span>
              </span>
              {i === 1 ? <br /> : " "}
            </Fragment>
          ))}
        </p>

        <div {...film.panelProps(0)} aria-describedby="handoff-question" className={`${s.panel} ${s.asked}`}>
          <dl className={s.fields}>
            <div>
              <dt>Work email</dt>
              <dd>people@haldmoor.example</dd>
            </div>
            <div>
              <dt>Company size</dt>
              <dd>200 to 500</dd>
            </div>
          </dl>
          <p className={s.label}>What would you like to see in Cindral?</p>
          <p className={s.press}>Request a demo</p>
        </div>

        <div {...film.panelProps(1)} aria-describedby="handoff-question" className={`${s.panel} ${s.known}`}>
          <p className={s.who}>
            <b>Head of People</b>
            <span>Haldmoor Freight</span>
          </p>
          <p className={s.label}>Asked on the demo page</p>
          <ul className={s.found} role="list">
            {FOUND.map((f, i) => (
              <li key={f} className={s.beat} data-in={on(i + 1)}>
                {f}
              </li>
            ))}
          </ul>
        </div>

        <div {...film.panelProps(2)} aria-describedby="handoff-question" className={`${s.panel} ${s.sent}`}>
          <p className={s.who}>
            <b>To the account executive for Ohio</b>
          </p>
          <p className={s.label}>From the Head of People at Haldmoor Freight</p>
          <p className={`${s.under} ${s.beat}`} data-in={on(2)}>
            Yes, by site and by shift pattern. They have 420 people at three sites, so open the demo with two of them on different rules.
          </p>
          <p className={s.press}>{film.beat >= 4 ? "Taken at 9:12" : "Take it"}</p>
          <ul className={`${s.owners} ${s.beat}`} role="list" data-in={on(1)}>
            {OWNERS.map((w) => (
              <li key={w} data-this={w === "Ohio" ? "" : undefined}>
                {w}
              </li>
            ))}
          </ul>
        </div>

        <div {...film.panelProps(3)} aria-describedby="handoff-question" className={`${s.panel} ${s.booked}`}>
          <p className={s.who}>
            <b>Cindral demo</b>
            <span>Wednesday, 2:00 to 2:30 PM</span>
          </p>
          <p className={s.label}>First on the agenda</p>
          <p className={`${s.under} ${s.beat}`} data-in={on(1)}>
            Head of People, Haldmoor Freight
            <br />
            Account executive, Ohio
          </p>
          <ul className={s.hours} role="list">
            <li>2:00 PM</li>
            <li>2:30 PM</li>
          </ul>
        </div>

        <p className={s.note}>Cindral is an example: HR software for companies that run shifts. The question is typed once, and the call opens with it.</p>
      </div>
    </div>
  );
}
