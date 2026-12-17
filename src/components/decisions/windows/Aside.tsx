import type { ReactNode } from "react";
import { at, cue } from "@/components/industry-hub/cue";
import m from "@/components/industry-hub/motion.module.css";
import { Tally } from "../stage/Stage";
import { Face, Icon, type IconName, Status, type Tone } from "./ui";
import s from "./aside.module.css";

/*
 * The second app in a scene: small windows from other products in the same
 * workflow, layered in front of the main one. A phone thread, a message or
 * notification, a tracked figure, a calendar invite. Each works while the
 * main window works, so two things move at once.
 */

/** A phone's message thread. */
export function Phone({ contact, sub, msgs }: { contact: string; sub?: string; msgs: { me?: boolean; text: string; at?: number; when?: string }[] }) {
  return (
    <div className={s.phone}>
      <div className={s.phoneHead}>
        <Face who={contact} color="#d6dbe4" />
        <span className={s.col}>
          <span className={s.title}>{contact}</span>
          {sub && <span className={s.sub}>{sub}</span>}
        </span>
        <Icon name="phone" size={14} />
      </div>
      <div className={s.thread}>
        {msgs.map((g, i) => (
          <span key={i} className={`${s.bubble} ${g.at !== undefined ? m.pop : ""}`} data-me={g.me ? "" : undefined} style={g.at !== undefined ? at(g.at) : undefined}>
            {g.text}
            {g.when && <span className={s.when}>{g.when}</span>}
          </span>
        ))}
      </div>
    </div>
  );
}

/** A notification or message card from another app. */
export function Note({
  app,
  title,
  body,
  lines,
  status,
  action,
  who,
}: {
  app: { name: string; mark?: ReactNode; icon?: IconName; color?: string };
  title: string;
  body?: ReactNode;
  lines?: { k: string; v: string; at?: number; tone?: Tone }[];
  status?: { text: string; tone?: Tone; at?: number };
  action?: { text: string; at: number; done?: string };
  who?: { name: string; color?: string; when?: string };
}) {
  return (
    <div className={s.note}>
      <div className={s.noteApp}>
        <span className={s.noteGlyph} style={{ background: app.color ?? "#17191d" }} aria-hidden="true">
          {app.mark ?? <Icon name={app.icon ?? "bell"} size={12} stroke={2} />}
        </span>
        <span className={s.appName}>{app.name}</span>
        {status &&
          (status.at !== undefined ? (
            <Status tone={status.tone ?? "good"} className={`${s.noteStatus} ${m.pop}`} style={at(status.at)}>
              {status.text}
            </Status>
          ) : (
            <Status tone={status.tone ?? "plain"} className={s.noteStatus}>
              {status.text}
            </Status>
          ))}
      </div>
      {who && (
        <div className={s.who}>
          <Face who={who.name} color={who.color} />
          <span className={s.title}>{who.name}</span>
          {who.when && <span className={s.sub}>{who.when}</span>}
        </div>
      )}
      <span className={s.noteTitle}>{title}</span>
      {body && <span className={s.body}>{body}</span>}
      {lines && (
        <dl className={s.lines}>
          {lines.map((l) => (
            <div key={l.k} className={l.at !== undefined ? m.rise : undefined} style={l.at !== undefined ? at(l.at) : undefined}>
              <dt>{l.k}</dt>
              <dd data-tone={l.tone}>{l.v}</dd>
            </div>
          ))}
        </dl>
      )}
      {action && (
        <span className={s.actionBox}>
          <span className={`${s.action} ${m.out}`} style={at(action.at)} {...cue(action.at - 260)}>
            {action.text}
          </span>
          <span className={`${s.done} ${m.swap}`} style={at(action.at + 80)}>
            <Icon name="check" size={13} stroke={2.2} />
            {action.done ?? "Done"}
          </span>
        </span>
      )}
    </div>
  );
}

/** One tracked figure with its line, like a rank or a count a team watches. */
export function Stat({ scene, app, title, value, from, prefix, suffix, decimals, label, spark, lines }: { scene: string; app: string; title: string; value: number; from: number; prefix?: string; suffix?: string; decimals?: number; label: string; spark: number[]; lines?: { k: string; v: string }[] }) {
  const W = 200;
  const H = 40;
  const max = Math.max(...spark);
  const min = Math.min(...spark);
  const d = spark.map((v, i) => `${i ? "L" : "M"}${((i / (spark.length - 1)) * W).toFixed(1)} ${(H - ((v - min) / (max - min || 1)) * (H - 6) - 3).toFixed(1)}`).join(" ");
  return (
    <div className={s.stat}>
      <span className={s.appName}>{app}</span>
      <span className={s.statTitle}>{title}</span>
      <div className={s.statRow}>
        <span className={s.big}>
          <Tally scene={scene} value={value} from={from} prefix={prefix} suffix={suffix} decimals={decimals} at={400} length={1800} />
        </span>
        <span className={s.sub}>{label}</span>
      </div>
      <svg className={s.spark} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
        <path d={d} className={s.sparkLine} vectorEffect="non-scaling-stroke" />
      </svg>
      {lines && (
        <dl className={s.lines}>
          {lines.map((l) => (
            <div key={l.k}>
              <dt>{l.k}</dt>
              <dd>{l.v}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

/** A calendar event as it lands in someone's calendar. */
export function Invite({ title, when, who, where, at: t }: { title: string; when: string; who: string[]; where?: string; at?: number }) {
  return (
    <div className={s.invite}>
      <div className={s.noteApp}>
        <span className={s.noteGlyph} style={{ background: "#1a73e8" }} aria-hidden="true">
          <Icon name="calendar" size={12} stroke={2} />
        </span>
        <span className={s.appName}>Calendar</span>
        {t !== undefined && (
          <Status tone="good" className={`${s.noteStatus} ${m.pop}`} style={at(t)}>
            Accepted
          </Status>
        )}
      </div>
      <div className={s.event}>
        <span className={s.eventTitle}>{title}</span>
        <span className={s.sub}>{when}</span>
        {where && <span className={s.sub}>{where}</span>}
      </div>
      <div className={s.people}>
        {who.map((p) => (
          <span key={p} className={s.person}>
            <Face who={p} />
            {p}
          </span>
        ))}
      </div>
    </div>
  );
}
