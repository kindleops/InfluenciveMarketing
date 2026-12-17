"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { LOGOS, type LogoSlug } from "@/content/logos";
import { SlackMark } from "@/components/flows/SlackMark";
import s from "./engine.module.css";
import { brand } from "@/config/brand";

/*
 * The intelligence engine: one request carried from a sentence to a result,
 * the way an operating system would show it. A person states an objective;
 * the system interprets it, gathers context, plans a workflow, picks tools,
 * checks permissions, executes (holding where a person must decide),
 * records everything and lands the outcome in the tools the team uses.
 *
 * Every value is an example (a fictional run, not a live system).
 * The first frame (server render included) is the objective, already
 * written, so the run starts where the page starts and nothing jumps back
 * when it begins. While on screen it loops at three quarters of the
 * original's step times (about 22 seconds a run), holding on the outcome
 * before it starts again. A visitor can pause it or pick a stage. Reduced
 * motion shows each stage complete, starting from the outcome.
 */

const TICK = 90;

type StageId = "objective" | "interpret" | "retrieve" | "plan" | "tools" | "permissions" | "execute" | "record" | "outcome";

const STAGES: { id: StageId; name: string; plain: string; ticks: number }[] = [
  { id: "objective", name: "Objective", plain: "A person describes the outcome they want, in their own words. No flowchart, no code.", ticks: 16 },
  { id: "interpret", name: "Interpret", plain: "The request becomes something a system can act on: what starts it, what done looks like, and the rules it must keep.", ticks: 24 },
  { id: "retrieve", name: "Retrieve", plain: "It looks up what it needs from your own records and documents before deciding anything.", ticks: 24 },
  { id: "plan", name: "Plan", plain: "It lays out the workflow step by step, so the plan can be read and checked before anything runs.", ticks: 26 },
  { id: "tools", name: "Tools", plain: "It picks only the tools this job needs. Everything else stays out of reach.", ticks: 20 },
  { id: "permissions", name: "Permissions", plain: "Each action is checked against what it is allowed to do. Sending an email to a customer needs a person's OK.", ticks: 26 },
  { id: "execute", name: "Execute", plain: "It does the work, and stops to wait wherever a person has to decide.", ticks: 46 },
  { id: "record", name: "Record", plain: "Every step is written down: what it saw, what it did, what it cost and who approved it.", ticks: 24 },
  { id: "outcome", name: "Outcome", plain: "The result lands in the tools your team already uses, and the whole run stays open for review.", ticks: 40 },
];

const OBJECTIVE = "When a demo request comes in, qualify it, reply with the right answer, and book a call if it's a fit.";

/** What each stage's header says beside its name. */
const META: Record<StageId, string> = {
  objective: "Draft · plain language",
  interpret: "Run spec",
  retrieve: "3 sources · read only",
  plan: "5 steps · 1 person",
  tools: "4 of 8 connected",
  permissions: "Policy · sales agent",
  execute: "Trace",
  record: "Audit log",
  outcome: "Landed in 3 tools",
};

const INTERPRET: { k: string; v: string; logo?: LogoSlug; tone?: "ask" }[] = [
  { k: "Starts when", v: "A demo form is submitted" },
  { k: "Done when", v: "Reply sent · call booked or declined" },
  { k: "Rules", v: "No pricing promises · cite sources" },
  { k: "Ask a person", v: "Before any email leaves", tone: "ask" },
];

const PLAN: { k: "Model" | "Person" | "Action"; t: string; apps: (LogoSlug | "slack")[] }[] = [
  { k: "Model", t: "Qualify against the playbook", apps: ["notion"] },
  { k: "Model", t: "Draft a reply with sources", apps: ["gmail"] },
  { k: "Person", t: "Sales lead approves the email", apps: ["slack"] },
  { k: "Action", t: "Send · book the call", apps: ["gmail", "googlecalendar"] },
  { k: "Action", t: "Log the deal · tell the rep", apps: ["hubspot", "slack"] },
];

