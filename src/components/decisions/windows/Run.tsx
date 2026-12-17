import type { ReactNode } from "react";
import { at, cue } from "@/components/industry-hub/cue";
import m from "@/components/industry-hub/motion.module.css";
import { AppBar, Icon, Status, type Tone } from "./ui";
import w from "./win.module.css";
import s from "./run.module.css";

/*
 * An automation at work: what came in (an email, a form, a missed call, an
 * order), the steps the run takes across the business's systems, each
 * landing in turn, and the record it leaves, with the person who signs off
 * on anything that matters pressing the button.
 */

export interface RunStep {
  icon: ReactNode;
  label: string;
  detail: string;
  at: number;
  tone?: Tone;
  /** The status word once done (default "Done"). */
  done?: string;
}

export function Run({
  app,
  meta,
  trigger,
  steps,
  result,
  approve,
}: {
  app: { name: string; mark: ReactNode; nav?: string[] };
  meta: string;
  trigger: { app: ReactNode; label: string; title: string; from: string; lines: string[] };
  steps: RunStep[];
  result: { app: ReactNode; label: string; title: string; fields: { k: string; v: string; at?: number }[] };
  approve: { who: string; action: string; done: string; rule: string; at: number };
}) {
  return (
    <div className={w.app}>
      <AppBar mark={app.mark} name={app.name} nav={app.nav} right={<span className={w.small}>{meta}</span>} />
      <div className={s.body}>
        <div className={`${w.card} ${s.trigger} ${m.rise}`} style={at(60, 360)}>
          <p className={s.label}>
            {trigger.app}
            {trigger.label}
          </p>
          <p className={s.tTitle}>{trigger.title}</p>
          <p className={s.tFrom}>{trigger.from}</p>
          <div className={s.tLines}>
            {trigger.lines.map((l) => (
              <p key={l}>{l}</p>
            ))}
          </div>
        </div>

        <div className={`${w.card} ${s.steps}`}>
          <p className={s.stepsHead}>
            Run
            <span className={s.stepsCount}>
              {steps.length} steps
            </span>
          </p>
          <ol className={s.list}>
            {steps.map((st, i) => (
              <li key={st.label} className={s.step} style={{ ["--i" as string]: i }}>
                <span className={s.sIcon}>{st.icon}</span>
                <span className={s.sText}>
                  <span className={s.sLabel}>{st.label}</span>
                  <span className={`${s.sDetail} ${m.rise}`} style={at(st.at, 320)}>
                    {st.detail}
                  </span>
                </span>
                <span className={s.sState}>
                  <span className={`${s.wait} ${m.out}`} style={at(st.at - 160, 160)}>
                    Waiting
                  </span>
                  <span className={`${s.spin} ${m.fade}`} style={at(st.at - 200, 120)} aria-hidden="true">
                    <span className={m.out} style={at(st.at, 120)} />
                  </span>
                  <Status tone={st.tone ?? "good"} className={m.pop} style={at(st.at, 280)}>
                    {st.done ?? "Done"}
                  </Status>
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div className={s.right}>
          <div className={`${w.card} ${s.record}`}>
            <p className={s.label}>
              {result.app}
              {result.label}
            </p>
            <p className={s.rTitle}>{result.title}</p>
            <dl className={s.fields}>
              {result.fields.map((f) => (
                <div key={f.k}>
                  <dt>{f.k}</dt>
                  <dd className={f.at ? m.mark : undefined} style={f.at ? at(f.at, 400, { "--mark-from": "#fff6d6" }) : undefined}>
                    {f.v}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className={`${w.card} ${s.approve}`}>
            <p className={s.rule}>
              <Icon name="shield" size={13} />
              {approve.rule}
            </p>
            <div className={s.aRow}>
              <span className={s.who}>
                <span className={s.face} aria-hidden="true">
                  {approve.who
                    .split(" ")
                    .map((p) => p[0])
                    .join("")}
                </span>
                {approve.who}
              </span>
              <span className={`${w.btn} ${w.primary} ${s.aBtn}`} {...cue(approve.at - 80)}>
                <span className={m.out} style={at(approve.at + 100, 160)}>
                  {approve.action}
                </span>
                <span className={m.swap} style={at(approve.at + 160)}>
                  <Icon name="check" size={12} stroke={2.2} />
                  {approve.done}
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
