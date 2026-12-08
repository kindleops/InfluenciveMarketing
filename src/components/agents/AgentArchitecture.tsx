"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import s from "./agents.module.css";

/*
 * How a production agent is put together, drawn as the system it is: the
 * objective enters, the orchestration loop in the middle calls tools through
 * a permission gate, memory and evaluations sit beside it, exceptions and
 * approvals branch to a person, and everything writes to the audit trail.
 *
 * Each part is a button that opens a plain-language explanation. A scenario
 * plays one example request through the diagram and writes a run log beside
 * it. Every value is an example; the frame says so. The first scenario plays
 * once when the diagram scrolls into view and holds while it is off screen.
 * Reduced motion shows the finished state of whichever scenario is chosen.
 */

/* ---- The parts --------------------------------------------------------- */

type NodeId =
  | "objective"
  | "cost"
  | "memory"
  | "orchestration"
  | "permissions"
  | "tools"
  | "evaluations"
  | "exceptions"
  | "approvals"
  | "recovery"
  | "observability"
  | "audit";

type Part = {
  id: NodeId;
  name: string;
  tag: string;
  /** Centre on the 100 × 64 canvas. */
  x: number;
  y: number;
  /** A person is involved at this part. */
  human?: boolean;
  what: string;
  put: string[];
};

/* DOM order is the reading order, and the vertical pipeline on small screens. */
const PARTS: Part[] = [
  {
    id: "objective",
    name: "Objective",
    tag: "The job, in one sentence",
    x: 50,
    y: 7,
    what: "Every agent starts with a narrow, written job: what it is for, what “done” looks like, and what it must never do. Vague goals are where agents wander.",
    put: ["A one-paragraph job description with a clear finish line", "Out-of-scope requests named up front, so they are declined or handed over", "A set of realistic example tasks that define done"],
  },
  {
    id: "cost",
    name: "Cost controls",
    tag: "Budgets and caps",
    x: 15,
    y: 7,
    what: "Hard ceilings on what a single run can use: steps, tokens, time and money. When a run reaches a cap it stops and reports, instead of carrying on at your expense.",
    put: ["A spend cap per run and per day", "Token and time limits on every step", "Smaller models for simple steps, larger ones only where they are needed"],
  },
  {
    id: "memory",
    name: "Memory & context",
    tag: "What it can see",
    x: 15,
    y: 21,
    what: "What the agent knows while it works: the request, the customer’s history, the relevant policy passages. Too little and it guesses; too much and it gets confused or exposes data it shouldn’t.",
    put: ["Retrieval from your own documents, with the sources recorded", "Personal data redacted before it reaches the model", "Context limited to the case in hand"],
  },
  {
    id: "orchestration",
    name: "Orchestration",
    tag: "Plan → act → check",
    x: 50,
    y: 21,
    what: "The loop at the centre. It decides the next step, calls a tool, reads the result and decides again, until the job is done or a rule says stop.",
    put: ["A step limit on every run", "Explicit stop conditions: done, blocked, or needs a person", "A fixed workflow instead, wherever the steps never change"],
  },
  {
    id: "permissions",
    name: "Permissions",
    tag: "The gate before every action",
    x: 50,
    y: 35,
    what: "Every tool call passes a gate that checks it against the agent’s role. A call outside the role is refused and recorded. The agent cannot talk its way past it.",
    put: ["An allow-list of tools per role", "Write actions scoped by amount, record type or account", "Denied calls logged and routed, never quietly retried"],
  },
  {
    id: "tools",
    name: "Tools",
    tag: "What it can touch",
    x: 50,
    y: 49,
    what: "The actions an agent can take: look up an order, search a policy, send a reply. Each one is a small, well-described function with predictable results, not open access to a system.",
    put: ["Typed inputs and outputs for every tool", "Error messages the agent can act on", "Read and write tools kept separate"],
  },
  {
    id: "evaluations",
    name: "Evaluations",
    tag: "Checks before it counts",
    x: 85,
    y: 21,
    what: "Tests the agent’s work against rules agreed in advance: did it cite the policy, avoid promises it can’t keep, stay in tone. They run on every reply, and on a full test set before each release.",
    put: ["A test set of realistic cases, run before every release", "Per-reply checks for sources, tone and restricted claims", "Output that fails a check is held back, not sent"],
  },
  {
    id: "exceptions",
    name: "Exceptions",
    tag: "When the rules say stop",
    x: 15,
    y: 35,
    human: true,
    what: "The cases the agent shouldn’t decide alone: an amount over a limit, an unusual request, a refused action, a failed check. They are caught, labelled and taken out of the loop.",
    put: ["Named exception types, each with a defined route", "Thresholds for amount, confidence and risk", "No workarounds when an action is refused"],
  },
  {
    id: "approvals",
    name: "Human approvals",
    tag: "A person signs off",
    x: 15,
    y: 49,
    human: true,
    what: "Before anything that can’t be undone, such as a refund, a contract change or a message to a large list, the run pauses and a named person approves, edits or rejects it.",
    put: ["Approval steps before irreversible actions", "The full case shown to the approver in one view", "A time limit, with a fallback route if nobody answers"],
  },
  {
    id: "recovery",
    name: "Recovery",
    tag: "Retries and fallbacks",
    x: 85,
    y: 49,
    what: "Systems fail: a service times out or goes down. The agent retries a set number of times, then switches to a safer route or hands over, rather than looping or inventing an answer.",
    put: ["Bounded retries with a pause between them", "A fallback route for each critical tool", "A hand-over to a person when recovery runs out"],
  },
  {
    id: "observability",
    name: "Observability",
    tag: "Every step, traced",
    x: 85,
    y: 7,
    what: "A trace of every run: which tool was called with what inputs, what came back, how long it took and what it cost. When something goes wrong, you can see exactly where.",
    put: ["Step-by-step traces for every run", "Alerts on error spikes, loops and slow runs", "Dashboards your team can read without us"],
  },
  {
    id: "audit",
    name: "Oversight & audit trail",
    tag: "Every part writes here",
    x: 50,
    y: 59,
    what: "Every decision, tool call, refusal and approval is written to a record you own. It answers the questions that come later: who approved this, what did the agent see, and why did it act.",
    put: ["An append-only record of every action and approval", "Regular reviews of sample runs by your team", "Retention and access rules that you set"],
  },
];

