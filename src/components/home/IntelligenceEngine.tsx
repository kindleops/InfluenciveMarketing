"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { LOGOS, type LogoSlug } from "@/content/logos";
import { SlackMark } from "@/components/flows/SlackMark";
import { ScreenWindow } from "@/components/flows/Screens";
import { Director, type Act } from "@/components/flows/Director";
import type { Screen } from "@/content/flow-screens";
import type { FlowSystem } from "@/content/flows";
import s from "./engine.module.css";
import { brand } from "@/config/brand";

/*
 * The hero: one run of an agent, from a written objective to a booked call.
 * On the left, the run's trace ticks through its stages as a labelled
 * waterfall (step, tool, duration); on the right, the work itself, in the
 * team's real tools (HubSpot, Notion, Google Calendar, Gmail, Slack) and in
 * the run's own light pages. Both move together.
 *
 * Every value is an example (a fictional run, not a live system).
 * The first frame (server render included) is the objective, already
 * written, so the run starts where the page starts and nothing jumps back
 * when it begins. While on screen it loops in about 25 seconds, resting on
 * the outcome before it starts again. A visitor can pause it or pick a stage.
 * Reduced motion shows each stage complete, starting from the outcome.
 */

const TICK = 90;

type StageId = "objective" | "interpret" | "retrieve" | "plan" | "tools" | "permissions" | "execute" | "record" | "outcome";
type Mk = LogoSlug | "slack";

/** Each stage, its span in the run (seconds from the trigger), what it touched and how long it took. */
const STAGES: { id: StageId; name: string; meta: string; ticks: number; span: [number, number]; marks: Mk[]; dur: string }[] = [
  { id: "objective", name: "Objective", meta: "Written by the operations lead", ticks: 14, span: [0, 0], marks: [], dur: "Written" },
  { id: "interpret", name: "Interpret", meta: "Compiled to a run spec", ticks: 16, span: [0, 0.42], marks: ["anthropic"], dur: "0.4 s" },
  { id: "retrieve", name: "Retrieve", meta: "3 sources · read only", ticks: 38, span: [0.42, 1.6], marks: ["hubspot", "googlecalendar", "notion"], dur: "1.2 s" },
  { id: "plan", name: "Plan", meta: "5 steps · 1 person", ticks: 18, span: [1.6, 2.38], marks: ["anthropic"], dur: "0.8 s" },
  { id: "tools", name: "Tools", meta: "4 of 8 connected", ticks: 14, span: [2.38, 2.46], marks: [], dur: "80 ms" },
  { id: "permissions", name: "Permissions", meta: "Policy · sales agent", ticks: 18, span: [2.46, 2.52], marks: [], dur: "60 ms" },
  { id: "execute", name: "Execute", meta: "Gmail · Slack", ticks: 56, span: [2.52, 94.1], marks: ["gmail", "slack"], dur: "1m 32s" },
  { id: "record", name: "Record", meta: "Audit log · 7 entries", ticks: 16, span: [94.1, 94.2], marks: [], dur: "0.1 s" },
  { id: "outcome", name: "Outcome", meta: "Landed in 3 tools", ticks: 82, span: [94.2, 94.2], marks: [], dur: "1m 34s" },
];
const EXEC_I = 6;

/** Execute's own spans, and the ticks of the stage in which each runs. */
const APPROVE_AT = 28;
const KIDS: { name: string; marks: Mk[]; span: [number, number]; dur: string; from: number; to: number; hold?: boolean }[] = [
  { name: "Draft reply", marks: ["anthropic", "gmail"], span: [2.52, 4.74], dur: "2.2 s", from: 0, to: 13 },
  { name: "Approval", marks: ["slack"], span: [4.74, 93.5], dur: "1m 29s", from: 13, to: APPROVE_AT, hold: true },
  { name: "Send reply", marks: ["gmail"], span: [93.5, 93.7], dur: "0.2 s", from: 46, to: 48 },
  { name: "Book call", marks: ["googlecalendar"], span: [93.7, 94.0], dur: "0.3 s", from: 48, to: 50 },
  { name: "Open deal", marks: ["hubspot"], span: [94.0, 94.1], dur: "0.1 s", from: 50, to: 52 },
];

/** The trace's time axis: the first five seconds take most of the width; the
 *  wait for a person is drawn after a break. */
