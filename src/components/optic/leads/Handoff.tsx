"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { useMediaQuery } from "@/lib/useMediaQuery";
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

/** Milliseconds of typing still to come: the stylesheet plays it from the first paint, or, where the question is further down, from when it is reached. */
const typing = () => {
  const running = document.getElementById("handoff")?.getAnimations({ subtree: true }) ?? [];
  return Math.max(0, ...running.filter((a) => a instanceof CSSAnimation).map((a) => Number(a.effect?.getComputedTiming().endTime ?? 0) - Number(a.currentTime ?? 0)));
};

/* What is known arrives within half a second of its sheet, one fact after another, and is then left to be read. */
const ACTS: Act[] = [
  { key: "asked", label: "Asked", beats: 1, delay: () => 900 + typing() },
  { key: "known", label: "Known", beats: 5, delay: (b) => [560, 170, 170, 170, 2700][b] },
  { key: "sent", label: "Sent", beats: 5, delay: (b) => [900, 650, 2300, 320, 1100][b] },
  { key: "booked", label: "Booked", beats: 1, delay: () => 1100 },
];
const AT = ["9:10", "9:10", "9:11", "9:21"];

/** What was looked up about the person asking, before anyone spoke to them. The last is what it comes to. */
const FOUND = ["Logistics, Ohio", "420 people at three sites", "Read the accrual guide on Tuesday", "Fits what sales and marketing agreed counts"];
const OWNERS = ["New England", "Ohio", "The Southeast", "Texas"];
/** The question, in the four pieces a phone sets on lines of their own. A wide screen breaks it once, at the full stop. The spaces belong to the pieces: one standing between two boxes is drawn, but not read out. */
const WORDS = ["We run three ", "shift patterns.", "Can accrual ", "differ by site?"];
const HAND = [hand.a, hand.b, hand.c, hand.d];

export function Handoff({ children }: { children: ReactNode }) {
  /* A laptop's first screen holds the whole question before anyone scrolls. A phone waits for it to come up. */
  const phone = useMediaQuery("(max-width: 43.6875em)");
  const film = useFilm("handoff", ACTS, { between: 760, starts: phone ? 0.55 : 0.4 });
  const at = ACTS[film.act].key;
  const on = (n: number) => (film.beat >= n ? "" : undefined);
  /* The question is typed once. After that it is simply there, whatever is played again. */
  const [typed, setTyped] = useState(false);
  if (!typed && (film.act > 0 || film.beat > 0)) setTyped(true);
  /* Below the first screen it waits at its first letter for someone to be there. */
  const words = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = words.current;
    if (!el || prefersReducedMotion()) return;
    let held: Animation[] = [];
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.2) {
          held.forEach((a) => a.playState === "paused" && a.play());
          io.disconnect();
        } else if (!held.length) {
          held = el.getAnimations({ subtree: true });
          held.forEach((a) => {
            a.pause();
            a.currentTime = 0;
          });
        }
      },
      { threshold: [0, 0.2] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  /* The accent travels where its way is clear. To and from the calendar's edge it would pass behind the question, so there it goes out and comes back. */
  const [way, setWay] = useState([0, 0]);
  if (way[1] !== film.act) setWay([way[1], film.act]);
  const hop = way[0] === 0 && way[1] === 3 ? "in" : way[0] === 3 && way[1] < 2 ? "out" : undefined;

  return (
    <div className={s.scene} data-at={at} data-hop={hop}>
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

        <p ref={words} id="handoff-question" className={s.words}>
          {WORDS.map((w, i) => (
            <Fragment key={w}>
              <span className={`${s.seg} ${typed ? "" : HAND[i]}`}>
                <span>{w}</span>
              </span>
              {i === 1 && <br />}
            </Fragment>
          ))}
        </p>

        <div {...film.panelProps(0)} aria-describedby="handoff-question" className={`${s.panel} ${s.asked}`}>
          <p className={s.who}>
            <b>Cindral</b> <span>HR software for companies that run shifts</span>
          </p>
          <p className={s.label}>What would you like to see in Cindral?</p>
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
          <p className={s.press}>Request a demo</p>
        </div>

        <div {...film.panelProps(1)} aria-describedby="handoff-question" className={`${s.panel} ${s.known}`}>
          <p className={s.who}>
            <b>Head of People</b> <span>Haldmoor Freight</span>
          </p>
          <p className={s.label}>Asked on the demo page</p>
          <ul className={s.found} role="list">
            {FOUND.map((f, i) => (
              <li key={f} className={s.beat} data-in={on(i + 1)}>
                <span>{f}</span>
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
            <b>Cindral demo</b> <span>Wednesday, 2:00 to 2:30 PM</span>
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

        <p className={s.note}>
          Cindral is an example<span>: HR software for companies that run shifts</span>. The question is typed once, and the call opens with it.
        </p>
      </div>
    </div>
  );
}
