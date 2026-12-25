import type { ReactNode } from "react";
import { at, cue } from "@/components/industry-hub/cue";
import m from "@/components/industry-hub/motion.module.css";
import { Face, Icon, Status, type Tone } from "./ui";
import w from "./win.module.css";
import s from "./chat.module.css";

/*
 * Three working views where people and agents talk: a team chat channel,
 * a support desk ticket with the customer's order beside it, and an
 * analytics debug stream where each event arrives with its parameters.
 * What is already there is on the first frame; new messages arrive, and
 * one that is written during the scene leaves its box for the channel.
 */

export type Msg = { who: string; color?: string; role?: string; when: string; text: ReactNode; at?: number; attach?: { icon: "doc" | "image" | "chart" | "link" | "calendar"; title: string; sub?: string }; tag?: { text: string; tone?: Tone } };

export function Chat({
  workspace,
  channel,
  channels,
  topic,
  msgs,
  compose,
  roomy,
}: {
  scene?: string;
  workspace: string;
  channel: string;
  channels: string[];
  topic?: string;
  msgs: Msg[];
  /** A message written at `at` and sent when it is whole. */
  compose?: { text: string; at: number; who: string; color?: string; when: string };
  /** A short thread: set larger in a phone's tall window. */
  roomy?: boolean;
}) {
  const sent = compose ? compose.at + 1000 : 0;
  return (
    <div className={w.app}>
      <div className={s.chatBody}>
        <nav className={s.rail} aria-hidden="true">
          <span className={s.ws}>{workspace}</span>
          <span className={s.railHead}>Channels</span>
          {channels.map((c) => (
            <span key={c} className={s.chan} data-on={c === channel ? "" : undefined}>
              # {c}
            </span>
          ))}
        </nav>
        <section className={s.room}>
          <div className={s.roomHead}>
            <span className={s.roomName}># {channel}</span>
            {topic && <span className={s.topic}>{topic}</span>}
          </div>
          <div className={s.msgs} data-roomy={roomy ? "" : undefined}>
            {msgs.map((g, i) => (
              <Message key={i} g={g} />
            ))}
            {compose && <Message g={{ who: compose.who, color: compose.color, when: compose.when, text: compose.text, at: sent + 160 }} />}
          </div>
          <div className={compose ? s.compose : `${s.compose} ${s.idle}`} aria-hidden="true">
            <span className={s.draft}>
              {compose && (
                <span className={m.fade} style={at(compose.at, 700)}>
                  <span className={m.out} style={at(sent + 60, 160)}>
                    {compose.text}
                  </span>
                </span>
              )}
            </span>
            <span className={s.send} {...(compose ? cue(sent) : {})}>
              <Icon name="arrow" size={14} stroke={2} />
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}

function Message({ g }: { g: Msg }) {
  return (
    <div className={`${s.msg} ${g.at !== undefined ? m.rise : ""}`} style={g.at !== undefined ? at(g.at) : undefined}>
      <Face who={g.who} color={g.color} />
      <div className={s.msgText}>
        <span className={s.msgHead}>
          <span className={s.msgWho}>{g.who}</span>
          {g.role && <span className={s.msgRole}>{g.role}</span>}
          <span className={s.msgWhen}>{g.when}</span>
          {g.tag && <Status tone={g.tag.tone ?? "info"}>{g.tag.text}</Status>}
        </span>
        <span className={s.msgBody}>{g.text}</span>
        {g.attach && (
          <span className={s.attach}>
            <span className={s.attachIcon}>
              <Icon name={g.attach.icon} size={15} />
            </span>
            <span className={s.attachText}>
              <span className={s.attachTitle}>{g.attach.title}</span>
              {g.attach.sub && <span className={s.attachSub}>{g.attach.sub}</span>}
            </span>
          </span>
        )}
      </div>
    </div>
  );
}

/** A support desk: the queue, one conversation with an agent's draft, and the customer's order. */
export function Desk({
  app,
  queue,
  ticket,
  thread,
  draft,
  order,
}: {
  scene?: string;
  app: { name: string; mark: ReactNode };
  queue: { subject: string; who: string; tag: string; tone?: Tone; on?: boolean; at?: number; to?: string }[];
  ticket: string;
  thread: { who: string; color?: string; text: string; when: string }[];
  draft: { label: string; text: string; at: number; sent: number };
  order: { title: string; lines: { k: string; v: string }[]; items: string[] };
}) {
  return (
    <div className={w.app}>
      <div className={s.deskTop}>
        <span className={s.deskBrand}>
          {app.mark}
          {app.name}
        </span>
        <span className={s.deskNav} aria-hidden="true">
          <span data-on="">Inbox</span>
          <span>Views</span>
          <span>Macros</span>
        </span>
      </div>
      <div className={s.deskBody}>
        <div className={s.queue}>
          {queue.map((q) => (
            <div key={q.subject} className={s.qItem} data-on={q.on ? "" : undefined}>
              <span className={s.qSubject}>{q.subject}</span>
              <span className={s.qMeta}>
                <span className={s.qWho}>{q.who}</span>
                {q.to !== undefined && q.at !== undefined ? (
                  <span className={s.swapBox}>
                    <Status tone="plain" className={m.out} style={at(q.at)}>
                      {q.tag}
                    </Status>
                    <Status tone={q.tone ?? "good"} className={m.swap} style={at(q.at + 60)}>
                      {q.to}
                    </Status>
                  </span>
                ) : (
                  <Status tone={q.tone ?? "plain"}>{q.tag}</Status>
                )}
              </span>
            </div>
          ))}
        </div>
        <div className={s.conv}>
          <span className={s.convHead}>{ticket}</span>
          {thread.map((t, i) => (
            <div key={i} className={s.bubbleRow}>
              <Face who={t.who} color={t.color} />
              <span className={s.bubble}>
                <span className={s.msgHead}>
                  <span className={s.msgWho}>{t.who}</span>
                  <span className={s.msgWhen}>{t.when}</span>
                </span>
                {t.text}
              </span>
            </div>
          ))}
          <div className={`${s.draftBox} ${m.rise}`} style={at(draft.at)}>
            <span className={s.draftLabel}>
              <Icon name="spark" size={13} />
              {draft.label}
            </span>
            <span>{draft.text}</span>
            <span className={s.draftActions}>
              <span className={s.sendBox}>
                <span className={`${s.sendBtn} ${m.out}`} style={at(draft.sent)} {...cue(draft.sent - 260)}>
                  Send reply
                </span>
                <span className={`${s.sentBtn} ${m.swap}`} style={at(draft.sent + 80)}>
                  <Icon name="check" size={13} stroke={2.2} />
                  Sent
                </span>
              </span>
            </span>
          </div>
        </div>
        <div className={s.cust}>
          <div className={s.custMain}>
            <span className={s.custHead}>{order.title}</span>
            <dl className={s.custLines}>
              {order.lines.map((l) => (
                <div key={l.k}>
                  <dt>{l.k}</dt>
                  <dd>{l.v}</dd>
                </div>
              ))}
            </dl>
          </div>
          {order.items.map((it) => (
            <span key={it} className={s.item}>
              <Icon name="box" size={13} />
              {it}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/** An analytics debug stream: events arrive on the left; the selected one's parameters on the right. */
export function Events({
  device,
  events,
  params,
}: {
  scene?: string;
  device: string;
  events: { name: string; when: string; key?: boolean; at: number; tone?: Tone; note?: string }[];
  params: { title: string; at: number; rows: { k: string; v: string; at?: number; tone?: Tone }[] };
}) {
  return (
    <div className={w.app}>
      <div className={s.evTop}>
        <span className={s.evBrand}>
          <span className={s.evGlyph} aria-hidden="true">
            <Icon name="chart" size={13} stroke={2.2} />
          </span>
          Analytics
          <span className={s.evCrumb}>Admin · DebugView</span>
        </span>
        <span className={s.device}>
          <Icon name="globe" size={13} />
          {device}
        </span>
      </div>
      <div className={s.evBody}>
        <div className={s.stream}>
          <span className={s.streamHead}>Seconds stream</span>
          {events.map((e) => (
            <div key={e.name + e.when} className={`${s.ev} ${m.drop}`} style={at(e.at)} data-key={e.key ? "" : undefined} {...(e.key ? cue(e.at + 300) : {})}>
              <span className={s.evWhen}>{e.when}</span>
              <span className={s.evDot} data-tone={e.tone ?? (e.key ? "good" : "info")} aria-hidden="true">
                <Icon name={e.key ? "flag" : "bolt"} size={12} stroke={2} />
              </span>
              <span className={s.evName}>{e.name}</span>
              {e.note && <span className={s.evNote}>{e.note}</span>}
            </div>
          ))}
        </div>
        <div className={`${s.params} ${m.fade}`} style={at(params.at)}>
          <span className={s.paramsHead}>{params.title}</span>
          {params.rows.map((r) => (
            <div key={r.k} className={s.param}>
              <span className={s.pk}>{r.k}</span>
              <span className={`${s.pv} ${r.at !== undefined ? m.mark : ""}`} data-tone={r.tone} style={r.at !== undefined ? at(r.at, 500, { "--mark-from": "transparent" }) : undefined}>
                {r.v}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