const TOOLS: { name: string; logo?: LogoSlug; slack?: boolean; scope: string; on: boolean }[] = [
  { name: "HubSpot", logo: "hubspot", scope: "Contacts, deals", on: true },
  { name: "Gmail", logo: "gmail", scope: "Drafts, send", on: true },
  { name: "Google Calendar", logo: "googlecalendar", scope: "Events", on: true },
  { name: "Slack", slack: true, scope: "#sales-approvals", on: true },
  { name: "Stripe", logo: "stripe", scope: "Not needed", on: false },
  { name: "QuickBooks", logo: "quickbooks", scope: "Not needed", on: false },
  { name: "Zendesk", logo: "zendesk", scope: "Not needed", on: false },
  { name: "Shopify", logo: "shopify", scope: "Not needed", on: false },
];

const PERMS: { scope: string; app: string; logo?: LogoSlug; verdict: "allow" | "ask" | "deny"; note: string }[] = [
  { scope: "crm.contacts.read", app: "HubSpot", logo: "hubspot", verdict: "allow", note: "Allowed" },
  { scope: "crm.deals.write", app: "HubSpot", logo: "hubspot", verdict: "allow", note: "Own pipeline only" },
  { scope: "calendar.events.insert", app: "Calendar", logo: "googlecalendar", verdict: "allow", note: "Allowed" },
  { scope: "email.send", app: "Gmail", logo: "gmail", verdict: "ask", note: "Needs a person" },
  { scope: "billing.*", app: "Stripe", logo: "stripe", verdict: "deny", note: "Out of scope" },
];

/* The trace: where each call starts and how long it runs, as a share of the
   run's timeline (the email's bar is the wait for its approval). */
const EXEC: { call: string; out: string; a: number; w: number; dur: string; hold?: boolean }[] = [
  { call: "qualify(lead)", out: "Fit: strong · mid-market", a: 0, w: 4, dur: "1.4 s" },
  { call: "reply.draft(cite = true)", out: "Draft ready · 2 sources", a: 4, w: 7, dur: "2.2 s" },
  { call: "email.send", out: "Held for approval", a: 11, w: 76, dur: "1 m 29 s", hold: true },
  { call: "calendar.events.insert", out: "Thu 10:30 · AE West", a: 88, w: 4, dur: "0.4 s" },
  { call: "crm.deals.create", out: "Deal opened · Discovery", a: 93, w: 4, dur: "0.3 s" },
];

const RECENT = [
  ["run_7e21c4", "Kettleby Supply", "Replied · not a fit yet", "13:48"],
  ["run_7d90b2", "Mallowpine Co.", "Call booked", "11:02"],
  ["run_7c55f0", "Corvanne", "Held · pricing question", "09:37"],
];

const LOG = [
  ["14:02:07", "trigger", "form.submitted · demo request"],
  ["14:02:08", "read", "crm.contacts · playbook · calendar"],
  ["14:02:09", "model", "qualify → strong fit"],
  ["14:02:11", "model", "draft → 2 citations · checks passed"],
  ["14:02:11", "hold", "email.send → waiting for sales lead"],
  ["14:03:40", "human", "approved by sales lead · 0 edits"],
  ["14:03:41", "write", "email sent · call booked · deal created"],
];

function Mark({ logo, slack, size = 14 }: { logo?: LogoSlug; slack?: boolean; size?: number }) {
  return (
    <span className={s.mk} style={logo && !slack ? { color: `#${LOGOS[logo].hex}` } : undefined}>
      {slack || !logo ? <SlackMark size={size} /> : <BrandLogo slug={logo} size={size} />}
    </span>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={s.ic}>
      <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
    </svg>
  );
}

/** How far into a stage each element appears, in ticks. */
const at = (t: number, k: number) => t >= k || undefined;

/** Execute: the first three calls arrive six ticks apart; the email then waits
 *  for its approval, and the last two follow it. */
const APPROVE_AT = 26;
const execAt = (i: number) => (i < 3 ? 4 + i * 6 : APPROVE_AT + 3 + (i - 3) * 5);

