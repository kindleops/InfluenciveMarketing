import type { ReactNode } from "react";
import { at, cue } from "@/components/industry-hub/cue";
import m from "@/components/industry-hub/motion.module.css";
import { AppBar, Icon } from "./ui";
import w from "./win.module.css";
import s from "./flow.module.css";

/*
 * A lifecycle flow as an email platform's builder lays it out: the trigger,
 * a wait, a split on what the person has done, and a message down each
 * branch; the message being edited open beside it. The split is added in
 * the scene, and the second branch's message comes in with it.
 */

export function Flow({
  app,
  name,
  meta,
  trigger,
  wait,
  split,
  yes,
  no,
  preview,
}: {
  app: { name: string; mark: ReactNode; nav?: string[] };
  name: string;
  meta: string;
  trigger: string;
  wait: string;
  split: { label: string; at: number };
  /** Each branch's message; `channel` names it (Email unless given). */
  yes: { title: string; note: string; channel?: "Email" | "SMS" };
  no: { title: string; note: string; channel?: "Email" | "SMS" };
  preview: { from: string; subject: string; art: ReactNode; lines: string[]; cta: string };
}) {
  return (
    <div className={w.app}>
      <AppBar mark={app.mark} name={app.name} nav={app.nav} right={<span className={w.small}>{meta}</span>} />
      <div className={s.body}>
        <div className={s.canvas}>
          <p className={s.flowName}>{name}</p>
          <div className={s.graph}>
            <Node icon="bolt" kind="Trigger" title={trigger} />
            <span className={s.edge} />
            <Node icon="clock" kind="Wait" title={wait} />
            <span className={s.edge} />
            <div className={`${s.node} ${s.split} ${m.pop}`} style={at(split.at, 360)} {...cue(split.at - 80)}>
              <span className={s.nIcon}>
                <Icon name="split" size={14} />
              </span>
              <span>
                <span className={s.nKind}>Conditional split</span>
                <span className={s.nTitle}>{split.label}</span>
              </span>
            </div>
            <div className={s.branches}>
              <div className={s.branch}>
                <span className={`${s.bLabel} ${m.fade}`} style={at(split.at + 200)}>
                  Yes
                </span>
                <div className={`${s.node} ${m.rise}`} style={at(split.at + 260, 360)}>
                  <span className={s.nIcon}>
                    <Icon name={yes.channel === "SMS" ? "chat" : "mail"} size={14} />
                  </span>
                  <span>
                    <span className={s.nKind}>{yes.channel ?? "Email"}</span>
                    <span className={s.nTitle}>{yes.title}</span>
                    <span className={s.nNote}>{yes.note}</span>
                  </span>
                </div>
              </div>
              <div className={s.branch}>
                <span className={`${s.bLabel} ${m.fade}`} style={at(split.at + 200)}>
                  No
                </span>
                <div className={`${s.node} ${s.editing} ${m.rise}`} style={at(split.at + 380, 360)}>
                  <span className={s.nIcon}>
                    <Icon name={no.channel === "SMS" ? "chat" : "mail"} size={14} />
                  </span>
                  <span>
                    <span className={s.nKind}>{no.channel ?? "Email"}</span>
                    <span className={s.nTitle}>{no.title}</span>
                    <span className={s.nNote}>{no.note}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className={`${w.card} ${s.preview} ${m.rise}`} style={at(split.at + 700, 420)}>
          <div className={s.pMeta}>
            <p>
              <span>From</span>
              {preview.from}
            </p>
            <p>
              <span>Subject</span>
              <b>{preview.subject}</b>
            </p>
          </div>
          <div className={s.mail}>
            <div className={s.mArt}>{preview.art}</div>
            {preview.lines.map((l) => (
              <p key={l}>{l}</p>
            ))}
            <span className={s.mCta}>{preview.cta}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Node({ icon, kind, title }: { icon: "bolt" | "clock"; kind: string; title: string }) {
  return (
    <div className={s.node}>
      <span className={s.nIcon}>
        <Icon name={icon} size={14} />
      </span>
      <span>
        <span className={s.nKind}>{kind}</span>
        <span className={s.nTitle}>{title}</span>
      </span>
    </div>
  );
}
