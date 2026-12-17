"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import type { LogoSlug } from "@/content/logos";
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

const INTERPRET = [
  ["Starts when", "A demo form is submitted"],
  ["Done when", "Reply sent · call booked or declined"],
  ["Rules", "No pricing promises · cite sources"],
  ["Ask a person", "Before any email leaves"],
];

const SOURCES: { logo: LogoSlug; app: string; title: string; found: string }[] = [
  { logo: "hubspot", app: "HubSpot", title: "Contact · Bellweir Logistics", found: "120 staff · no open deal" },
  { logo: "notion", app: "Notion", title: "Sales playbook › Qualification", found: "Fit rules for mid-market" },
  { logo: "googlecalendar", app: "Google Calendar", title: "AE West · availability", found: "3 open slots on Thursday" },
];

const PLAN = [
  { k: "Model", t: "Qualify against the playbook" },
  { k: "Model", t: "Draft a reply with sources" },
  { k: "Person", t: "Sales lead approves the email" },
  { k: "Action", t: "Send · book the call" },
  { k: "Action", t: "Log the deal · tell the rep" },
];

const TOOLS: { name: string; logo?: LogoSlug; mono?: string; on: boolean }[] = [
  { name: "HubSpot", logo: "hubspot", on: true },
  { name: "Gmail", logo: "gmail", on: true },
  { name: "Google Calendar", logo: "googlecalendar", on: true },
  { name: "Slack", mono: "Sl", on: true },
  { name: "Stripe", logo: "stripe", on: false },
  { name: "QuickBooks", logo: "quickbooks", on: false },
  { name: "Zendesk", logo: "zendesk", on: false },
  { name: "Shopify", logo: "shopify", on: false },
];

const PERMS: { scope: string; verdict: "allow" | "ask" | "deny"; note: string }[] = [
  { scope: "crm.contacts.read", verdict: "allow", note: "Allowed" },
  { scope: "crm.deals.write", verdict: "allow", note: "Own pipeline only" },
  { scope: "calendar.events.insert", verdict: "allow", note: "Allowed" },
  { scope: "email.send", verdict: "ask", note: "Needs a person" },
  { scope: "billing.*", verdict: "deny", note: "Out of scope" },
];

const EXEC = [
  { call: "qualify(lead)", out: "Fit: strong · mid-market" },
  { call: "reply.draft(cite = true)", out: "Draft ready · 2 sources" },
  { call: "email.send", out: "Held for approval", hold: true },
  { call: "calendar.events.insert", out: "Thu 10:30 · AE West" },
  { call: "crm.deals.create", out: "Deal opened · Discovery" },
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
        <span className={s.status} data-state={done ? "done" : stage === 6 && !approved ? "hold" : "run"}>
          <i />
          {done ? "Complete" : stage === 6 && !approved ? "Waiting for a person" : "Running"}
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
            <ul>
              {INTERPRET.map(([k, v]) => (
                <li key={k}>
                  <span>{k}</span>
                  {v}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* The scene for the current stage. */}
        <div className={s.scene} aria-hidden="true" key={cur.id} data-stage={cur.id}>
          <p className={s.sceneHead}>{cur.name}</p>

          {cur.id === "objective" && (
            <div className={s.composer}>
              <p className={s.composerText}>{OBJECTIVE}</p>
              <div className={s.composerFoot}>
                <span>Plain language · no setup</span>
                <span className={s.run} data-pressed={at(t, 8)}>
                  Plan it <kbd>↵</kbd>
                </span>
              </div>
            </div>
          )}

          {cur.id === "interpret" && (
            <dl className={s.kv}>
              {INTERPRET.map(([k, v], i) => (
                <div key={k} data-shown={at(t, 2 + i * 4)}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          )}

          {cur.id === "retrieve" && (
            <ul className={s.sources}>
              {SOURCES.map((src, i) => (
                <li key={src.app} data-shown={at(t, 2 + i * 5)}>
                  <BrandLogo slug={src.logo} size={18} className={s.logo} />
                  <span>
                    <b>{src.title}</b>
                    <em>{src.app}</em>
                  </span>
                  <span className={s.found}>{src.found}</span>
                </li>
              ))}
            </ul>
          )}

          {cur.id === "plan" && (
            <ol className={s.plan}>
              {PLAN.map((p, i) => (
                <li key={p.t} data-kind={p.k} data-shown={at(t, 2 + i * 4)}>
                  <span className={s.planK}>{p.k}</span>
                  {p.t}
                </li>
              ))}
            </ol>
          )}

          {cur.id === "tools" && (
            <ul className={s.tools}>
              {TOOLS.map((tool, i) => (
                <li key={tool.name} data-on={(tool.on && at(t, 3 + i * 2)) || undefined} data-off={(!tool.on && at(t, 12)) || undefined}>
                  {tool.logo ? <BrandLogo slug={tool.logo} size={20} className={s.logo} /> : <span className={s.mono}>{tool.mono}</span>}
                  <span>{tool.name}</span>
                  <em>{tool.on ? "Selected" : "Not needed"}</em>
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
                  <li key={e.call} data-shown={shown || undefined} data-hold={(e.hold && shown && isHold) || undefined} data-ok={(shown && !isHold) || undefined}>
                    <span className={s.tick} />
                    <code>{e.call}</code>
                    <span className={s.out}>{e.hold && approved ? "Approved by sales lead · sent" : e.out}</span>
                    {e.hold && shown && (
                      <span className={s.approval} data-approved={approved || undefined}>
                        <span className={s.avatar}>SL</span>
                        {approved ? "Approved" : "Approve email?"}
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
                {[
                  { logo: "gmail" as LogoSlug, t: "Reply sent", d: "Approved by the sales lead, 2 sources cited" },
                  { logo: "googlecalendar" as LogoSlug, t: "Call booked", d: "Thursday 10:30 with AE West" },
                  { logo: "hubspot" as LogoSlug, t: "Deal opened", d: "Discovery stage, full run attached" },
                ].map((o, i) => (
                  <li key={o.t} data-shown={at(t, 2 + i * 4)}>
                    <BrandLogo slug={o.logo} size={20} className={s.logo} />
                    <span>
                      <b>{o.t}</b>
                      {o.d}
                    </span>
                  </li>
                ))}
              </ul>
              <p className={s.receipt} data-shown={at(t, 14)}>
                7 steps · 1 approval · 0 policy exceptions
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