const x = (sec: number) => (sec <= 5 ? (sec / 5) * 0.56 : 0.62 + ((sec - 5) / 90) * 0.38);
const AXIS: [string, number][] = [
  ["0", 0],
  ["3 s", 3],
  ["1m 30s", 95],
];

const OBJECTIVE = "When a demo request comes in, qualify it, reply with the right answer, and book a call if it's a fit.";

const INTERPRET: { k: string; v: string; ask?: boolean }[] = [
  { k: "Starts when", v: "A demo form is submitted" },
  { k: "Done when", v: "Reply sent, and a call booked or declined" },
  { k: "Rules", v: "No pricing promises · cite sources" },
  { k: "Ask a person", v: "Before any email leaves", ask: true },
];

const PLAN: { k: "Model" | "Person" | "Action"; t: string; apps: Mk[] }[] = [
  { k: "Model", t: "Qualify against the sales playbook", apps: ["notion", "hubspot"] },
  { k: "Model", t: "Draft a reply with sources", apps: ["gmail"] },
  { k: "Person", t: "Sales lead approves the email", apps: ["slack"] },
  { k: "Action", t: "Send the reply and book the call", apps: ["gmail", "googlecalendar"] },
  { k: "Action", t: "Open the deal and tell the rep", apps: ["hubspot", "slack"] },
];

const TOOLS: { name: string; mk: Mk; scope: string; on: boolean }[] = [
  { name: "HubSpot", mk: "hubspot", scope: "Contacts, deals", on: true },
  { name: "Gmail", mk: "gmail", scope: "Drafts, send", on: true },
  { name: "Google Calendar", mk: "googlecalendar", scope: "Events", on: true },
  { name: "Slack", mk: "slack", scope: "#sales-approvals", on: true },
  { name: "Stripe", mk: "stripe", scope: "Not needed", on: false },
  { name: "QuickBooks", mk: "quickbooks", scope: "Not needed", on: false },
  { name: "Zendesk", mk: "zendesk", scope: "Not needed", on: false },
  { name: "Shopify", mk: "shopify", scope: "Not needed", on: false },
];

const PERMS: { scope: string; app: string; mk: Mk; verdict: "allow" | "ask" | "deny"; note: string }[] = [
  { scope: "crm.contacts.read", app: "HubSpot", mk: "hubspot", verdict: "allow", note: "Allowed" },
  { scope: "crm.deals.write", app: "HubSpot", mk: "hubspot", verdict: "allow", note: "Own pipeline only" },
  { scope: "calendar.events.insert", app: "Calendar", mk: "googlecalendar", verdict: "allow", note: "Allowed" },
  { scope: "email.send", app: "Gmail", mk: "gmail", verdict: "ask", note: "Needs a person" },
  { scope: "billing.*", app: "Stripe", mk: "stripe", verdict: "deny", note: "Out of scope" },
];

const RECENT = [
  ["run_7e21c4", "Kettleby Supply", "Replied · not a fit yet", "08:54"],
  ["run_7d90b2", "Mallowpine Co.", "Call booked", "Wed 16:02"],
  ["run_7c55f0", "Corvanne", "Held · pricing question", "Wed 11:37"],
];

const LOG: [string, string, string][] = [
  ["09:12:07", "trigger", "form.submitted · demo request from Bellweir Logistics"],
  ["09:12:08", "read", "HubSpot contact · Notion playbook · Calendar"],
  ["09:12:09", "model", "qualify → strong fit, mid-market"],
  ["09:12:11", "model", "draft → 2 citations · checks passed"],
  ["09:12:11", "hold", "email.send → waiting for the sales lead"],
  ["09:13:40", "person", "approved in Slack by the sales lead · 0 edits"],
  ["09:13:41", "write", "email sent · call booked · deal opened"],
];

/* ---- The team's tools, as the flows draw them ------------------------------ */
const HUBSPOT: FlowSystem = { name: "HubSpot", logo: "hubspot" };
const GMAIL: FlowSystem = { name: "Gmail", logo: "gmail" };
const CAL: FlowSystem = { name: "Google Calendar", logo: "googlecalendar" };
const NOTION: FlowSystem = { name: "Notion", logo: "notion" };
const SLACK: FlowSystem = { name: "Slack" };

