"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { CodeView } from "../code";
import { portion, useSimulation, type Step } from "../sim";
import { DemoFrame, Segmented, Status, Tabs, type Tone } from "../ui";
import d from "../demo.module.css";
import s from "./lifecycle.module.css";

/*
 * Lifecycle marketing for a fictional subscription product (Quillstack, a
 * team docs app). One system end to end: product events stream in, a
 * segment re-evaluates its readable rule, a branching journey picks a lane,
 * a guard gate decides send / hold / suppress before anything goes out, the
 * message renders with the customer's own values and a plain-text part, and
 * per-message analytics count delivered, clicked and converted.
 *
 * Everything is derived from the example data at the bottom: the segment
 * counts, each customer's gate decision, the journey path and the stream
 * rows come from the same twelve customers, so changing a rule or the
 * customer being followed changes every panel consistently.
 */

type Focus = "mara" | "aiko" | "tomas" | "priya";
type Pane = "segment" | "guards" | "message" | "analytics";
type MsgId = "tips" | "nudge" | "ending";
type NodeId = "entry" | "branch" | "tips" | "nudge" | "wait" | "ending" | "end" | "conv" | "sup";
type NState = "idle" | "now" | "done" | "skip" | "held" | "err";
type Res = "pass" | "hold" | "sup" | "skip" | "pending";
type Cust = { id: string; name: string; email: string; company: string; tz: string; off: number; plan: "trial" | "paid"; day: number; uses: number; mate: string | null; consent: string | null; unsub?: string; bounce?: string; sent7d: number; capFrees?: string };
type Ev = { ts: string; who: string; name: string; props: Record<string, string | number>; at?: number };
type Verdict = { kind: "send" | "hold" | "sup"; reason: string; until?: string; line: number[] };
type Rules = { day: string; uses: string };

const STEPS: (Step & { pane: Pane })[] = [
  { id: "events", label: "Receive the events", ms: 4200, pane: "segment" },
  { id: "segment", label: "Update the segment", ms: 3400, pane: "segment" },
  { id: "enter", label: "Enter the journey", ms: 2200, pane: "segment" },
  { id: "branch", label: "Branch on behaviour", ms: 2400, pane: "guards" },
  { id: "guards", label: "Check the guards", ms: 4400, pane: "guards" },
  { id: "render", label: "Render the message", ms: 3800, pane: "message" },
  { id: "send", label: "Send and track", ms: 3200, pane: "message" },
  { id: "wait", label: "Wait in the journey", ms: 2400, pane: "message" },
  { id: "goal", label: "Exit on the goal", ms: 2800, pane: "message" },
  { id: "analytics", label: "Read the analytics", ms: 4200, pane: "analytics" },
];
const LAST = STEPS.length - 1;

const FOCI: { id: Focus; label: string }[] = [
  { id: "mara", label: "Mara" },
  { id: "aiko", label: "Aiko" },
  { id: "tomas", label: "Tomas" },
  { id: "priya", label: "Priya" },
];

/* ---- Helpers --------------------------------------------------------------- */

const NOW = 14 * 60 + 10; // 2026-12-11 14:10 UTC, the segment refresh
const hm = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const when = (ts: string) => `Dec ${Number(ts.slice(8, 10))} ${ts.slice(11, 16)}`;
const short = (ts: string) => `${ts.slice(8, 10) === "11" ? "" : `Dec ${Number(ts.slice(8, 10))} `}${ts.slice(11, 16)} UTC`;
const num = (v: number) => v.toLocaleString("en-US");
const rate = (a: number, b: number) => `${((a / b) * 100).toFixed(1)}%`;
const cust = (id: string) => CUSTOMERS.find((c) => c.id === id)!;
const first = (c: Cust) => c.name.split(" ")[0];
const ini = (c: Cust) => c.name.split(" ").map((w) => w[0]).join("");
const localMin = (c: Cust) => (NOW + c.off * 60 + 1440) % 1440;
const TOKEN_RE = /\{\{\s*([a-z_0-9]+)(?:\s*\|\s*"([^"]*)")?\s*\}\}/;

/** The guard gate, in the same order as guards.ts. The first failing guard decides; later ones do not run. */
function gate(c: Cust) {
  const local = localMin(c);
  const rel = NOW + ((8 * 60 - local + 1440) % 1440);
  const rows: { id: string; name: string; rule: string; val: string; fail: Verdict | null }[] = [
    { id: "consent", name: "Consent", rule: "lifecycle consent on record", val: c.consent ?? "none on record · imported list", fail: c.consent ? null : { kind: "sup", reason: "no lifecycle consent", line: [3] } },
    { id: "unsub", name: "Unsubscribe", rule: "not on the suppression list", val: c.unsub ? `unsubscribed · ${c.unsub}` : "not listed", fail: c.unsub ? { kind: "sup", reason: "unsubscribed", line: [4] } : null },
    { id: "bounce", name: "Bounce status", rule: "no hard bounce, under 3 soft", val: c.bounce ?? "clean", fail: c.bounce ? { kind: "sup", reason: "hard bounce", line: [5] } : null },
    {
      id: "quiet", name: "Quiet hours", rule: "08:00–21:00 in their time zone", val: `${hm(local)} ${c.tz}`,
      fail: local >= 21 * 60 || local < 8 * 60 ? { kind: "hold", reason: "quiet hours", until: `${rel >= 1440 ? "Dec 12" : "Dec 11"} ${hm(rel % 1440)} UTC (08:00 local)`, line: [8, 9] } : null,
    },
    { id: "cap", name: "Frequency cap", rule: "at most 3 lifecycle emails in 7 days", val: `${c.sent7d} sent in the last 7 days`, fail: c.sent7d >= 3 ? { kind: "hold", reason: "frequency cap", until: c.capFrees, line: [12] } : null },
  ];
  let v: Verdict | null = null;
  const checks: { id: string; name: string; rule: string; val: string; res: Res }[] = [];
  for (const r of rows) {
    checks.push({ ...r, res: v ? "skip" : r.fail ? (r.fail.kind as Res) : "pass" });
    if (!v && r.fail) v = r.fail;
  }
  return { checks, v: v ?? ({ kind: "send", reason: "all guards passed", line: [14] } as Verdict), local };
}

/** Why a customer is outside the segment, or null when they match. */
function why(c: Cust, r: Rules): string | null {
  if (c.plan !== "trial") return "paid plan";
  if (c.day < Number(r.day)) return `trial day ${c.day} < ${r.day}`;
  if (c.uses < Number(r.uses)) return `feature_used ${c.uses} < ${r.uses}`;
  return null;
}

function vars(c: Cust): Record<string, string> {
  return {
    first_name: first(c),
    workspace: c.company,
    workspace_slug: c.company.toLowerCase().replace(/[^a-z]+/g, "-"),
    teammate_name: c.mate ?? "",
    uses_7d: String(c.uses),
    trial_end_date: `December ${11 + 14 - c.day}`,
    email: c.email,
  };
}

function fill(text: string, v: Record<string, string>, on: boolean): ReactNode[] {
  return text.split(/(\{\{[^}]+\}\})/).map((part, k) => {
    const m = part.match(TOKEN_RE);
    if (!m) return part;
    if (!on) return <code key={k} className={s.tok}>{part}</code>;
    return <mark key={k} className={s.val} title={m[1]}>{v[m[1]] || m[2] || ""}</mark>;
  });
}
const plain = (text: string, v: Record<string, string>) => text.replace(new RegExp(TOKEN_RE, "g"), (_, k: string, fb?: string) => v[k] || fb || "");
const funnel = (id: MsgId) => {
  const f = PERF[id];
  const sent = f.reached - f.suppressed;
  return { ...f, sent, delivered: sent - f.bounced };
};

