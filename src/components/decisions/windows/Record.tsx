import type { CSSProperties, ReactNode } from "react";
import { at, cue } from "@/components/industry-hub/cue";
import m from "@/components/industry-hub/motion.module.css";
import { Icon, type IconName, Status, type Tone } from "./ui";
import w from "./win.module.css";
import s from "./record.module.css";

/*
 * A CRM record the way a sales or intake team lives in it: who it is and
 * the properties that route them, the activity timeline where each touch
 * lands, and the deal or matter with its stage. The record is there from
 * the first frame; new activity arrives and properties change.
 *
 * Such systems differ in how they lay a record out, so there are three:
 * `cards`, the person down the side and each touch a card; `rail`, the
 * person and the deal in a band across the top, the touches on one line
 * with their times beside it; `file`, the deal down the side, and the
 * person over a log ruled like a ledger.
 */

export function Record({
  app,
  person,
  props,
  timeline,
  deal,
  tabs = ["Activity", "Notes", "Emails", "Calls"],
  nav = ["Contacts", "Companies", "Deals", "Reports"],
  navOn = 2,
  view = "cards",
}: {
  scene?: string;
  app: { name: string; mark: ReactNode; color?: string };
  person: { name: string; line: string; initials?: string; color?: string };
  props: { k: string; v: string; to?: string; at?: number }[];
  timeline: { icon: IconName; title: string; when: string; body?: string; at?: number; tone?: Tone; tag?: string }[];
  deal: { label: string; name: string; stage: string; to?: string; at?: number; tone?: Tone; lines: { k: string; v: string }[] };
  tabs?: string[];
  /** The app's own sections, and which one is open (a CRM by default). */
  nav?: string[];
  navOn?: number;
  /** The layout. */
  view?: "cards" | "rail" | "file";
}) {
  const avatar = (
    <span className={s.avatar} style={person.color ? { background: person.color } : undefined} aria-hidden="true">
      {person.initials ?? person.name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("")}
    </span>
  );
  const who = (
    <>
      <span className={s.person}>{person.name}</span>
      <span className={s.line}>{person.line}</span>
    </>
  );
  const actions = (
    <span className={s.actions} aria-hidden="true">
      {(["doc", "mail", "phone", "calendar"] as IconName[]).map((i) => (
        <span key={i}>
          <Icon name={i} size={14} />
        </span>
      ))}
    </span>
  );
  const facts = (
    <dl className={s.props}>
      {props.map((p) => (
        <div key={p.k} className={s.prop}>
          <dt>{p.k}</dt>
          <dd>
            {p.to !== undefined && p.at !== undefined ? (
              <span className={s.swapBox}>
                <span className={m.out} style={at(p.at)}>
                  {p.v}
                </span>
                <span className={`${s.changed} ${m.swap}`} style={at(p.at + 60)}>
                  {p.to}
                </span>
              </span>
            ) : (
              p.v
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
  const feed = (
    <>
      <div className={s.tabs} aria-hidden="true">
        {tabs.map((t, i) => (
          <span key={t} data-on={i === 0 ? "" : undefined}>
            {t}
          </span>
        ))}
      </div>
      <ol className={s.timeline}>
        {timeline.map((t, i) => (
          <li key={i} className={`${s.item} ${t.at !== undefined ? m.rise : ""}`} style={t.at !== undefined ? at(t.at) : undefined}>
            <span className={s.dot} data-tone={t.tone ?? "plain"} aria-hidden="true">
              <Icon name={t.icon} size={13} />
            </span>
            <span className={s.itemText}>
              <span className={s.itemHead} data-tagged={t.tag ? "" : undefined}>
                <span className={s.itemTitle}>{t.title}</span>
                <span className={s.itemMeta}>
                  {t.tag && <Status tone={t.tone ?? "info"}>{t.tag}</Status>}
                  <span className={s.when}>{t.when}</span>
                </span>
              </span>
              {t.body && <span className={s.itemBody}>{t.body}</span>}
            </span>
          </li>
        ))}
      </ol>
    </>
  );
  const stage = (
    <span className={s.stageRow}>
      {deal.to !== undefined && deal.at !== undefined ? (
        <span className={s.swapBox}>
          <Status tone="plain" className={m.out} style={at(deal.at)}>
            {deal.stage}
          </Status>
          <Status tone={deal.tone ?? "good"} className={m.swap} style={at(deal.at + 60)}>
            <span {...cue(deal.at - 260)}>{deal.to}</span>
          </Status>
        </span>
      ) : (
        <Status tone={deal.tone ?? "info"}>{deal.stage}</Status>
      )}
    </span>
  );
  const terms = (
    <dl className={s.dealLines}>
      {deal.lines.map((l) => (
        <div key={l.k}>
          <dt>{l.k}</dt>
          <dd>{l.v}</dd>
        </div>
      ))}
    </dl>
  );
  return (
    <div className={w.app}>
      <div className={s.top} style={app.color ? ({ "--rc": app.color } as CSSProperties) : undefined}>
        <span className={s.brand}>
          {app.mark}
          {app.name}
        </span>
        <span className={s.topNav} aria-hidden="true">
          {nav.map((n, i) => (
            <span key={n} data-on={i === navOn ? "" : undefined}>
              {n}
            </span>
          ))}
        </span>
        <span className={s.find}>
          <Icon name="search" size={13} />
        </span>
      </div>
      <div className={s.body} data-view={view}>
        {view === "cards" && (
          <>
            <div className={s.left}>
              {avatar}
              {who}
              {actions}
              {facts}
            </div>
            <section className={s.center}>{feed}</section>
            <div className={s.right}>
              <span className={s.cardLabel}>{deal.label}</span>
              <div className={s.deal}>
                <span className={s.dealName}>{deal.name}</span>
                {stage}
                {terms}
              </div>
            </div>
          </>
        )}
        {view === "rail" && (
          <>
            <div className={s.band}>
              {avatar}
              <span className={s.who}>{who}</span>
              <span className={s.bandDeal}>
                <span className={s.dealName}>{deal.name}</span>
                {stage}
              </span>
            </div>
            <section className={s.center}>{feed}</section>
            <div className={s.right}>
              {facts}
              {terms}
            </div>
          </>
        )}
        {view === "file" && (
          <>
            <div className={s.left}>
              <span className={s.cardLabel}>{deal.label}</span>
              <span className={s.dealName}>{deal.name}</span>
              {stage}
              {facts}
            </div>
            <section className={s.center}>
              <div className={s.band}>
                {avatar}
                <span className={s.who}>{who}</span>
                {actions}
              </div>
              {terms}
              {feed}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