const BODY = ["Hi Dana, thanks for reaching out. Teams your size usually start with support triage.", "Does Friday at 10:30 work for a 30-minute call with me?"];
const SC: Record<string, Screen> = {
  contact: {
    t: "crm",
    kind: "Contact",
    name: "Dana Ortiz",
    sub: "Head of Operations · Bellweir Logistics",
    props: [
      ["Lifecycle stage", "Lead"],
      ["Company size", "50–200"],
      ["Source", "Demo form"],
      ["Owner", "Unassigned"],
    ],
    assign: "Jonah Pryce",
    when: "Today 9:12 AM",
  },
  // Today is Thursday the 17th, a little after 9:12; the call is the next morning.
  slots: { t: "calendar", day: "Fri 18", title: "Bellweir · Discovery", time: "10:30 – 11:00", who: ["Dana Ortiz", "Jonah Pryce"], today: "Thu 17", now: 0.2 },
  playbook: {
    t: "doc",
    icon: "📘",
    title: "Qualification",
    space: "Sales playbook",
    blocks: ["Mid-market fit: 50–500 staff, ops-heavy teams.", "Book discovery with the territory's rep within two business days.", "Never quote price before discovery."],
    hl: [0],
    note: "Used to qualify Bellweir Logistics",
  },
  draft: { t: "email", folder: "Drafts", from: "Jonah Pryce", to: "dana@bellweir…", subject: "Re: Demo request", body: BODY, time: "9:12 AM" },
  approval: {
    t: "chat",
    channel: "sales-approvals",
    text: "The reply to Dana Ortiz at Bellweir Logistics is ready, with 2 sources. Send it and book Fri 10:30?",
    fields: [
      ["Fit", "Strong · mid-market"],
      ["Rep", "Jonah Pryce"],
    ],
    actions: ["Approve", "Edit"],
    approved: "Approved by sales lead",
    time: "9:12 AM",
    before: "8:47 AM",
  },
  sent: { t: "email", folder: "Sent", from: "Jonah Pryce", to: "dana@bellweir…", subject: "Re: Demo request", body: BODY, sent: true, time: "9:13 AM" },
  deal: {
    t: "crm",
    kind: "Deal",
    name: "Bellweir Logistics · Automation",
    sub: "Pipeline: New business",
    props: [
      ["Owner", "Jonah Pryce"],
      ["Source", "Demo form"],
      ["Close date", "Next quarter"],
    ],
    stage: ["Discovery", "Demo", "Proposal", "Closed won"],
    at: 0,
    when: "Today 9:13 AM",
  },
};

/* What each window does while it is up (stable arrays: Director effect deps). */
const NONE: Act[] = [];
const READ: Act[] = [["wait", 150], ["fire", "hl"], ["hover", "hl"], ["wait", 300]];
const DRAFT: Act[] = [["wait", 150], ["type", "body"], ["wait", 2000], ["click", "send"], ["wait", 300]];
const APPROVE: Act[] = [["wait", 700], ["fire", "post"], ["wait", 450], ["click", "approve"], ["wait", 300]];
const BOOKED: Act[] = [["wait", 200], ["fire", "drop"], ["hover", "slot"], ["wait", 300]];
const SENT: Act[] = [["wait", 200], ["fire", "send"]];
const OPENED: Act[] = [["wait", 300], ["fire", "saved"], ["wait", 600]];

type Win = { slot: "a" | "b" | "c"; sys: FlowSystem; screen: Screen; acts: Act[]; at: number };
const WINDOWS: Partial<Record<StageId, Win[]>> = {
  retrieve: [
    { slot: "a", sys: HUBSPOT, screen: SC.contact, acts: NONE, at: 1 },
    { slot: "b", sys: CAL, screen: SC.slots, acts: NONE, at: 9 },
    { slot: "c", sys: NOTION, screen: SC.playbook, acts: READ, at: 17 },
  ],
  execute: [
    { slot: "a", sys: GMAIL, screen: SC.draft, acts: DRAFT, at: 0 },
    { slot: "c", sys: SLACK, screen: SC.approval, acts: APPROVE, at: 10 },
  ],
  outcome: [
    { slot: "a", sys: GMAIL, screen: SC.sent, acts: SENT, at: 1 },
    { slot: "b", sys: HUBSPOT, screen: SC.deal, acts: OPENED, at: 5 },
    { slot: "c", sys: CAL, screen: SC.slots, acts: BOOKED, at: 9 },
  ],
};