const PART = Object.fromEntries(PARTS.map((p) => [p.id, p])) as Record<NodeId, Part>;

/* ---- The wiring -------------------------------------------------------- */

type EdgeId =
  | "obj"
  | "cost"
  | "obs"
  | "mem"
  | "eval"
  | "gate"
  | "tool"
  | "deny"
  | "flag"
  | "human"
  | "approved"
  | "fail"
  | "retry"
  | "log-approvals"
  | "log-tools"
  | "log-recovery";

const EDGES: { id: EdgeId; from: NodeId; to: NodeId; dashed?: boolean }[] = [
  { id: "obj", from: "objective", to: "orchestration" },
  { id: "cost", from: "cost", to: "orchestration", dashed: true },
  { id: "obs", from: "orchestration", to: "observability", dashed: true },
  { id: "mem", from: "memory", to: "orchestration" },
  { id: "eval", from: "orchestration", to: "evaluations" },
  { id: "gate", from: "orchestration", to: "permissions" },
  { id: "tool", from: "permissions", to: "tools" },
  { id: "deny", from: "permissions", to: "exceptions" },
  { id: "flag", from: "orchestration", to: "exceptions" },
  { id: "human", from: "exceptions", to: "approvals" },
  { id: "approved", from: "approvals", to: "tools" },
  { id: "fail", from: "tools", to: "recovery" },
  { id: "retry", from: "recovery", to: "orchestration" },
  { id: "log-approvals", from: "approvals", to: "audit", dashed: true },
  { id: "log-tools", from: "tools", to: "audit", dashed: true },
  { id: "log-recovery", from: "recovery", to: "audit", dashed: true },
];