export function IntelligenceEngine() {
  const root = useRef<HTMLDivElement>(null);
  // Server render and first frame: the objective, written, about to run.
  // Reduced motion moves to the finished outcome instead.
  const [stage, setStage] = useState(0);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [still, setStill] = useState(false);
  const visible = useRef(false);
  const played = useRef(false);
  const state = useRef({ stage: 0, t: 0 });

  const go = useCallback((i: number, tick: number) => {
    state.current = { stage: i, t: tick };
    setStage(i);
    setT(tick);
  }, []);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStill(true);
      setPlaying(false);
      go(STAGES.length - 1, 999);
      return;
    }
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      const was = visible.current;
      visible.current = e.isIntersecting;
      if (visible.current && !was && !played.current) {
        played.current = true;
        go(0, 0);
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, [go]);

  useEffect(() => {
    if (!playing || still) return;
    const id = setInterval(() => {
      if (!visible.current) return;
      const { stage: i, t: k } = state.current;
      if (k + 1 < STAGES[i].ticks) go(i, k + 1);
      // After the outcome's hold, the run starts again from its objective.
      else go((i + 1) % STAGES.length, 0);
    }, TICK);
    return () => clearInterval(id);
  }, [playing, still, go]);

  const pick = (i: number) => {
    setPlaying(false);
    go(i, 999);
  };
  const toggle = () => {
    if (still) return;
    if (!playing && state.current.t >= 999) {
      const i = state.current.stage;
      go(i === STAGES.length - 1 ? 0 : i, 0);
    }
    setPlaying((p) => !p);
  };

  const cur = STAGES[stage];
  const approved = stage > 6 || (stage === 6 && t >= APPROVE_AT);
  const done = stage === STAGES.length - 1;
  const holding = stage === 6 && !approved;
  const calls = stage < 6 ? 0 : stage > 6 ? 5 : EXEC.filter((_, i) => t >= execAt(i) && (i < 3 || approved)).length;

  return (
    <div
      ref={root}
      className={s.engine}
      data-still={still || undefined}
      role="group"
      aria-roledescription="illustration"
      aria-label="Example run: an AI system turns a written objective into a finished, approved result"
    >
      <div className={s.chrome}>
        <span className={s.crumbs}>
          <b>{brand.name}</b>
          <i>/</i>Runs<i>/</i>
          <span>Demo request → qualified call</span>
        </span>
        <span className={s.chromeEnd}>
          <code className={s.runId}>run_7f3a91</code>
          <span className={s.status} data-state={done ? "done" : holding ? "hold" : playing ? "run" : "paused"}>
            {done ? (
              <Check />
            ) : holding || !playing ? (
              <svg viewBox="0 0 16 16" aria-hidden="true" className={s.ic}>
                <path d="M6 4.5v7M10 4.5v7" />
              </svg>
            ) : (
              <i className={s.spin} aria-hidden="true" />
            )}
            {done ? "Completed" : holding ? "Waiting for a person" : playing ? "Running" : "Paused"}
          </span>
        </span>
      </div>

      <div className={s.body}>
        {/* Objective: always visible, the sentence everything comes from. */}
        <div className={s.objective} aria-hidden="true">
          <p className={s.label}>Objective</p>
          <p className={s.objText}>{OBJECTIVE}</p>
          <p className={s.by}>
            <span className={s.avatar}>OP</span> Operations lead
          </p>
          <div className={s.ctx} data-shown={stage >= 1 || undefined}>
            <p className={s.label}>Understood as</p>
            <dl>
              {INTERPRET.map((r) => (
                <div key={r.k}>
                  <dt>{r.k}</dt>
                  <dd>{r.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* The scene for the current stage. */}
        <div className={s.scene} aria-hidden="true" key={cur.id} data-stage={cur.id}>
          <div className={s.sceneTop}>
            <p className={s.sceneHead}>{cur.name}</p>
            <span className={s.sceneMeta}>{META[cur.id]}</span>
          </div>

          {cur.id === "objective" && (
            <div className={s.composer}>
              <p className={s.composerText}>{OBJECTIVE}</p>
              <div className={s.composerFoot}>
                <span className={s.composerCtx}>
                  <Mark logo="hubspot" />
                  <Mark logo="notion" />
                  <Mark logo="googlecalendar" />
                  <em>Workspace context</em>
                </span>
                <span className={s.run} data-pressed={at(t, 8)}>
                  Plan it <kbd>↵</kbd>
                </span>
              </div>
            </div>
          )}
          {cur.id === "objective" && (
            <div className={s.recent}>
              <p className={s.label}>Recent runs of this agent</p>
              <ol>
                {RECENT.map(([id, who, result, time]) => (
                  <li key={id}>
                    <code>{id}</code>
                    <span>{who}</span>
                    <em>{result}</em>
                    <time>{time}</time>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {cur.id === "interpret" && (
            <dl className={s.kv}>
              {INTERPRET.map((r, i) => (
                <div key={r.k} data-shown={at(t, 2 + i * 4)} data-tone={r.tone}>
                  <dt>{r.k}</dt>
                  <dd>
                    {r.logo && <Mark logo={r.logo} />}
                    {r.v}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {cur.id === "interpret" && (
            <pre className={s.spec} data-shown={at(t, 18)}>
              <code>
                <span>trigger</span>  form.submitted(&quot;Book a demo&quot;){"\n"}
                <span>done</span>     email.sent + (call.booked | lead.declined){"\n"}
                <span>guards</span>   no_pricing, cite_sources{"\n"}
                <span>approve</span>  email.send → sales lead
              </code>
            </pre>
          )}

          {cur.id === "retrieve" && (
            <div className={s.records}>
              <article className={s.rec} data-app="hubspot" data-shown={at(t, 2)}>
                <div className={s.cardHead}>
                  <Mark logo="hubspot" />
                  <b>HubSpot</b>
                  <span>Contact</span>
                  <em>Read</em>
                </div>
                <div className={s.contact}>
                  <span className={s.hsAv}>DO</span>
                  <span>
                    <b>Dana Ortiz</b>
                    <small>Head of Operations · Bellweir Logistics</small>
                  </span>
                </div>
                <dl className={s.props}>
                  <div>
                    <dt>Lifecycle stage</dt>
                    <dd>Lead</dd>
                  </div>
                  <div>
                    <dt>Company size</dt>
                    <dd>50–200</dd>
                  </div>
                  <div>
                    <dt>Open deals</dt>
                    <dd>None</dd>
                  </div>
                  <div>
                    <dt>Contact owner</dt>
                    <dd>Unassigned</dd>
                  </div>
                </dl>
              </article>
              <article className={s.rec} data-app="notion" data-shown={at(t, 7)}>
                <div className={s.cardHead}>
                  <Mark logo="notion" />
                  <b>Notion</b>
                  <span>Sales playbook / Qualification</span>
                  <em>Read</em>
                </div>
                <div className={s.page}>
                  <b>Qualification</b>
                  <p>
                    <mark>Mid-market fit: 50–500 staff, ops-heavy teams.</mark>
                  </p>
                  <p>Never quote price before discovery.</p>
                </div>
              </article>
              <article className={s.rec} data-app="calendar" data-shown={at(t, 12)}>
                <div className={s.cardHead}>
                  <Mark logo="googlecalendar" />
                  <b>Calendar</b>
                  <span>AE West · Thu 17</span>
                  <em>Read</em>
                </div>
                <ol className={s.slots}>
                  <li>
                    <time>9:00</time>
                    <span data-busy="">Pipeline review</span>
                  </li>
                  <li>
                    <time>10:30</time>
                    <span data-pick="">Free · 30 min</span>
                  </li>
                  <li>
                    <time>13:00</time>
                    <span>Free · 30 min</span>
                  </li>
                </ol>
              </article>
            </div>
          )}

          {cur.id === "plan" && (
            <ol className={s.plan}>
              {PLAN.map((p, i) => (
                <li key={p.t} data-kind={p.k} data-shown={at(t, 2 + i * 4)}>
                  <span className={s.planIc} aria-hidden="true">
                    {p.k === "Person" ? "SL" : p.k === "Model" ? (
                      <svg viewBox="0 0 16 16" className={s.ic}>
                        <path d="M8 2.5v3M8 10.5v3M2.5 8h3M10.5 8h3M4.2 4.2l1.6 1.6M10.2 10.2l1.6 1.6M11.8 4.2l-1.6 1.6M5.8 10.2l-1.6 1.6" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 16 16" className={s.ic}>
                        <path d="M9 2 4 9h4l-1 5 5-7H8z" />
                      </svg>
                    )}
                  </span>
                  <span className={s.planT}>{p.t}</span>
                  <span className={s.planApps}>
                    {p.apps.map((a) => (a === "slack" ? <Mark key={a} slack /> : <Mark key={a} logo={a} />))}
                  </span>
                  <span className={s.planK}>{p.k}</span>
                </li>
              ))}
            </ol>
          )}

          {cur.id === "tools" && (
            <ul className={s.tools}>
              {TOOLS.map((tool, i) => (
                <li key={tool.name} data-on={(tool.on && at(t, 3 + i * 2)) || undefined} data-off={(!tool.on && at(t, 12)) || undefined}>
                  <Mark logo={tool.logo} slack={tool.slack} size={16} />
                  <span className={s.toolName}>
                    <b>{tool.name}</b>
                    <small>{tool.scope}</small>
                  </span>
                  <span className={s.toggle} />
                </li>
              ))}
            </ul>
          )}

          {cur.id === "permissions" && (
            <table className={s.perms}>
              <tbody>
                {PERMS.map((p, i) => (
                  <tr key={p.scope} data-shown={at(t, 2 + i * 4)} data-verdict={p.verdict}>
                    <td>
                      <code>{p.scope}</code>
                    </td>
                    <td className={s.permApp}>
                      <Mark logo={p.logo} />
                      {p.app}
                    </td>
                    <td>
                      <span className={s.verdict}>{p.note}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {cur.id === "execute" && (
            <ol className={s.exec}>
              {EXEC.map((e, i) => {
                const shown = t >= execAt(i) && (i < 3 || approved);
                const isHold = e.hold && !approved;
                return (
                  <li
                    key={e.call}
                    data-shown={shown || undefined}
                    data-hold={(e.hold && shown && isHold) || undefined}
                    data-ok={(shown && !isHold) || undefined}
                    style={{ "--a": e.a, "--w": e.w } as CSSProperties}
                  >
                    <span className={s.tick} />
                    <code>{e.call}</code>
                    <span className={s.bar}>
                      <i />
                    </span>
                    <span className={s.out}>{e.hold ? (approved ? `Approved · ${e.dur}` : e.out) : `${e.out} · ${e.dur}`}</span>
                    {e.hold && shown && (
                      <span className={s.approval} data-approved={approved || undefined}>
                        <SlackMark size={13} />
                        <span className={s.apText}>
                          <b>#sales-approvals</b> Send the reply to Dana Ortiz?
                        </span>
                        <span className={s.apBtn}>{approved ? "Approved by sales lead" : "Approve"}</span>
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          )}

          {cur.id === "record" && (
            <ol className={s.log}>
              {LOG.map(([time, kind, text], i) => (
                <li key={time + kind} data-kind={kind} data-shown={at(t, 1 + i * 3)}>
                  <time>{time}</time>
                  <span>{kind}</span>
                  {text}
                </li>
              ))}
            </ol>
          )}

          {cur.id === "outcome" && (
            <div className={s.outcome}>
              <ul>
                <li data-shown={at(t, 2)} data-app="gmail">
                  <div className={s.cardHead}>
                    <Mark logo="gmail" />
                    <b>Reply sent</b>
                    <em>Gmail</em>
                  </div>
                  <p className={s.oMain}>Re: Demo request</p>
                  <p className={s.oSnip}>Hi Dana, thanks for reaching out. Teams your size usually start with support triage…</p>
                  <p>To Dana Ortiz · 2 sources · approved by the sales lead</p>
                </li>
                <li data-shown={at(t, 6)} data-app="calendar">
                  <div className={s.cardHead}>
                    <Mark logo="googlecalendar" />
                    <b>Call booked</b>
                    <em>Calendar</em>
                  </div>
                  <p className={s.oEvent}>
                    <b>Bellweir Logistics · Discovery</b>
                    Thu 17 · 10:30 – 11:00
                  </p>
                  <p className={s.oSnip}>Dana Ortiz, AE West · video link added</p>
                  <p>Booked inside AE West&apos;s open hours</p>
                </li>
                <li data-shown={at(t, 10)} data-app="hubspot">
                  <div className={s.cardHead}>
                    <Mark logo="hubspot" />
                    <b>Deal opened</b>
                    <em>HubSpot</em>
                  </div>
                  <p className={s.oMain}>Bellweir Logistics</p>
                  <ol className={s.pipe} aria-hidden="true">
                    <li>Lead</li>
                    <li data-on="">Discovery</li>
                    <li>Proposal</li>
                    <li>Closed</li>
                  </ol>
                  <p>Owner AE West · run attached to the deal</p>
                </li>
              </ul>
              <p className={s.receipt} data-shown={at(t, 14)}>
                <Check />7 steps · 1 approval · 0 policy exceptions
              </p>
            </div>
          )}
        </div>

        {/* Plain English: what is happening, for anyone. */}
        <div className={s.plain}>
          <p className={s.label}>In plain English</p>
          <p className={s.plainText} aria-live={playing ? "off" : "polite"}>
            {cur.plain}
          </p>
          <dl className={s.stats} aria-hidden="true">
            <div>
              <dt>Tool calls</dt>
              <dd>{calls}</dd>
            </div>
            <div>
              <dt>Approvals</dt>
              <dd>{approved ? 1 : 0}</dd>
            </div>
            <div>
              <dt>Exceptions</dt>
              <dd>0</dd>
            </div>
            <div>
              <dt>Started</dt>
              <dd>14:02:07</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className={s.rail}>
        <button type="button" className={s.play} onClick={toggle} aria-label={playing ? "Pause the example run" : "Play the example run"} hidden={still}>
          {playing ? (
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <path d="M3 2h2v8H3zM7 2h2v8H7z" fill="currentColor" />
            </svg>
          ) : (
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <path d="M3 1.8 10 6l-7 4.2z" fill="currentColor" />
            </svg>
          )}
        </button>
        <ol className={s.stages} aria-label="Stages of the run">
          {STAGES.map((st, i) => (
            <li key={st.id}>
              <button
                type="button"
                onClick={() => pick(i)}
                aria-current={i === stage ? "step" : undefined}
                data-past={i < stage || undefined}
                style={{ "--p": i === stage ? Math.min(1, t / st.ticks) : i < stage ? 1 : 0 } as CSSProperties}
              >
                <span>{st.name}</span>
              </button>
            </li>
          ))}
        </ol>
        {/* Phone only: the nine segments are too narrow to tap, so they become a
            progress line (a picture, not controls) and two full-size buttons
            step through the run. */}
        <ol className={s.dots} aria-hidden="true">
          {STAGES.map((st, i) => (
            <li key={st.id} data-past={i < stage || undefined} style={{ "--p": i === stage ? Math.min(1, t / st.ticks) : i < stage ? 1 : 0 } as CSSProperties} />
          ))}
        </ol>
        <div className={s.stepper}>
          <button type="button" onClick={() => pick(Math.max(0, stage - 1))} disabled={stage === 0} aria-label="Previous stage">
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <path d="M7.5 2.5 4 6l3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" onClick={() => pick(Math.min(STAGES.length - 1, stage + 1))} disabled={stage === STAGES.length - 1} aria-label="Next stage">
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <path d="M4.5 2.5 8 6 4.5 9.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
