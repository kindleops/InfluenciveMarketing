import type { ReactNode } from "react";
import { at, cue } from "@/components/industry-hub/cue";
import m from "@/components/industry-hub/motion.module.css";
import { AppBar, Icon, Status, type Tone } from "./ui";
import w from "./win.module.css";
import s from "./call.module.css";

/*
 * A voice agent on a live call, as its console shows it: the transcript as
 * each turn is spoken, what the agent has checked and done beside it, and
 * the rules it works inside. Lines arrive whole, as speech does; nothing is
 * typed out letter by letter.
 */

export interface Turn {
  who: "caller" | "agent";
  text: string;
  at: number;
}

export function Call({
  app,
  line,
  caller,
  turns,
  checks,
  slots,
  rules,
}: {
  app: { name: string; mark: ReactNode; nav?: string[] };
  line: string;
  caller: string;
  turns: Turn[];
  checks: { k: string; v: string; tone?: Tone; at: number }[];
  slots?: { title: string; items: { t: string; pick?: number }[] };
  rules: string[];
}) {
  return (
    <div className={w.app}>
      <AppBar
        mark={app.mark}
        name={app.name}
        nav={app.nav}
        right={
          <span className={s.live}>
            <Icon name="phone" size={13} />
            {line}
          </span>
        }
      />
      <div className={s.body}>
        <div className={`${w.card} ${s.talk}`}>
          <p className={s.head}>
            <span>{caller}</span>
            <span className={s.wave} aria-hidden="true">
              {Array.from({ length: 14 }, (_, i) => (
                <i key={i} style={{ animationDelay: `${(i * 97) % 600}ms` }} />
              ))}
            </span>
          </p>
          <ol className={s.turns}>
            {turns.map((t) => (
              <li key={t.at} className={`${s.turn} ${m.rise}`} data-who={t.who} style={at(t.at, 320)}>
                <span className={s.who}>{t.who === "agent" ? "Assistant" : "Caller"}</span>
                <p>{t.text}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className={s.side}>
          <div className={`${w.card} ${s.checks}`}>
            <p className={s.sHead}>This call</p>
            <ul role="list">
              {checks.map((c) => (
                <li key={c.k}>
                  <span>{c.k}</span>
                  <span className={s.cv}>
                    <span className={`${s.pending} ${m.out}`} style={at(c.at, 160)}>
                      Checking
                    </span>
                    <Status tone={c.tone ?? "good"} className={m.pop} style={at(c.at + 60, 280)}>
                      {c.v}
                    </Status>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          {slots && (
            <div className={`${w.card} ${s.slots}`}>
              <p className={s.sHead}>{slots.title}</p>
              <div className={s.slotRow}>
                {slots.items.map((it) => (
                  <span key={it.t} className={it.pick ? `${s.slot} ${m.mark}` : s.slot} data-pick={it.pick ? "" : undefined} style={it.pick ? at(it.pick, 300, { "--mark-from": "#fff", "--mark-ink-from": "#17191d", "--mark-line-from": "#e3e2dd" }) : undefined} {...(it.pick ? cue(it.pick - 60) : {})}>
                    {it.t}
                  </span>
                ))}
              </div>
            </div>
          )}
          <div className={`${w.card} ${s.rules}`}>
            <p className={s.sHead}>Works inside</p>
            <ul role="list">
              {rules.map((r) => (
                <li key={r}>
                  <Icon name="shield" size={12} />
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