/** Where an edge meets the audit bar: straight down from the source. */
function endpoints(e: (typeof EDGES)[number]) {
  const a = PART[e.from];
  const b = PART[e.to];
  return { x1: a.x, y1: a.y, x2: e.to === "audit" ? a.x : b.x, y2: b.y };
}

/* ---- The scenarios ----------------------------------------------------- */

type Tone = "ok" | "deny" | "warn" | "err" | "info";
type Step = { at: number; node: NodeId; edge?: EdgeId; kind: string; call: string; result: string; tone: Tone };
type ScenarioId = "complete" | "escalate" | "blocked" | "recover";
type Scenario = { id: ScenarioId; label: string; run: string; start: number; status: string; outcome: string; tone: Tone; steps: Step[] };

/** Seconds after midnight, written as a clock time. */
const hms = (t: number) => [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60].map((n) => String(n).padStart(2, "0")).join(":");
const T = (h: number, m: number, sec: number) => h * 3600 + m * 60 + sec;

const SCENARIOS: Scenario[] = [
  {
    id: "complete",
    label: "Completes the task",
    run: "Run 318 · ticket #4821",
    start: T(14, 2, 8),
    status: "Completed",
    outcome: "Completed · reply sent within budget",
    tone: "ok",
    steps: [
      { at: 0, node: "objective", edge: "obj", kind: "objective", call: "ticket #4821 “parcel is late”", result: "received", tone: "info" },
      { at: 0, node: "cost", edge: "cost", kind: "budget", call: "cap 12 steps · $0.40 · 90 s", result: "set", tone: "info" },
      { at: 1, node: "memory", edge: "mem", kind: "context", call: "context.load(customer, history)", result: "2 earlier tickets", tone: "ok" },
      { at: 1, node: "orchestration", kind: "plan", call: "look up order → check policy → reply", result: "3 steps", tone: "info" },
      { at: 2, node: "permissions", edge: "gate", kind: "permission", call: "orders.lookup", result: "allowed (role: support-agent)", tone: "ok" },
      { at: 3, node: "tools", edge: "tool", kind: "tool", call: "orders.lookup(#4821)", result: "ok · shipped 3 days ago", tone: "ok" },
      { at: 4, node: "tools", edge: "tool", kind: "tool", call: "policy.search(\"late delivery\")", result: "ok · 2 passages", tone: "ok" },
      { at: 6, node: "evaluations", edge: "eval", kind: "eval", call: "reply.check(sources, tone, promises)", result: "pass", tone: "ok" },
      { at: 7, node: "tools", edge: "tool", kind: "tool", call: "reply.send(#4821)", result: "ok", tone: "ok" },
      { at: 7, node: "observability", edge: "obs", kind: "trace", call: "9 steps · $0.04 · 7.2 s", result: "recorded", tone: "info" },
      { at: 7, node: "audit", edge: "log-tools", kind: "audit", call: "run 318", result: "written", tone: "ok" },
    ],
  },
  {
    id: "escalate",
    label: "Escalates to a person",
    run: "Run 319 · ticket #5107",
    start: T(14, 9, 31),
    status: "Completed after approval",
    outcome: "Paused for a person · approved, then completed",
    tone: "warn",
    steps: [
      { at: 0, node: "objective", edge: "obj", kind: "objective", call: "ticket #5107 “arrived damaged”", result: "received", tone: "info" },
      { at: 1, node: "memory", edge: "mem", kind: "context", call: "context.load(customer, history)", result: "no earlier tickets", tone: "ok" },
      { at: 2, node: "permissions", edge: "gate", kind: "permission", call: "orders.lookup", result: "allowed (role: support-agent)", tone: "ok" },
      { at: 3, node: "tools", edge: "tool", kind: "tool", call: "orders.lookup(#5107)", result: "ok · order value $180", tone: "ok" },
      { at: 5, node: "orchestration", kind: "plan", call: "refund $180", result: "over the $100 self-serve limit", tone: "warn" },
      { at: 5, node: "exceptions", edge: "flag", kind: "exception", call: "refund.over_limit", result: "raised · run paused", tone: "warn" },
      { at: 6, node: "approvals", edge: "human", kind: "approval", call: "routed to support lead", result: "waiting", tone: "warn" },
      { at: 252, node: "approvals", edge: "human", kind: "approval", call: "support lead", result: "approved · run resumed", tone: "ok" },
      { at: 253, node: "tools", edge: "approved", kind: "tool", call: "refunds.issue($180)", result: "ok", tone: "ok" },
      { at: 254, node: "observability", edge: "obs", kind: "trace", call: "8 steps · 1 approval", result: "recorded", tone: "info" },
      { at: 254, node: "audit", edge: "log-approvals", kind: "audit", call: "approver, amount, reason", result: "written", tone: "ok" },
    ],
  },
  {
    id: "blocked",
    label: "Blocked by a permission",
    run: "Run 320 · ticket #5233",
    start: T(14, 16, 4),
    status: "Handed to a person",
    outcome: "Refused at the gate · routed to an approver",
    tone: "deny",
    steps: [
      { at: 0, node: "objective", edge: "obj", kind: "objective", call: "ticket #5233 “refund my cancelled order”", result: "received", tone: "info" },
      { at: 1, node: "memory", edge: "mem", kind: "context", call: "context.load(customer, history)", result: "1 earlier ticket", tone: "ok" },
      { at: 2, node: "permissions", edge: "gate", kind: "permission", call: "orders.lookup", result: "allowed (role: support-agent)", tone: "ok" },
      { at: 3, node: "tools", edge: "tool", kind: "tool", call: "orders.lookup(#5233)", result: "ok · cancelled before dispatch", tone: "ok" },
      { at: 4, node: "orchestration", kind: "plan", call: "issue refund", result: "next step", tone: "info" },
      { at: 4, node: "permissions", edge: "gate", kind: "permission", call: "refunds.issue", result: "denied (role: support-agent) → routed to approver", tone: "deny" },
      { at: 4, node: "exceptions", edge: "deny", kind: "exception", call: "action.outside_role", result: "no retry, no workaround", tone: "deny" },
      { at: 5, node: "approvals", edge: "human", kind: "approval", call: "routed to billing team", result: "case and draft refund attached", tone: "warn" },
      { at: 6, node: "tools", edge: "tool", kind: "tool", call: "reply.send(holding message)", result: "ok · customer told a person will confirm", tone: "ok" },
      { at: 6, node: "audit", edge: "log-approvals", kind: "audit", call: "denied call, role, route", result: "written", tone: "ok" },
    ],
  },
  {
    id: "recover",
    label: "Recovers from a failure",
    run: "Run 321 · ticket #5310",
    start: T(14, 21, 47),
    status: "Recovered",
    outcome: "Recovered · fallback used, within budget",
    tone: "ok",
    steps: [
      { at: 0, node: "objective", edge: "obj", kind: "objective", call: "ticket #5310 “where is my order?”", result: "received", tone: "info" },
      { at: 0, node: "cost", edge: "cost", kind: "budget", call: "cap 12 steps · $0.40 · 90 s", result: "set", tone: "info" },
      { at: 1, node: "permissions", edge: "gate", kind: "permission", call: "carrier.track", result: "allowed (role: support-agent)", tone: "ok" },
      { at: 9, node: "tools", edge: "tool", kind: "tool", call: "carrier.track(#5310)", result: "error · timed out after 8 s", tone: "err" },
      { at: 9, node: "recovery", edge: "fail", kind: "recovery", call: "retry 1 of 2", result: "waiting 2 s", tone: "warn" },
      { at: 19, node: "tools", edge: "tool", kind: "tool", call: "carrier.track(#5310)", result: "error · service unavailable", tone: "err" },
      { at: 19, node: "recovery", edge: "retry", kind: "recovery", call: "fallback → orders.lookup", result: "last known tracking", tone: "warn" },
      { at: 20, node: "tools", edge: "tool", kind: "tool", call: "orders.lookup(#5310)", result: "ok · out for delivery today", tone: "ok" },
      { at: 22, node: "evaluations", edge: "eval", kind: "eval", call: "reply.check(says tracking may be delayed)", result: "pass", tone: "ok" },
      { at: 23, node: "observability", edge: "obs", kind: "trace", call: "2 failures · 1 fallback · $0.05", result: "alert threshold not reached", tone: "info" },
      { at: 23, node: "audit", edge: "log-recovery", kind: "audit", call: "run 321", result: "written", tone: "ok" },
    ],
  },
];