const RES_LABEL: Record<Res, string> = { pass: "pass", hold: "hold", sup: "suppress", skip: "not run", pending: "pending" };
const RES_TONE: Record<Res, Tone> = { pass: "ok", hold: "warn", sup: "err", skip: "idle", pending: "idle" };
const STATE_TONE: Partial<Record<NState, Tone>> = { now: "run", done: "ok", held: "warn", err: "err" };
const V_TONE: Record<Verdict["kind"], Tone> = { send: "ok", hold: "warn", sup: "err" };

/* ---- Component --------------------------------------------------------------- */

export default function LifecycleStudio() {
  const sim = useSimulation(STEPS);
  const [focus, setFocus] = useState<Focus>("mara");
  const [rules, setRules] = useState<Rules>({ day: "1", uses: "1" });
  const [picked, setPicked] = useState<{ pane: Pane; auto: Pane } | null>(null);
  const [msgPick, setMsgPick] = useState<MsgId | null>(null);
  const [view, setView] = useState<"html" | "text">("html");
  const [evPick, setEvPick] = useState<number | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const i = sim.index;
  const p = sim.progress;
  const step = STEPS[i];
  // A pane the visitor picks stays until the story moves to a different pane.
  const pane = picked && picked.auto === step.pane ? picked.pane : step.pane;
  const c = cust(focus);
  const fn = first(c);
  const story = STORY[focus];
  const g = useMemo(() => gate(cust(focus)), [focus]);
  const v = g.v;
  const noMatch = why(c, rules);
  const eligible = !noMatch;
  const lane: MsgId = c.mate ? "tips" : "nudge";
  const msg = msgPick ?? lane;
  const goal = eligible && v.kind !== "sup" && !!story.goal;
  const past = (x: number) => i > Math.floor(x) || (i === Math.floor(x) && p >= x - Math.floor(x));

  /* Stream: history streams in during step 0; the journey's own events fill reserved rows later. */
  const baseShown = i > 0 ? BASE.length : portion(BASE.length, p);
  const rows: (Ev | null)[] = [...BASE, ...story.out, ...Array(3 - story.out.length).fill(null)];
  const rowShown = rows.map((r, k) => !!r && (k < BASE.length ? k < baseShown : eligible && r.at !== undefined && past(r.at)));
  const shownCount = rowShown.filter(Boolean).length;
  const evSel = evPick != null && rowShown[evPick] ? evPick : story.ev;
  const ev = rows[evSel]!;

  useEffect(() => {
    const el = listRef.current;
    if (!el || !sim.playing) return;
    const shown = el.querySelectorAll<HTMLElement>("li:not([data-hidden])");
    const lastRow = shown[shown.length - 1];
    if (lastRow) el.scrollTop = Math.max(0, lastRow.offsetTop + lastRow.offsetHeight - el.clientHeight);
  }, [shownCount, sim.playing]);

  /* Segment: every customer evaluated against the rule, then through the gate. */
  const seg = useMemo(() => CUSTOMERS.map((x) => ({ c: x, no: why(x, rules), v: gate(x).v })), [rules]);
  const evalShown = i > 1 ? seg.length : i === 1 ? portion(seg.length, p * 1.15) : 0;
  const counted = seg.slice(0, evalShown).filter((r) => !r.no);
  const tally = { match: counted.length, send: counted.filter((r) => r.v.kind === "send").length, hold: counted.filter((r) => r.v.kind === "hold").length, sup: counted.filter((r) => r.v.kind === "sup").length };
  const evaluated = i >= 1;

  /* Gate reveal during step 4. */
  const decIdx = v.kind === "send" ? 4 : g.checks.findIndex((x) => x.res !== "pass");
  const checksShown = !eligible ? 0 : i > 4 ? 5 : i === 4 ? Math.min(5, portion(5, p * 1.25)) : 0;
  const decided = eligible && checksShown > decIdx;
  const mark = !eligible || i < 4 ? [] : decided ? v.line : [[3], [4], [5], [7, 8], [11]][Math.min(4, checksShown)];

  /* Journey: the path this customer takes and where the token is now. */
  const path: NodeId[] = !eligible ? [] : v.kind === "sup" ? ["entry", "branch", lane, "sup"] : ["entry", "branch", lane, "wait", ...(goal ? (["conv"] as NodeId[]) : [])];
  const token: NodeId | null = !eligible || i < 2 ? null : i === 2 ? "entry" : i === 3 ? "branch" : v.kind === "sup" ? (i === 4 ? lane : "sup") : i <= 6 ? lane : i === 7 || !goal ? "wait" : "conv";
  const ti = token ? path.indexOf(token) : -1;
  const st = (id: NodeId): NState => {
    if (!eligible) return id === "entry" && i >= 1 ? "skip" : "idle";
    if (id === "tips" || id === "nudge") {
      if (id !== lane) return i >= 3 ? "skip" : "idle";
      if (i < 4) return "idle";
      if (v.kind === "sup") return decided ? "err" : "now";
      if (v.kind === "hold" && decided && i <= 5) return "held";
      return token === id ? "now" : "done";
    }
    if (id === "ending" || id === "end") return goal && i >= 8 ? "skip" : "idle";
    const k = path.indexOf(id);
    if (k < 0 || ti < 0 || k > ti) return "idle";
    if (k < ti) return "done";
    return id === "conv" ? "done" : id === "sup" ? "err" : "now";
  };
  const edge = (a: NodeId, b: NodeId) => {
    const ka = path.indexOf(a);
    const kb = path.indexOf(b);
    return ka >= 0 && kb === ka + 1 && kb <= ti ? "on" : "off";
  };
  const line = (id: NodeId): string => {
    const x = st(id);
    if (id === "entry") return !eligible && i >= 1 ? `no match · ${noMatch}` : i >= 2 && eligible ? "entered 14:10:00 UTC" : "segment trial_activated";
    if (id === "branch") return eligible && i >= 3 ? (c.mate ? `yes · ${c.mate}` : "no · not yet") : "invited_teammate set?";
    if (id === "tips" || id === "nudge") {
      if (x === "skip") return "other lane";
      if (x === "idle") return "gate, then send";
      if (x === "err") return `suppressed · ${v.reason}`;
      if (x === "held") return `held · ${v.reason}`;
      if (i === 4) return "checking guards…";
      if (i === 5) return "rendering…";
      return `sent ${story.sent}`;
    }
    if (id === "wait") return x === "now" ? `until ${story.wait}` : x === "done" ? "left on the goal" : "3 days before trial end";
    if (id === "ending") return x === "skip" ? "skipped · goal reached" : "after the wait";
    if (id === "end") return x === "skip" ? "not reached" : "trial ends unpaid";
    if (id === "conv") return x === "done" ? `exited ${story.goal}` : "subscription_started";
    return x === "err" ? `exited · ${v.reason}` : "from any gate";
  };

  const verdictText = v.kind === "send" ? `All five guards passed at ${hm(g.local)} ${c.tz} · send now` : v.kind === "hold" ? `Held: ${v.reason} · released ${v.until}` : `Suppressed: ${v.reason} · ${fn} leaves the journey`;
  const m = MSG[msg];
  const vv = vars(c);
  const parts = [m.subject, m.pre, ...m.body, m.cta, FOOTER];
  const lm = MSG[lane];
  const tokenCount = [lm.subject, lm.pre, ...lm.body, lm.cta, FOOTER].reduce((a, t) => a + (t.match(new RegExp(TOKEN_RE, "g"))?.length ?? 0), 0);
  const resolvedN = i > 5 ? parts.length : i === 5 ? portion(parts.length, p * 1.2) : 0;

  const caption = (() => {
    const dec = BASE[story.ev];
    if (i === 0) return `${baseShown} events received · ${fn}: ${dec.name} at ${when(dec.ts)} UTC`;
    if (!eligible) return `${fn} does not match the entry rule (${noMatch}), so no journey starts. Change the segment rule to let ${fn} in.`;
    return [
      "",
      `Segment refreshed at 14:10 UTC · ${tally.match} of ${seg.length} match, ${fn} included`,
      `${fn} entered “Trial to paid” at 14:10:00 UTC`,
      c.mate ? `${c.mate} already joined → Team tips lane` : "No teammate invited yet → Invite nudge lane",
      decided ? verdictText : "Evaluating consent, suppression, bounces, quiet hours and the frequency cap…",
      v.kind === "sup" ? `Nothing rendered: ${fn} was suppressed at the gate` : `Rendered for ${fn}: ${tokenCount} tokens resolved, plain-text part attached`,
      story.sendCap,
      v.kind === "sup" ? `${fn} left the journey; no further messages` : `Waiting for trial_ending · ${story.wait}`,
      story.goalCap,
      "Example data, last 30 days · clicks and conversions are the primary metrics",
    ][i];
  })();
  const capTone: Tone = !eligible && i >= 1 ? "warn" : i === 4 && decided ? V_TONE[v.kind] : i === 8 && goal ? "ok" : "run";

  const status = sim.playing ? `Step ${i + 1} of ${STEPS.length} · ${step.label}` : i === LAST && sim.done ? (eligible ? story.end[0] : "Not in the segment") : `Paused · step ${i + 1} of ${STEPS.length}`;
  const tone: Tone = sim.playing ? "run" : i === LAST && sim.done ? (eligible ? story.end[1] : "warn") : "idle";

  const restart = () => (sim.reduced ? sim.go(LAST) : sim.replay());
  const choose = (f: Focus) => {
    setFocus(f);
    setMsgPick(null);
    setEvPick(null);
    setPicked(null);
    restart();
  };
  const openMsg = (id: MsgId) => {
    setMsgPick(id);
    setPicked({ pane: "message", auto: step.pane });
  };

  const node = (id: NodeId) => {
    const n = NODES[id];
    const x = st(id);
    const inner = (
      <>
        <span className={s.nTag}>{n.tag}</span>
        <b className={s.nTitle}>{n.title}</b>
        <span className={s.nLine}>{line(id)}</span>
        {token === id && (
          <span key={`${focus}-${id}`} className={s.token} aria-hidden="true">
            {ini(c)}
          </span>
        )}
      </>
    );
    const ins = id === "branch" ? edge("entry", "branch") : id === "tips" || id === "nudge" ? edge("branch", id) : id === "ending" ? edge("wait", "ending") : id === "end" ? edge("ending", "end") : undefined;
    const outs = id === "entry" ? edge("entry", "branch") : id === "tips" || id === "nudge" ? edge(id, "wait") : id === "wait" ? edge("wait", "ending") : id === "ending" ? edge("ending", "end") : undefined;
    const props = { className: s.node, "data-node": id, "data-kind": n.kind, "data-state": x, "data-tone": STATE_TONE[x], "data-in": ins, "data-out": outs };
    const label = `${n.tag}: ${n.title}, ${line(id)}${token === id ? `, ${fn} is here` : ""}`;
    return n.kind === "email" ? (
      <button key={id} type="button" {...props} aria-label={`${label}. Open the message`} aria-pressed={pane === "message" && msg === id} onClick={() => openMsg(id as MsgId)}>
        {inner}
      </button>
    ) : (
      <div key={id} {...props} role="img" aria-label={label}>
        {inner}
      </div>
    );
  };

  const outEv = (name: string) => story.out.find((e) => e.name === name);
  const timeline: [string, string, boolean][] = [
    ["Gate", decided ? RES_LABEL[v.kind === "send" ? "pass" : v.kind] : "—", decided],
    ["Sent", v.kind === "sup" ? "not sent" : story.sent ?? "—", eligible && v.kind !== "sup" && i >= 6],
    ...(["delivered", "clicked"] as const).map((k): [string, string, boolean] => {
      const e = outEv(`email.${k}`);
      return [k === "delivered" ? "Delivered" : "Clicked", e ? short(e.ts) : "—", !!e && eligible && past(e.at!)];
    }),
    ["Converted", story.goal ?? "—", goal && i >= 8],
  ];
  const sendNote = !eligible
    ? `${fn} is not in the segment, so nothing is sent.`
    : msg !== lane && msg !== "ending"
      ? `Not on ${fn}'s path: the branch chose ${MSG[lane].name}.`
      : msg === "ending"
        ? v.kind === "sup"
          ? `Never reached: ${fn} exited at the gate.`
          : goal && i >= 8
            ? "Skipped: the goal was reached before trial_ending."
            : `Scheduled after the wait · ${story.wait}`
        : null;

  const tot = (["tips", "nudge", "ending"] as MsgId[]).map(funnel).reduce((a, f) => ({ delivered: a.delivered + f.delivered, clicked: a.clicked + f.clicked, converted: a.converted + f.converted }), { delivered: 0, clicked: 0, converted: 0 });
  const grow = i === LAST && sim.playing ? Math.min(1, p * 1.6) : 1;

  return (
    <DemoFrame
      label="Lifecycle marketing demonstration: events, a live segment, a guard gate, a branching journey, a rendered message and per-message analytics"
      title="lifecycle-studio"
      path={["journeys", "trial-to-paid"]}
      status={status}
      tone={tone}
      sim={sim}
      toolbar={
        <>
          <span className={s.tbLabel}>Follow</span>
          <Segmented label="Customer to follow" options={FOCI} value={focus} onChange={choose} />
          <button type="button" className={`${d.btn} ${s.send}`} data-primary="" onClick={restart} aria-label={`Send the example events and follow ${c.name}`}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M2 8h10M8 4l4 4-4 4" />
            </svg>
            Send events
          </button>
        </>
      }
    >
      <div className={s.grid}>
        <aside className={s.stream} aria-label="Event stream">
          <div className={s.sHead}>
            <span>Event stream</span>
            <Status tone={i === 0 && sim.playing ? "run" : "ok"}>{`${shownCount} events`}</Status>
          </div>
          <div className={s.list} ref={listRef} tabIndex={0} role="region" aria-label="Incoming events (scrollable)">
            <ol>
              {rows.map((r, k) => {
                const vis = rowShown[k];
                const who = r ? cust(r.who) : null;
                return (
                  <li key={k} data-hidden={vis ? undefined : ""} aria-hidden={vis ? undefined : true}>
                    {r && who ? (
                      <button type="button" tabIndex={vis ? 0 : -1} aria-pressed={evSel === k} data-focus={r.who === focus ? "" : undefined} data-new={k >= BASE.length ? "" : undefined} onClick={() => setEvPick(k)}>
                        <span className={s.av}>{ini(who)}</span>
                        <code>{r.name}</code>
                        <small>
                          {first(who)} · {when(r.ts)}
                        </small>
                      </button>
                    ) : (
                      <span className={s.slot} />
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
          <div className={s.payload}>
            <div className={s.pHead}>
              <code>POST /v1/events</code>
              <Status tone="ok">202 · queued</Status>
            </div>
            <pre key={evSel} tabIndex={0} role="region" aria-label="Event payload (scrollable)">
              {JSON.stringify({ id: `evt_${String(4100 + evSel)}`, type: ev.name, customer_id: `cus_${ev.who}`, timestamp: ev.ts, properties: ev.props }, null, 2)}
            </pre>
          </div>
        </aside>

        <section className={s.journey} aria-label={`Journey Trial to paid, following ${c.name}`}>
          <header className={s.jHead}>
            <span className={s.av} data-big="">
              {ini(c)}
            </span>
            <div className={s.who}>
              <b>{c.name}</b>
              <span>
                {hm(g.local)} {c.tz} · trial day {c.day} of 14
              </span>
            </div>
            <ol className={s.strip} aria-label="Steps">
              {STEPS.map((x, k) => (
                <li key={x.id}>
                  <button type="button" onClick={() => sim.go(k)} aria-label={`Step ${k + 1}: ${x.label}`} aria-current={k === i ? "step" : undefined} data-state={k < i ? "done" : k === i ? "now" : "next"}>
                    {k + 1}
                  </button>
                </li>
              ))}
            </ol>
          </header>
          <p className={s.caption} data-tone={capTone}>
            <i aria-hidden="true" />
            <span>{caption}</span>
          </p>
          <div className={s.lanes}>
            {(Object.keys(NODES) as NodeId[]).map(node)}
            <div className={s.goalRail} data-on={goal && i >= 8 ? "" : undefined}>
              <span>Goal · subscription_started exits from any step</span>
            </div>
          </div>
        </section>

        <div className={s.bench}>
          <Tabs<Pane>
            label="Lifecycle views"
            tabs={[
              { id: "segment", label: "Segment", badge: evaluated ? tally.match : "–" },
              { id: "guards", label: "Guards" },
              { id: "message", label: "Message" },
              { id: "analytics", label: "Analytics" },
            ]}
            value={pane}
            onChange={(t) => setPicked({ pane: t, auto: step.pane })}
          />
          <div className={s.panel} role="tabpanel" aria-label={pane}>
            {pane === "segment" && (
              <div className={s.cols} data-pane="segment">
                <div className={s.colA}>
                  <div className={s.ruleHead}>
                    <code>trial_activated</code>
                    <span>entry rule · Trial to paid</span>
                  </div>
                  <ol className={s.rule}>
                    <li>
                      <code>plan</code>
                      <span>=</span>
                      <b>trial</b>
                    </li>
                    <li>
                      <em>and</em>
                      <code>trial_day</code>
                      <span>≥</span>
                      <Segmented label="Minimum trial day" options={["1", "4", "8"].map((x) => ({ id: x, label: x }))} value={rules.day} onChange={(x) => setRules({ ...rules, day: x })} />
                    </li>
                    <li>
                      <em>and</em>
                      <code>feature_used · 7d</code>
                      <span>≥</span>
                      <Segmented label="Minimum feature uses in 7 days" options={["1", "3", "5"].map((x) => ({ id: x, label: x }))} value={rules.uses} onChange={(x) => setRules({ ...rules, uses: x })} />
                    </li>
                  </ol>
                  <div className={s.tally}>
                    {([[undefined, tally.match, `of ${seg.length} match`], ["ok", tally.send, "enter now"], ["warn", tally.hold, "wait"], ["err", tally.sup, "suppressed"]] as const).map(([tn, val, lab]) => (
                      <div key={lab} data-tone={tn}>
                        <b>{evaluated ? val : "–"}</b>
                        <span>{lab}</span>
                      </div>
                    ))}
                  </div>
                  <div className={s.split} aria-hidden="true">
                    <i data-tone="ok" style={{ flexGrow: tally.send }} />
                    <i data-tone="warn" style={{ flexGrow: tally.hold }} />
                    <i data-tone="err" style={{ flexGrow: tally.sup }} />
                    <i style={{ flexGrow: seg.length - tally.match }} />
                  </div>
                  <p className={s.note}>Re-evaluated on every event. Members pass the same gate as a send: who enters now, who waits for a release time and who is suppressed.</p>
                </div>
                <div className={s.colB} tabIndex={0} role="region" aria-label="Segment members (scrollable)">
                  <table className={s.table}>
                    <caption>{seg.length} customers · evaluated at 14:10 UTC</caption>
                    <thead>
                      <tr>
                        <th>Customer</th>
                        <th>Day</th>
                        <th>Uses</th>
                        <th>Outcome</th>
                      </tr>
                    </thead>
                    <tbody>
                      {seg.map((r, k) => (
                        <tr key={r.c.id} data-focus={r.c.id === focus ? "" : undefined}>
                          <td>
                            <span className={s.av}>{ini(r.c)}</span>
                            {r.c.name}
                          </td>
                          <td>{r.c.plan === "paid" ? "paid" : r.c.day}</td>
                          <td>{r.c.uses}</td>
                          <td>
                            {k >= evalShown ? (
                              <span className={s.pill} data-k="pending">pending</span>
                            ) : r.no ? (
                              <span className={s.pill} data-k="out">no match · {r.no}</span>
                            ) : (
                              <span className={s.pill} data-tone={V_TONE[r.v.kind]}>
                                {r.v.kind === "send" ? "enters now" : `${r.v.kind === "hold" ? "waits" : "suppressed"} · ${r.v.reason}`}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {pane === "guards" && (
              <div className={s.cols} data-pane="guards">
                <div className={s.colA}>
                  <div className={s.ruleHead}>
                    <code>gate</code>
                    <span>
                      {MSG[lane].name} → {c.name}
                    </span>
                  </div>
                  <ol className={s.checks}>
                    {g.checks.map((x, k) => {
                      const shown = checksShown > k || (decided && k > decIdx);
                      const res: Res = shown ? x.res : "pending";
                      return (
                        <li key={x.id} data-tone={RES_TONE[res]} data-res={res}>
                          <span className={s.cN}>{k + 1}</span>
                          <span className={s.cName}>
                            <b>{x.name}</b>
                            <small>{x.rule}</small>
                          </span>
                          <span className={s.cVal}>{shown && res !== "skip" ? x.val : "—"}</span>
                          <span className={s.cRes}>{RES_LABEL[res]}</span>
                        </li>
                      );
                    })}
                  </ol>
                  <p className={s.verdict} data-tone={!eligible ? "warn" : decided ? V_TONE[v.kind] : "idle"}>
                    {!eligible ? `Not evaluated: ${fn} is outside the segment (${noMatch}).` : decided ? verdictText : i < 4 ? "Runs when the journey reaches a send." : "Evaluating in order; the first failing guard decides."}
                  </p>
                </div>
                <div className={s.colB} data-code="">
                  <CodeView code={GUARDS_TS} lang="ts" mark={mark} label="guards.ts" wrap />
                </div>
              </div>
            )}

            {pane === "message" && (
              <div className={s.msgPane}>
                <div className={s.msgBar}>
                  <Tabs<MsgId> size="sm" label="Messages in this journey" tabs={(["tips", "nudge", "ending"] as MsgId[]).map((id) => ({ id, label: MSG[id].name }))} value={msg} onChange={setMsgPick} />
                  <Segmented label="Message format" options={[{ id: "html", label: "Email" }, { id: "text", label: "Plain text" }]} value={view} onChange={(x) => setView(x as "html" | "text")} />
                </div>
                <div className={s.cols} data-pane="message">
                  <div className={s.colA} data-preview="" tabIndex={0} role="region" aria-label={`${m.name} preview for ${c.name} (scrollable)`}>
                    {view === "html" ? (
                      <article className={s.mail}>
                        <dl className={s.mHead}>
                          {([["From", "Quillstack <hello@quillstack.example.com>"], ["To", `${c.name} <${c.email}>`], ["Subject", <Part key="s" text={m.subject} on={resolvedN > 0} v={vv} />]] as [string, ReactNode][]).map(([k, val]) => (
                            <div key={k}>
                              <dt>{k}</dt>
                              <dd>{val}</dd>
                            </div>
                          ))}
                        </dl>
                        <p className={s.preh}>
                          <Part text={m.pre} on={resolvedN > 1} v={vv} />
                        </p>
                        {m.body.map((t, k) => (
                          <p key={k}>
                            <Part text={t} on={resolvedN > k + 2} v={vv} />
                          </p>
                        ))}
                        <span className={s.cta}>
                          <Part text={m.cta} on={resolvedN > m.body.length + 2} v={vv} />
                        </span>
                        <p className={s.mFoot}>
                          <Part text={FOOTER} on={resolvedN > m.body.length + 3} v={vv} />
                        </p>
                      </article>
                    ) : (
                      <pre className={s.plain}>
                        {[`Subject: ${m.subject}`, "", ...m.body, "", `${m.cta}: ${m.url}`, "", "--", FOOTER, "Unsubscribe: https://quillstack.example.com/u/{{unsub_token}}"]
                          .map((t) => (resolvedN > 0 ? plain(t, { ...vv, unsub_token: "q7Hc2r" }) : t))
                          .join("\n")}
                      </pre>
                    )}
                  </div>
                  <div className={s.colB} tabIndex={0} role="region" aria-label={`${m.name} trigger, delivery and performance (scrollable)`}>
                    <dl className={s.meta}>
                      <div>
                        <dt>Trigger</dt>
                        <dd>{m.trigger}</dd>
                      </div>
                      <div>
                        <dt>Condition</dt>
                        <dd>{m.cond}</dd>
                      </div>
                      <div>
                        <dt>This send · {fn}</dt>
                        <dd>
                          {sendNote ? (
                            <span className={s.sendNote}>{sendNote}</span>
                          ) : (
                            <ol className={s.timeline}>
                              {timeline.map(([k, t, on]) => (
                                <li key={k} data-on={on ? "" : undefined} data-tone={on ? (k === "Gate" ? V_TONE[v.kind] : "ok") : undefined}>
                                  <span>{k}</span>
                                  <b>{on ? t : "—"}</b>
                                </li>
                              ))}
                            </ol>
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt>Sending domain · quillstack.example.com</dt>
                        <dd>
                          <ul className={s.auth}>
                            {AUTH.map(([k, t]) => (
                              <li key={k}>
                                <Status tone="ok">{`${k} pass`}</Status>
                                <code>{t}</code>
                              </li>
                            ))}
                          </ul>
                        </dd>
                      </div>
                      <div>
                        <dt>Example data · 30 days</dt>
                        <dd className={s.perf}>
                          {num(funnel(msg).delivered)} delivered · {num(funnel(msg).clicked)} clicked · {num(funnel(msg).converted)} converted
                          <button type="button" className={d.btn} onClick={() => setPicked({ pane: "analytics", auto: step.pane })}>
                            Open analytics
                          </button>
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </div>
            )}

            {pane === "analytics" && (
              <div className={s.ana} tabIndex={0} role="region" aria-label="Per-message analytics (scrollable)">
                <div className={s.cards}>
                  {(["tips", "nudge", "ending"] as MsgId[]).map((id) => {
                    const f = funnel(id);
                    const bars: [string, number, string | null][] = [
                      ["Delivered", f.delivered, null],
                      ["Clicked", f.clicked, rate(f.clicked, f.delivered)],
                      ["Converted", f.converted, rate(f.converted, f.delivered)],
                    ];
                    return (
                      <section key={id} className={s.card} data-focus={eligible && id === lane ? "" : undefined} aria-label={`${MSG[id].name} funnel`}>
                        <header>
                          <b>{MSG[id].name}</b>
                          {eligible && id === lane && <small>{fn}&apos;s message</small>}
                        </header>
                        <ol className={s.funnel}>
                          {bars.map(([k, val, r]) => (
                            <li key={k}>
                              <span>{k}</span>
                              <b>{num(val)}</b>
                              <em>{r ?? "base"}</em>
                              <i style={{ "--w": (val / f.delivered) * grow } as CSSProperties} aria-hidden="true" />
                            </li>
                          ))}
                        </ol>
                        <p className={s.math}>
                          {num(f.reached)} reached − {num(f.suppressed)} suppressed = {num(f.sent)} sent ({num(f.held)} held first)
                          <br />
                          {num(f.sent)} sent − {num(f.bounced)} bounced = {num(f.delivered)} delivered
                        </p>
                        <p className={s.opens}>
                          <span>Opens, as reported</span>
                          <b>{num(f.opens)}</b>
                          <small>not used</small>
                        </p>
                      </section>
                    );
                  })}
                </div>
                <p className={s.totals}>
                  All three · {num(tot.delivered)} delivered · {num(tot.clicked)} clicked ({rate(tot.clicked, tot.delivered)}) · {num(tot.converted)} converted ({rate(tot.converted, tot.delivered)})
                </p>
                <p className={s.note}>
                  Opens are shown but not used for decisions: mail privacy features fetch images on the reader&apos;s behalf, which records opens that never happened. The primary metrics are clicks and conversions, a conversion being subscription_started within 7 days of a click.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
      <p className={d.sr}>Choose a customer to follow, change the segment rule, select any event to read its payload, and select an email in the journey to open its preview, trigger and example performance.</p>
    </DemoFrame>
  );
}

/** Template text and its rendered version share one grid cell, so resolving tokens never changes the size. */
function Part({ text, on, v }: { text: string; on: boolean; v: Record<string, string> }) {
  return (
    <span className={s.stack}>
      <span data-show={on ? undefined : ""} aria-hidden={on ? true : undefined}>
        {fill(text, v, false)}
      </span>
      <span data-show={on ? "" : undefined} aria-hidden={on ? undefined : true}>
        {fill(text, v, true)}
      </span>
    </span>
  );
}

/* ---- Example data ------------------------------------------------------------- */

const NODES: Record<NodeId, { tag: string; title: string; kind: "trigger" | "cond" | "email" | "wait" | "exit" }> = {
  entry: { tag: "Entry", title: "Segment match", kind: "trigger" },
  branch: { tag: "Branch", title: "Invited a teammate?", kind: "cond" },
  tips: { tag: "Email · yes", title: "Team tips", kind: "email" },
  nudge: { tag: "Email · no", title: "Invite nudge", kind: "email" },
  wait: { tag: "Wait", title: "Until trial_ending", kind: "wait" },
  ending: { tag: "Email", title: "Trial ending", kind: "email" },
  end: { tag: "Exit", title: "Journey complete", kind: "exit" },
  conv: { tag: "Exit · goal", title: "Converted", kind: "exit" },
  sup: { tag: "Exit · gate", title: "Suppressed", kind: "exit" },
};

const CUSTOMERS: Cust[] = [
  { id: "mara", name: "Mara Lindqvist", email: "mara@fernhill.example.com", company: "Fernhill Studio", tz: "Europe/Stockholm", off: 1, plan: "trial", day: 4, uses: 6, mate: "Jon Berg", consent: "signup form · Dec 7", sent7d: 1 },
  { id: "aiko", name: "Aiko Tanaka", email: "aiko@pinecrest.example.com", company: "Pinecrest Labs", tz: "Asia/Tokyo", off: 9, plan: "trial", day: 5, uses: 3, mate: null, consent: "signup form · Dec 6", sent7d: 1 },
  { id: "tomas", name: "Tomas Okafor", email: "tomas@harborline.example.com", company: "Harborline Freight", tz: "America/New_York", off: -5, plan: "trial", day: 9, uses: 8, mate: "Ruth Adeyemi", consent: "signup form · Dec 2", sent7d: 3, capFrees: "Dec 12 16:20 UTC" },
  { id: "priya", name: "Priya Raman", email: "priya@northgate.example.com", company: "Northgate Facilities", tz: "America/Los_Angeles", off: -8, plan: "trial", day: 6, uses: 2, mate: null, consent: "signup form · Dec 5", bounce: "hard bounce · Dec 9 · 550 5.1.1", sent7d: 2 },
  { id: "sana", name: "Sana Haddad", email: "sana@cobaltbay.example.com", company: "Cobalt Bay Clinics", tz: "Asia/Dubai", off: 4, plan: "trial", day: 2, uses: 1, mate: null, consent: "signup form · Dec 9", sent7d: 1 },
  { id: "jonas", name: "Jonas Weber", email: "jonas@kestrelworks.example.com", company: "Kestrel Works", tz: "Europe/Berlin", off: 1, plan: "trial", day: 11, uses: 4, mate: "Lena Vogt", consent: "signup form · Nov 30", unsub: "one-click · Dec 10", sent7d: 2 },
  { id: "elena", name: "Elena Petrova", email: "elena@birchway.example.com", company: "Birchway Books", tz: "Europe/Sofia", off: 2, plan: "trial", day: 1, uses: 0, mate: null, consent: "signup form · Dec 10", sent7d: 1 },
  { id: "kwame", name: "Kwame Mensah", email: "kwame@ridgeline.example.com", company: "Ridgeline Supply", tz: "Africa/Accra", off: 0, plan: "trial", day: 7, uses: 5, mate: null, consent: null, sent7d: 0 },
  { id: "lucia", name: "Lucía Moreno", email: "lucia@altamar.example.com", company: "Altamar Travel", tz: "America/Mexico_City", off: -6, plan: "trial", day: 12, uses: 2, mate: "Diego Ruiz", consent: "signup form · Nov 29", sent7d: 2 },
  { id: "noah", name: "Noah Brennan", email: "noah@greyfield.example.com", company: "Greyfield Studio", tz: "Australia/Sydney", off: 11, plan: "trial", day: 3, uses: 3, mate: "Ava Cole", consent: "signup form · Dec 8", sent7d: 1 },
  { id: "leo", name: "Leo Martins", email: "leo@lindenrow.example.com", company: "Linden Row", tz: "Europe/Lisbon", off: 0, plan: "paid", day: 0, uses: 11, mate: "Rita Sousa", consent: "signup form · Oct 14", sent7d: 1 },
  { id: "ines", name: "Inês Duarte", email: "ines@valemar.example.com", company: "Valemar Foods", tz: "Europe/Lisbon", off: 0, plan: "paid", day: 0, uses: 7, mate: null, consent: "signup form · Sep 2", sent7d: 0 },
];

const BASE: Ev[] = [
  { ts: "2026-12-02T15:20:09Z", who: "tomas", name: "trial_started", props: { plan: "team", trial_days: 14 } },
  { ts: "2026-12-05T17:45:30Z", who: "priya", name: "trial_started", props: { plan: "team", trial_days: 14 } },
  { ts: "2026-12-06T05:30:12Z", who: "aiko", name: "trial_started", props: { plan: "team", trial_days: 14 } },
  { ts: "2026-12-07T13:58:44Z", who: "mara", name: "signed_up", props: { source: "pricing_page" } },
  { ts: "2026-12-07T14:01:02Z", who: "mara", name: "trial_started", props: { plan: "team", trial_days: 14 } },
  { ts: "2026-12-09T11:02:17Z", who: "priya", name: "email.bounced", props: { type: "hard", smtp: "550 5.1.1 mailbox unavailable", message: "welcome" } },
  { ts: "2026-12-09T16:40:55Z", who: "tomas", name: "invited_teammate", props: { invitee: "ruth@harborline.example.com", role: "editor" } },
  { ts: "2026-12-10T07:30:00Z", who: "lucia", name: "trial_ending", props: { days_left: 3, trial_ends: "2026-12-13T07:30:00Z" } },
  { ts: "2026-12-10T08:20:31Z", who: "elena", name: "signed_up", props: { source: "blog" } },
  { ts: "2026-12-10T12:05:09Z", who: "jonas", name: "unsubscribed", props: { list: "lifecycle", via: "list_unsubscribe_one_click" } },
  { ts: "2026-12-11T09:58:26Z", who: "leo", name: "payment_failed", props: { amount: 4800, currency: "usd", attempt: 1, decline_code: "insufficient_funds" } },
  { ts: "2026-12-11T12:20:48Z", who: "sana", name: "feature_used", props: { feature: "doc_editor", uses_7d: 1 } },
  { ts: "2026-12-11T14:04:12Z", who: "mara", name: "invited_teammate", props: { invitee: "jon@fernhill.example.com", role: "editor" } },
  { ts: "2026-12-11T14:05:40Z", who: "aiko", name: "feature_used", props: { feature: "comments", uses_7d: 3 } },
  { ts: "2026-12-11T14:06:03Z", who: "tomas", name: "feature_used", props: { feature: "review_request", uses_7d: 8 } },
  { ts: "2026-12-11T14:07:51Z", who: "priya", name: "feature_used", props: { feature: "templates", uses_7d: 2 } },
];

const STORY: Record<Focus, { ev: number; out: Ev[]; sent?: string; wait?: string; goal?: string; sendCap: string; goalCap: string; end: [string, Tone] }> = {
  mara: {
    ev: 12, sent: "14:10:02 UTC", wait: "Dec 18 14:01 UTC", goal: "15:02 UTC",
    out: [
      { ts: "2026-12-11T14:10:04Z", who: "mara", name: "email.delivered", props: { message: "team_tips", mx: "mx.fernhill.example.com" }, at: 6.2 },
      { ts: "2026-12-11T14:38:15Z", who: "mara", name: "email.clicked", props: { message: "team_tips", link: "cta" }, at: 6.7 },
      { ts: "2026-12-11T15:02:40Z", who: "mara", name: "subscription_started", props: { plan: "team", seats: 3, billing: "monthly" }, at: 8.3 },
    ],
    sendCap: "Sent 14:10:02 UTC → delivered 14:10:04 → clicked 14:38",
    goalCap: "subscription_started at 15:02 UTC → Mara exits on the goal; Trial ending is never sent",
    end: ["Converted · exited on the goal", "ok"],
  },
  aiko: {
    ev: 13, sent: "23:00:02 UTC", wait: "Dec 17 05:30 UTC",
    out: [
      { ts: "2026-12-11T23:00:04Z", who: "aiko", name: "email.delivered", props: { message: "invite_nudge", mx: "mx.pinecrest.example.com" }, at: 6.2 },
      { ts: "2026-12-12T00:12:31Z", who: "aiko", name: "email.clicked", props: { message: "invite_nudge", link: "cta" }, at: 6.7 },
    ],
    sendCap: "Held to 23:00 UTC (08:00 in Tokyo), then sent → delivered 23:00:04 → clicked Dec 12 00:12",
    goalCap: "No subscription_started yet · Aiko keeps waiting for Trial ending (Dec 17 05:30 UTC)",
    end: ["Waiting · Trial ending next", "info"],
  },
  tomas: {
    ev: 14, sent: "Dec 12 16:20 UTC", wait: "Dec 13 15:20 UTC", goal: "Dec 12 17:05 UTC",
    out: [
      { ts: "2026-12-12T16:20:05Z", who: "tomas", name: "email.delivered", props: { message: "team_tips", mx: "mx.harborline.example.com" }, at: 6.2 },
      { ts: "2026-12-12T16:51:22Z", who: "tomas", name: "email.clicked", props: { message: "team_tips", link: "templates" }, at: 6.7 },
      { ts: "2026-12-12T17:05:10Z", who: "tomas", name: "subscription_started", props: { plan: "team", seats: 5, billing: "annual" }, at: 8.3 },
    ],
    sendCap: "Held until Dec 12 16:20 UTC, when the oldest of 3 sends leaves the 7-day window → delivered → clicked 16:51",
    goalCap: "subscription_started Dec 12 17:05 UTC → Tomas exits on the goal before Trial ending",
    end: ["Converted after a held send", "ok"],
  },
  priya: {
    ev: 15,
    out: [{ ts: "2026-12-11T14:10:01Z", who: "priya", name: "journey.exited", props: { journey: "trial_to_paid", reason: "suppressed", guard: "bounce" }, at: 4.85 }],
    sendCap: "Not sent · the bounce guard suppressed it and journey.exited was recorded",
    goalCap: "Already exited (suppressed) · no further messages to this address",
    end: ["Suppressed · exited the journey", "warn"],
  },
};

const GUARDS_TS = `// guards.ts · runs before every send, in this order
export async function gate(c: Contact, msg: Message, now: Date): Promise<Decision> {
  if (!c.consent.lifecycle) return suppress("no_consent");
  if (await suppressions.has(c.email)) return suppress("unsubscribed");
  if (c.bounce.hard || c.bounce.soft >= 3) return suppress("hard_bounce");

  const local = inZone(now, c.timeZone);
  if (local.hour >= 21 || local.hour < 8)
    return hold("quiet_hours", nextLocal(local, "08:00"));

  const sent = await sends.count(c.id, { category: "lifecycle", days: 7 });
  if (sent >= 3) return hold("frequency_cap", await slotFrees(c.id, 7));

  return send(msg, c); // render, sign with DKIM, hand to the mail API
}
`;

const FOOTER = "You're receiving this because you started a Quillstack trial as {{email}}. Unsubscribe in one click or change your email preferences.";

const MSG: Record<MsgId, { name: string; subject: string; pre: string; body: string[]; cta: string; url: string; trigger: string; cond: string }> = {
  tips: {
    name: "Team tips",
    subject: "{{first_name}}, three things to set up with {{teammate_name | \"your teammate\"}}",
    pre: "Shared templates, review requests and @mentions in {{workspace}}.",
    body: [
      "Hi {{first_name}},",
      "{{teammate_name | \"Your teammate\"}} has joined {{workspace}}. Three things to set up together: a shared template for recurring docs, a review request before a doc goes out, and @mentions to bring someone into a paragraph.",
      "Each takes a couple of minutes, and each can be undone.",
    ],
    cta: "Open {{workspace}}",
    url: "https://app.quillstack.example.com/{{workspace_slug}}?utm_campaign=trial_to_paid&utm_content=team_tips",
    trigger: "Branch: invited_teammate is set when the customer enters the journey",
    cond: "In segment trial_activated · goal not reached · gate decides send, hold or suppress",
  },
  nudge: {
    name: "Invite nudge",
    subject: "{{first_name}}, docs go further with a second reader",
    pre: "Invite a teammate to {{workspace}}; seats are included in the trial.",
    body: [
      "Hi {{first_name}},",
      "You have used Quillstack {{uses_7d}} times this week. Inviting a teammate lets you request a review, leave comments and share templates in {{workspace}}.",
      "Your trial includes up to five seats until {{trial_end_date}}.",
    ],
    cta: "Invite a teammate",
    url: "https://app.quillstack.example.com/{{workspace_slug}}/members/invite?utm_campaign=trial_to_paid&utm_content=invite_nudge",
    trigger: "Branch: invited_teammate is not set when the customer enters the journey",
    cond: "In segment trial_activated · goal not reached · gate decides send, hold or suppress",
  },
  ending: {
    name: "Trial ending",
    subject: "{{first_name}}, your trial ends on {{trial_end_date}}",
    pre: "Keep everything in {{workspace}} by choosing a plan.",
    body: [
      "Hi {{first_name}},",
      "Your Quillstack trial for {{workspace}} ends in 3 days, on {{trial_end_date}}. Everything you have created stays in place when you choose a plan.",
      "If you need more time to decide, reply to this email and a person will answer.",
    ],
    cta: "Choose a plan",
    url: "https://app.quillstack.example.com/{{workspace_slug}}/billing?utm_campaign=trial_to_paid&utm_content=trial_ending",
    trigger: "After the wait: the trial_ending event, emitted 3 days before the trial ends",
    cond: "Still in the journey · goal not reached · gate decides send, hold or suppress",
  },
};

const AUTH: [string, string][] = [
  ["SPF", "v=spf1 include:_spf.mail.quillstack.example.com -all"],
  ["DKIM", "d=quillstack.example.com · s=lc2026 · rsa-2048"],
  ["DMARC", "p=quarantine · aligned on DKIM and SPF"],
];

/** Example data, last 30 days. Sent = reached − suppressed; delivered = sent − bounced. */
const PERF: Record<MsgId, { reached: number; suppressed: number; held: number; bounced: number; clicked: number; converted: number; opens: number }> = {
  tips: { reached: 1322, suppressed: 82, held: 112, bounced: 28, clicked: 233, converted: 61, opens: 874 },
  nudge: { reached: 1951, suppressed: 91, held: 164, bounced: 43, clicked: 254, converted: 38, opens: 1290 },
  ending: { reached: 2530, suppressed: 120, held: 201, bounced: 48, clicked: 520, converted: 189, opens: 1705 },
};