function Mark({ mk, size = 13 }: { mk: Mk; size?: number }) {
  return (
    <span className={s.mk} style={mk !== "slack" ? { color: `#${LOGOS[mk].hex}` } : undefined}>
      {mk === "slack" ? <SlackMark size={size} /> : <BrandLogo slug={mk} size={size} />}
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

/** A trace row's state icon. */
function StateIcon({ st }: { st: "queued" | "running" | "hold" | "done" }) {
  if (st === "running") return <i className={s.spin} aria-hidden="true" />;
  if (st === "done")
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true" className={s.ic}>
        <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
      </svg>
    );
  if (st === "hold")
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true" className={s.ic}>
        <path d="M6 4.5v7M10 4.5v7" />
      </svg>
    );
  return <i className={s.queued} aria-hidden="true" />;
}

/** How far into a stage each element appears, in ticks. */
const at = (t: number, k: number) => t >= k || undefined;

function Sheet({ title, meta, children }: { title: string; meta: string; children: ReactNode }) {
  return (
    <div className={s.sheet}>
      <div className={s.sheetHead}>
        <b>{title}</b>
        <span>{meta}</span>
      </div>
      {children}
    </div>
  );
}

/** One stage's work: the run's own page, or the team's tools as it works in them. */
function Scene({ id, t, playing, still }: { id: StageId; t: number; playing: boolean; still: boolean }) {
  const wins = WINDOWS[id];
  if (wins)
    return (
      <div className={s.desk} data-layout={id}>
        {wins.map((w) => (
          <div key={w.slot} className={s.slot} data-slot={w.slot} data-app={w.sys.name} data-in={at(t, w.at)}>
            {t >= w.at && (
              <Director screen={w.screen} still={still || !playing || t >= 999} acts={w.acts}>
                <ScreenWindow sys={w.sys} screen={w.screen} />
              </Director>
            )}
          </div>
        ))}
      </div>
    );

  switch (id) {
    case "objective":
      return (
        <Sheet title="Inbound demo requests" meta="Agent · sales">
          <div className={s.composer}>
            <p className={s.objText}>{OBJECTIVE}</p>
            <div className={s.composerFoot}>
              <span className={s.composerCtx}>
                <Mark mk="hubspot" />
                <Mark mk="notion" />
                <Mark mk="googlecalendar" />
                <em>Workspace context</em>
              </span>
              <span className={s.run} data-pressed={at(t, 8)}>
                Plan it <kbd>↵</kbd>
              </span>
            </div>
          </div>
          <div className={s.recent}>
            <p className={s.sub}>Recent runs</p>
            <ol>
              {RECENT.map(([rid, who, result, time]) => (
                <li key={rid}>
                  <code>{rid}</code>
                  <span>{who}</span>
                  <em>{result}</em>
                  <time>{time}</time>
                </li>
              ))}
            </ol>
          </div>
        </Sheet>
      );
    case "interpret":
      return (
        <Sheet title="Run spec" meta="From the objective">
          <dl className={s.kv}>
            {INTERPRET.map((r, i) => (
              <div key={r.k} data-shown={at(t, 1 + i * 3)} data-ask={r.ask || undefined}>
                <dt>{r.k}</dt>
                <dd>{r.v}</dd>
              </div>
            ))}
          </dl>
          <pre className={s.spec} data-shown={at(t, 13)}>
            <code>
              <span>trigger</span> form.submitted(&quot;Book a demo&quot;){"\n"}
              <span>done</span>    email.sent + (call.booked | lead.declined){"\n"}
              <span>guards</span>  no_pricing, cite_sources{"\n"}
              <span>approve</span> email.send → sales lead
            </code>
          </pre>
        </Sheet>
      );
    case "plan":
      return (
        <Sheet title="Plan" meta="Read before it runs">
          <ol className={s.plan}>
            {PLAN.map((p, i) => (
              <li key={p.t} data-kind={p.k} data-shown={at(t, 1 + i * 3)}>
                <span className={s.planK}>{p.k === "Person" ? "Sales lead" : p.k}</span>
                <span className={s.planT}>{p.t}</span>
                <span className={s.planApps}>
                  {p.apps.map((a) => (
                    <Mark key={a} mk={a} />
                  ))}
                </span>
              </li>
            ))}
          </ol>
        </Sheet>
      );
    case "tools":
      return (
        <Sheet title="Connections" meta="Only what this agent needs">
          <ul className={s.tools}>
            {TOOLS.map((tool, i) => (
              <li key={tool.name} data-on={(tool.on && at(t, 1 + i * 2)) || undefined} data-off={!tool.on || undefined}>
                <Mark mk={tool.mk} size={15} />
                <span className={s.toolName}>
                  <b>{tool.name}</b>
                  <small>{tool.scope}</small>
                </span>
                <span className={s.toggle} />
              </li>
            ))}
          </ul>
        </Sheet>
      );
    case "permissions":
      return (
        <Sheet title="Policy" meta="Checked on every call">
          <table className={s.perms}>
            <tbody>
              {PERMS.map((p, i) => (
                <tr key={p.scope} data-shown={at(t, 1 + i * 3)} data-verdict={p.verdict}>
                  <td>
                    <code>{p.scope}</code>
                  </td>
                  <td className={s.permApp}>
                    <Mark mk={p.mk} />
                    {p.app}
                  </td>
                  <td>
                    <span className={s.verdict}>{p.note}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Sheet>
      );
    case "record":
      return (
        <Sheet title="Audit log" meta="run_7f3a91">
          <ol className={s.log}>
            {LOG.map(([time, kind, text], i) => (
              <li key={time + kind} data-kind={kind} data-shown={at(t, 1 + i * 2)}>
                <time>{time}</time>
                <span>{kind}</span>
                {text}
              </li>
            ))}
          </ol>
        </Sheet>
      );
    default:
      return null;
  }
}

export function IntelligenceEngine() {
  const root = useRef<HTMLDivElement>(null);
  // Server render and first frame: the objective, written, about to run.
  // Reduced motion moves to the finished outcome instead.
  const [stage, setStage] = useState(0);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [still, setStill] = useState(false);
  // The stage on its way out, kept for its crossfade.
  const [leaving, setLeaving] = useState<number | null>(null);
  const visible = useRef(false);
  const played = useRef(false);
  const state = useRef({ stage: 0, t: 0 });

  const go = useCallback((i: number, tick: number) => {
    if (i !== state.current.stage) setLeaving(state.current.stage);
    state.current = { stage: i, t: tick };
    setStage(i);
    setT(tick);
  }, []);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStill(true);
      setPlaying(false);
      go(STAGES.length - 1, 999);
      setLeaving(null);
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

  useEffect(() => {
    if (leaving === null) return;
    const id = setTimeout(() => setLeaving(null), 420);
    return () => clearTimeout(id);
  }, [leaving]);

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
  const approved = stage > EXEC_I || (stage === EXEC_I && t >= APPROVE_AT);
  // The run completes once the last of its results has landed.
  const LANDED_AT = 12;
  const done = stage === STAGES.length - 1 && t >= LANDED_AT;
  const holding = stage === EXEC_I && !approved;

  const rowState = (i: number): "queued" | "running" | "hold" | "done" => {
    if (i < stage || (i === stage && t >= (i === STAGES.length - 1 ? LANDED_AT : STAGES[i].ticks - 1))) return "done";
    if (i > stage) return "queued";
    return holding ? "hold" : "running";
  };
  const kidState = (k: (typeof KIDS)[number]): "queued" | "running" | "hold" | "done" => {
    if (stage > EXEC_I) return "done";
    if (stage < EXEC_I || t < k.from) return "queued";
    if (t >= k.to) return "done";
    return k.hold ? "hold" : "running";
  };
  const progress = (i: number) => (i < stage ? 1 : i > stage ? 0 : Math.min(1, (t + 1) / (i === STAGES.length - 1 ? LANDED_AT : STAGES[i].ticks)));
  const kidProgress = (k: (typeof KIDS)[number]) => (stage > EXEC_I ? 1 : stage < EXEC_I || t < k.from ? 0 : Math.min(1, (t - k.from + 1) / Math.max(1, k.to - k.from)));
  const status = done ? "Completed · 1m 34s" : holding ? "Waiting for a person" : playing ? "Running" : "Paused";

  const playBtn = (cls: string) => (
    <button type="button" className={cls} onClick={toggle} aria-label={playing ? "Pause the example run" : "Play the example run"} hidden={still}>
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
  );

  return (
    <div
      ref={root}
      className={s.engine}
      data-still={still || undefined}
      data-run={playing && !still ? "playing" : "paused"}
      data-run-person={(stage === EXEC_I && t >= APPROVE_AT - 15) || stage > EXEC_I || undefined}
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
            {status}
          </span>
        </span>
      </div>

      <div className={s.body}>
        {/* The run's trace: one row per stage, each a way to jump to it. */}
        <div className={s.trace}>
          <div className={s.traceHead}>
            <span className={s.root}>
              <b>Trigger</b> Demo form · Bellweir Logistics <time>09:12:07</time>
            </span>
            {playBtn(s.playSm)}
          </div>
          <div className={`${s.row} ${s.axis}`} aria-hidden="true">
            <span className={s.axisLead}>Step</span>
            <span className={s.track}>
              {AXIS.map(([label, sec]) => (
                <span key={label} style={{ "--x": x(sec) } as CSSProperties}>
                  {label}
                </span>
              ))}
              <em className={s.axisBreak} style={{ "--x": 0.59 } as CSSProperties} />
            </span>
            <span className={s.dur}>Time</span>
          </div>
          <ol className={s.stages} aria-label="Stages of the run">
            {STAGES.map((st, i) => {
              const state = rowState(i);
              return (
                <li key={st.id} data-state={state}>
                  <button type="button" onClick={() => pick(i)} aria-label={st.name} aria-current={i === stage ? "step" : undefined} className={s.row}>
                    <span className={s.state}>
                      <StateIcon st={state} />
                    </span>
                    <span className={s.rName}>{st.name}</span>
                    <span className={s.rMarks}>
                      {st.id === "objective" ? (
                        <span className={s.person}>OP</span>
                      ) : (
                        st.marks.map((m) => <Mark key={m} mk={m} size={11} />)
                      )}
                    </span>
                    <span className={s.track}>
                      {st.span[1] > st.span[0] && (
                        <i style={{ "--a": x(st.span[0]), "--w": x(st.span[1]) - x(st.span[0]), "--p": progress(i) } as CSSProperties} data-hold={st.id === "execute" || undefined} />
                      )}
                      {st.id === "outcome" && state === "done" && <b className={s.pin} style={{ "--a": x(st.span[0]) } as CSSProperties} />}
                    </span>
                    <span className={s.dur}>{state === "done" ? st.dur : state === "queued" ? "Queued" : state === "hold" ? "Waiting" : "Running"}</span>
                  </button>
                  {st.id === "execute" && (
                    <ul className={s.kids} aria-hidden="true">
                      {KIDS.map((k) => {
                        const ks = kidState(k);
                        return (
                          <li key={k.name} data-state={ks} className={s.row}>
                            <span className={s.state}>
                              <StateIcon st={ks} />
                            </span>
                            <span className={s.rName}>{k.name}</span>
                            <span className={s.rMarks}>
                              {k.marks.map((m) => (
                                <Mark key={m} mk={m} size={11} />
                              ))}
                            </span>
                            <span className={s.track}>
                              <i style={{ "--a": x(k.span[0]), "--w": x(k.span[1]) - x(k.span[0]), "--p": kidProgress(k) } as CSSProperties} data-wait={k.hold || undefined} />
                            </span>
                            <span className={s.dur}>{ks === "done" ? k.dur : ks === "queued" ? "Queued" : ks === "hold" ? "Waiting" : "Running"}</span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        {/* The work, as it happens. */}
        <div className={s.well} aria-hidden="true">
          <div className={s.sceneTop}>
            <p className={s.sceneHead}>{cur.name}</p>
            {cur.id === "outcome" && (
              <span className={s.sceneMeta} data-alt="">
                {cur.meta}
              </span>
            )}
            {cur.id === "outcome" ? (
              <span className={s.landed}>
                <span data-on={at(t, 2)}>
                  <Mark mk="gmail" size={11} />
                  Reply sent
                </span>
                <span data-on={at(t, 10)}>
                  <Mark mk="googlecalendar" size={11} />
                  Call booked
                </span>
                <span data-on={at(t, 6)}>
                  <Mark mk="hubspot" size={11} />
                  Deal opened
                </span>
              </span>
            ) : (
              <span className={s.sceneMeta}>{cur.meta}</span>
            )}
          </div>
          <div className={s.stage}>
            {leaving !== null && leaving !== stage && (
              <div className={s.scene} data-role="out" key={`out-${STAGES[leaving].id}`}>
                <Scene id={STAGES[leaving].id} t={999} playing={false} still />
              </div>
            )}
            <div className={s.scene} data-stage={cur.id} key={cur.id}>
              <Scene id={cur.id} t={t} playing={playing} still={still} />
            </div>
          </div>
        </div>
      </div>

      {/* Phones: the trace gives way to a progress line (a picture, not
          controls) and two full-size buttons that step through the run. */}
      <div className={s.rail}>
        {playBtn(s.play)}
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