const SCENARIO = Object.fromEntries(SCENARIOS.map((x) => [x.id, x])) as Record<ScenarioId, Scenario>;

const STEP_MS = 900;

const DESCRIPTION =
  "Diagram of a production agent. A written objective enters the orchestration loop at the centre, which plans each step under cost controls. " +
  "Memory and context feed the loop from the left; evaluations check its output on the right; observability traces every run. " +
  "Every tool call passes through a permission gate before it reaches the tools. Refused actions and out-of-policy cases become exceptions, which go to a person for approval. " +
  "When a tool fails, recovery retries or switches to a fallback and returns to the loop. Approvals, tool calls and recoveries all write to the audit trail at the bottom.";

function reducedMotion() {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function AgentArchitecture() {
  const uid = useId();
  const root = useRef<HTMLDivElement>(null);
  const [scenarioId, setScenarioId] = useState<ScenarioId>("complete");
  // SSR, no script and reduced motion: the finished first run.
  const [shown, setShown] = useState(SCENARIO.complete.steps.length);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  // The log announces itself only after the visitor asks for a run.
  const [live, setLive] = useState(false);
  const [selected, setSelected] = useState<NodeId>("orchestration");

  const scenario = SCENARIO[scenarioId];
  const total = scenario.steps.length;
  const done = shown >= total;
  const running = playing && !done;

  const play = (id: ScenarioId, user: boolean) => {
    setScenarioId(id);
    setLive(user);
    if (reducedMotion()) {
      setShown(SCENARIO[id].steps.length);
      setPlaying(false);
      return;
    }
    setShown(0);
    setPlaying(true);
  };

  // Autoplay the first scenario once, the first time the diagram is seen;
  // hold the run while it is off screen.
  const autoplayed = useRef(false);
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver !== "function") return;
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
        if (e.isIntersecting && !autoplayed.current) {
          autoplayed.current = true;
          if (!reducedMotion()) {
            setShown(0);
            setPlaying(true);
          }
        }
      },
      // Counted as seen once it is well inside the viewport, at any height.
      { threshold: 0, rootMargin: "0px 0px -20% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!running || !visible) return;
    const t = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 400 : STEP_MS);
    return () => clearTimeout(t);
  }, [running, visible, shown]);

  // What the run has touched so far, and in what tone.
  const steps = scenario.steps.slice(0, shown);
  const current = steps[steps.length - 1];
  const nodeTone = new Map<NodeId, Tone>();
  const edgeTone = new Map<EdgeId, Tone>();
  for (const st of steps) {
    nodeTone.set(st.node, st.tone);
    if (st.edge) edgeTone.set(st.edge, st.tone);
  }

  const part = PART[selected];
  const index = PARTS.findIndex((p) => p.id === selected) + 1;
  const status = running ? (visible ? `Running · step ${shown} of ${total}` : "Paused") : done ? scenario.status : "Ready";

  return (
    <div ref={root} className={s.frame}>
      <div className={s.chrome}>
        <span className={s.crumbs}>
          <b>Support agent</b>
          <i>/</i>
          <span>Example architecture</span>
        </span>
        <span className={s.note}>Illustrative · example run, not a live system</span>
      </div>

      <fieldset className={s.scenarios}>
        <legend className={s.legend}>Play a scenario</legend>
        <div className={s.options}>
          {SCENARIOS.map((x) => (
            <label key={x.id} className={s.option} data-on={x.id === scenarioId || undefined}>
              <input type="radio" name={`${uid}-scenario`} value={x.id} checked={x.id === scenarioId} onChange={() => play(x.id, true)} />
              <span className={s.optionDot} data-tone={x.tone} aria-hidden="true" />
              {x.label}
            </label>
          ))}
        </div>
        <button type="button" className={s.replay} onClick={() => play(scenarioId, true)}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3.5 8a4.5 4.5 0 1 0 1.4-3.3M3.5 2.5v2.6h2.6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Replay
        </button>
      </fieldset>

      <div className={s.body}>
        <div className={s.diagram} role="group" aria-label="Agent architecture" aria-describedby={`${uid}-desc`}>
          <p id={`${uid}-desc`} className="sr-only">
            {DESCRIPTION} Select any part to read what it does.
          </p>
          <svg className={s.wires} viewBox="0 0 100 64" preserveAspectRatio="none" aria-hidden="true">
            {EDGES.map((e) => {
              const p = endpoints(e);
              const tone = edgeTone.get(e.id);
              return (
                <g key={e.id} data-edge={e.id} data-tone={tone} data-active={current?.edge === e.id || undefined}>
                  <line className={s.wire} data-dashed={e.dashed || undefined} {...p} />
                  {tone && <line className={s.lit} pathLength={1} {...p} />}
                </g>
              );
            })}
          </svg>

          <ol className={s.nodes}>
            {PARTS.map((p) => {
              const tone = nodeTone.get(p.id);
              return (
                <li key={p.id} className={s.cell} data-part={p.id} style={{ "--x": `${p.x}%`, "--y": `${(p.y / 64) * 100}%` } as CSSProperties}>
                  <button
                    type="button"
                    className={s.node}
                    aria-pressed={selected === p.id}
                    aria-controls={`${uid}-detail`}
                    data-human={p.human || undefined}
                    data-tone={tone}
                    data-active={current?.node === p.id || undefined}
                    onClick={() => setSelected(p.id)}
                  >
                    <span className={s.nodeName}>{p.name}</span>
                    <span className={s.nodeTag}>{p.tag}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className={s.log}>
          <div className={s.logHead}>
            <span>Run log</span>
            <span className={s.runId}>{scenario.run}</span>
          </div>
          <span className={s.status} data-tone={running ? "run" : done ? scenario.tone : undefined}>
            <i />
            {status}
          </span>
          <ol className={s.lines} aria-live={live ? "polite" : "off"} aria-relevant="additions" aria-label={`Run log: ${scenario.label}`} data-testid="agent-run-log">
            {steps.map((st, i) => (
              <li key={`${scenarioId}-${i}`} data-tone={st.tone} data-active={i === steps.length - 1 && running ? "" : undefined}>
                <time className={s.time}>{hms(scenario.start + st.at)}</time>
                <span className={s.kind}>{st.kind}</span>
                <span className={s.msg}>
                  <code>{st.call}</code> <span aria-hidden="true">→</span>
                  <span className="sr-only">:</span> <span className={s.result}>{st.result}</span>
                </span>
              </li>
            ))}
            {done && (
              <li className={s.outcome} data-tone={scenario.tone} data-testid="agent-run-outcome">
                <span className={s.kind}>outcome</span>
                <span className={s.msg}>{scenario.outcome}</span>
              </li>
            )}
          </ol>
        </div>
      </div>

      <section id={`${uid}-detail`} className={s.detail} aria-live="polite" aria-labelledby={`${uid}-detail-title`}>
        <div className={s.detailMain}>
          <p className={s.detailIndex}>
            Part {String(index).padStart(2, "0")} of {PARTS.length}
            {part.human && <span className={s.humanChip}>Involves a person</span>}
          </p>
          <h3 id={`${uid}-detail-title`} className={s.detailTitle}>
            {part.name}
          </h3>
          <p className={s.detailText}>{part.what}</p>
        </div>
        <div className={s.detailPut}>
          <p className={s.detailLabel}>What we put in place</p>
          <ul>
            {part.put.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
