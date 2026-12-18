import type { ReactNode } from "react";
import { at, cue } from "@/components/industry-hub/cue";
import m from "@/components/industry-hub/motion.module.css";
import { AppBar, Icon, type IconName, Status, type Tone } from "./ui";
import w from "./win.module.css";
import s from "./planner.module.css";

/*
 * A social planner as a team runs one (Meta Business Suite, a scheduling
 * tool): the week's posts by day, each with its channel, time and state,
 * and the open post beside it as the feed will show it, with its caption
 * under edit, the checks it has to pass and the button that schedules it.
 * The week is there from the first frame; a post's state can change, the
 * caption's edits land, the checks fill and the post is scheduled.
 */

export type CaptionRun = string | { ins: string; at: number } | { del: string; at: number };

export interface PlannerPost {
  title: string;
  /** The channel and format, e.g. "Instagram Reel". */
  channel: string;
  icon?: IconName;
  time: string;
  status?: { text: string; tone?: Tone };
  /** Its state changes at this time. */
  change?: { at: number; text: string; tone?: Tone };
  /** The post open in the preview. */
  on?: boolean;
}

export function Planner({
  app,
  range,
  days,
  open,
}: {
  scene?: string;
  app: { name: string; mark: ReactNode; nav?: string[] };
  range: string;
  days: { day: string; date: number; posts: PlannerPost[] }[];
  open: {
    account: string;
    handle: string;
    color: string;
    channel: string;
    art: ReactNode;
    caption: CaptionRun[];
    checks: { k: string; v: string; to?: string; at?: number; tone?: Tone }[];
    schedule: { at: number; label?: string; done: string };
  };
}) {
  return (
    <div className={w.app}>
      <AppBar
        mark={app.mark}
        name={app.name}
        nav={app.nav}
        right={
          <span className={s.range}>
            <Icon name="calendar" size={13} />
            {range}
          </span>
        }
      />
      <div className={s.body}>
        <div className={s.week} style={{ ["--n" as string]: days.length }}>
          {days.map((d, di) => (
            <div key={d.day} className={s.day} data-i={di}>
              <p className={s.dayHead}>
                {d.day} <b>{d.date}</b>
              </p>
              <ul className={s.posts} role="list">
                {d.posts.map((p, i) => (
                  <li key={p.title} className={`${s.post} ${m.rise}`} data-on={p.on ? "" : undefined} style={at(60 + di * 70 + i * 50, 340)}>
                    <span className={s.chan}>
                      <Icon name={p.icon ?? "image"} size={12} />
                      {p.channel}
                    </span>
                    <span className={s.pTitle}>{p.title}</span>
                    <span className={s.pFoot}>
                      <span className={s.time}>{p.time}</span>
                      {p.change ? (
                        <span className={s.state}>
                          {p.status && (
                            <Status tone={p.status.tone ?? "plain"} className={m.out} style={at(p.change.at, 200)}>
                              {p.status.text}
                            </Status>
                          )}
                          <Status tone={p.change.tone ?? "good"} className={m.swap} style={at(p.change.at + 80, 300)} {...cue(p.change.at - 60)}>
                            {p.change.text}
                          </Status>
                        </span>
                      ) : (
                        p.status && <Status tone={p.status.tone ?? "plain"}>{p.status.text}</Status>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className={s.side}>
          <div className={`${w.card} ${s.preview}`}>
            <div className={s.handle}>
              <span className={s.avatar} style={{ background: open.color }} aria-hidden="true">
                {open.account[0]}
              </span>
              <span className={s.handleText}>
                <b>{open.handle}</b>
                <small>{open.channel}</small>
              </span>
              <span className={s.actionBox}>
                <span className={`${s.action} ${m.out}`} style={at(open.schedule.at)} {...cue(open.schedule.at - 260)}>
                  <Icon name="clock" size={13} stroke={2} />
                  {open.schedule.label ?? "Schedule"}
                </span>
                <span className={`${s.done} ${m.swap}`} style={at(open.schedule.at + 80)}>
                  <Icon name="check" size={13} stroke={2.2} />
                  {open.schedule.done}
                </span>
              </span>
            </div>
            <div className={s.art}>{open.art}</div>
            <p className={s.caption}>
              {open.caption.map((r, i) =>
                typeof r === "string" ? (
                  <span key={i}>{r}</span>
                ) : "ins" in r ? (
                  <ins key={i} className={`${s.ins} ${m.fade}`} style={at(r.at, 500)}>
                    {r.ins}
                  </ins>
                ) : (
                  <del key={i} className={`${s.del} ${m.mark}`} style={at(r.at, 500, { "--mark-from": "transparent", "--mark-ink-from": "#17191d" })}>
                    {r.del}
                  </del>
                ),
              )}
            </p>
          </div>
          <dl className={s.checks}>
            {open.checks.map((c) => (
              <div key={c.k}>
                <dt>{c.k}</dt>
                <dd>
                  {c.to !== undefined && c.at !== undefined ? (
                    <span className={s.swapBox}>
                      <Status tone="plain" className={m.out} style={at(c.at, 200)}>
                        {c.v}
                      </Status>
                      <Status tone={c.tone ?? "good"} className={m.swap} style={at(c.at + 80, 300)}>
                        {c.to}
                      </Status>
                    </span>
                  ) : (
                    <Status tone={c.tone ?? "plain"} className={c.at !== undefined ? m.pop : undefined} style={c.at !== undefined ? at(c.at, 300) : undefined}>
                      {c.v}
                    </Status>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
