"use client";

import type { CSSProperties } from "react";
import { process } from "@/content/process";
import { useFilm } from "../film";
import { Browser, Mark, PlayButton, Tick } from "../Parts";
import { plainStage } from "./plain";
import s from "./project.module.css";

/*
 * /approach: one project moving through the seven stages, in the tracker
 * the team works from (Linear), with each stage's first output open in
 * front of it. Brenhallow Physical Therapy and its numbers are invented.
 * The visitor can pick any stage; under reduced motion the last stage rests.
 */

const DELAYS = [1300, 1300, 1300, 1300, 1300, 1300] as const;

type Doc = { app: string; mark?: "notion" | "github" | "linear"; mono?: string; url: string; title: string; lines: string[] };
const DOCS: Doc[] = [
  { app: "Notion", mark: "notion", url: "notion.so/brenhallow/diagnostic-report", title: "Diagnostic report", lines: ["Most new patients phone to book; the web form asks 14 questions before it shows a time.", "The front desk re-keys every form into the practice system.", "Baseline: 212 online bookings in the last 90 days."] },
  { app: "FigJam", mono: "F", url: "figma.com/board/brenhallow-booking", title: "System blueprint", lines: ["Booking reads live availability from the practice system's API.", "Intake moves after the time is held, sent by text.", "Tracked: booking started, time chosen, booked."] },
  { app: "Figma", mono: "F", url: "figma.com/design/brenhallow-booking", title: "Key journeys", lines: ["Pick a clinic, pick a time, then the details.", "Three screens on a phone, no account.", "Insurance captured after the time is held."] },
  { app: "GitHub", mark: "github", url: "github.com/brenhallow/booking/pull/142", title: "Production release", lines: ["PR #142: the booking flow, behind a flag.", "Checks: types, tests, accessibility, performance budget.", "Preview approved by the clinic operations lead."] },
  { app: "Notion", mark: "notion", url: "notion.so/brenhallow/launch-plan", title: "Launch plan", lines: ["Two clinics first, then all six.", "The old form redirects to the new flow.", "Dashboards on bookings, errors and drop-off by step."] },
  { app: "Notion", mark: "notion", url: "notion.so/brenhallow/experiments", title: "Experiment backlog", lines: ["Show the next three open times first.", "A text reminder the day before the visit.", "Each read against the baseline from Diagnose."] },
  { app: "Linear", mark: "linear", url: "linear.app/brenhallow/project/scale", title: "Scale roadmap", lines: ["The same flow for the new Aurora clinic.", "A waitlist that fills canceled times automatically.", "Runbook and training for the front desk."] },
];

export function ProjectScene() {
  const { beat, ended, playing, ref, seek, still, toggle } = useFilm(DELAYS);
  const b = beat;
  const stage = plainStage(process[b]);
  const doc = DOCS[b];

  return (
    <figure className={s.figure} ref={ref}>
      <div className={s.scene}>
        <Browser className={s.tracker} url="linear.app/brenhallow/project/online-booking" mark="linear">
          <div className={s.li}>
            <div className={s.liHead}>
              <p>
                <b>Online booking rebuild</b>
                <span>Brenhallow Physical Therapy · six clinics, Denver</span>
              </p>
              <span className={s.liState}>{b === process.length - 1 ? "Scaling" : "In progress"}</span>
            </div>
            <ol className={s.stages} aria-label="The seven stages">
              {process.map((p, i) => (
                <li key={p.index}>
                  <button type="button" className={s.stage} aria-pressed={i === b} data-done={i < b || undefined} onClick={() => seek(i, false)}>
                    <i aria-hidden="true">{i < b ? <Tick done /> : p.index}</i>
                    <span>{p.name}</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className={s.now} key={b}>
              <p className={s.nowLine}>
                <b>{stage.name}.</b> {stage.line}
              </p>
              <ul role="list" className={s.outputs}>
                {stage.outputs.map((o, i) => (
                  <li key={o} style={{ "--i": i } as CSSProperties}>
                    <span className={s.doc} aria-hidden="true" />
                    <b>{o}</b>
                    <em>{i === 0 ? "Open" : "Done"}</em>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Browser>

        <Browser key={doc.url} className={s.paper} url={doc.url} mark={doc.mark} mono={doc.mono}>
          <div className={s.docBody}>
            <p className={s.docApp}>
              <Mark slug={doc.mark} mono={doc.mono} size={14} /> {doc.app}
            </p>
            <p className={s.docTitle}>{doc.title}</p>
            <ul role="list" className={s.docLines}>
              {doc.lines.map((l, i) => (
                <li key={l} style={{ "--i": i } as CSSProperties}>
                  {l}
                </li>
              ))}
            </ul>
          </div>
        </Browser>
      </div>
      <figcaption className={s.caption}>
        <span>One clinic group&rsquo;s booking rebuild, stage by stage, with what each stage hands over. Pick a stage to open it.</span>
        {!still && <PlayButton playing={playing} ended={ended} onClick={toggle} />}
      </figcaption>
    </figure>
  );
}
