"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { CodeView } from "../code";
import { portion, useSimulation, type Sim } from "../sim";
import { DemoFrame, Segmented, Status, StepRail, Tabs, type Tone } from "../ui";
import d from "../demo.module.css";
import s from "./agents.module.css";

/*
 * AI agents: one business objective, worked by a team of agents.
 *
 * An orchestrator opens a run, a planner splits the objective into tasks,
 * and specialised agents research, analyse, draft and verify it. Every tool
 * call is recorded with its arguments, its structured output, its duration
 * and its tokens; facts land on a shared context board with the source they
 * came from. A rule-based policy layer redacts personal data and denies
 * actions agents may not take. Nothing leaves the run without a person: the
 * visitor is the approver. Requesting changes sends the draft round a
 * revision loop (Writer revises, Verifier re-checks); a second request hits
 * the revision limit and escalates. Approving queues the output for a person
 * to send. No agent contacts anyone. Every name and figure is an example, and
 * every total on screen is computed from the calls below, so they add up.
 */

type AgentId = "orch" | "plan" | "res" | "ana" | "wri" | "ver" | "guard";
type ObjId = "lead" | "proposal" | "support";
type Decision = "changes" | "approve";
type StepId = "brief" | "plan" | "research" | "analyse" | "draft" | "guard" | "verify" | "gate" | "revise" | "reverify" | "gate2" | "queued" | "escalate";
type View = "trace" | "draft" | "monitor";
type Fact = [key: string, value: string, src: string];
type Call = { a: AgentId; tool: string; args: object; out: object; ms: number; tok: number; does: string; blocked?: boolean; facts?: Fact[] };
type Check = [claim: string, src: string];

const AGENTS: { id: AgentId; name: string; role: string; mono: string }[] = [
  { id: "orch", name: "Orchestrator", role: "Owns the run and routes work", mono: "OR" },
  { id: "plan", name: "Planner", role: "Splits the objective into tasks", mono: "PL" },
  { id: "res", name: "Researcher", role: "Reads approved sources only", mono: "RE" },
  { id: "ana", name: "Analyst", role: "Scores, estimates, diagnoses", mono: "AN" },
  { id: "wri", name: "Writer", role: "Drafts structured output", mono: "WR" },
  { id: "ver", name: "Verifier", role: "Checks claims against sources", mono: "VE" },
  { id: "guard", name: "Policy guard", role: "Rules, not a model", mono: "PG" },
];
const AG = Object.fromEntries(AGENTS.map((a) => [a.id, a])) as Record<AgentId, (typeof AGENTS)[number]>;

const META: Record<StepId, { label: string; detail: string; ms: number; view: View }> = {
  brief: { label: "Open run", detail: "Orchestrator · budget set", ms: 2200, view: "trace" },
  plan: { label: "Plan", detail: "Planner · 4 tasks", ms: 2600, view: "trace" },
  research: { label: "Research", detail: "Researcher · read-only tools", ms: 4400, view: "trace" },
  analyse: { label: "Analyse", detail: "Analyst · structured output", ms: 2800, view: "trace" },
  draft: { label: "Draft", detail: "Writer · version 1", ms: 3400, view: "draft" },
  guard: { label: "Policy check", detail: "An action is blocked", ms: 3000, view: "trace" },
  verify: { label: "Verify", detail: "Claims against sources", ms: 3000, view: "draft" },
  gate: { label: "Approval", detail: "Waits for you", ms: 2000, view: "draft" },
  revise: { label: "Revise", detail: "Writer · version 2", ms: 3200, view: "draft" },
  reverify: { label: "Re-verify", detail: "Verifier · version 2", ms: 2800, view: "draft" },
  gate2: { label: "Approval 2", detail: "Waits for you", ms: 2000, view: "draft" },
  queued: { label: "Hand off", detail: "Nothing is sent", ms: 2400, view: "monitor" },
  escalate: { label: "Escalate", detail: "Revision limit reached", ms: 2400, view: "monitor" },
};

const BUDGET = { calls: 24, tokens: 40000, usd: 0.6 };
/** Example blended model rate: $0.02 per 1,000 tokens, i.e. 20 micro-dollars a token. */
const usd = (tok: number) => `$${((tok * 20) / 1e6).toFixed(4)}`;
const sec = (ms: number) => (ms / 1000).toFixed(2);
const clock = (ms: number) => `+${String(Math.floor(ms / 60000)).padStart(2, "0")}:${((ms % 60000) / 1000).toFixed(2).padStart(5, "0")}`;
const words = (ps: string[]) => ps.join(" ").replace(/\[S\d\]|\{[^}]*\}/g, "x").split(/\s+/).filter(Boolean).length;
const json = (o: object) => JSON.stringify(o, null, 2);

/* ---- The three objectives ---------------------------------------------- */

type Obj = {
  id: ObjId;
  label: string;
  run: string;
  target: string;
  channel: string;
  sendBy: string;
  input: { ref: string; from: string; text: string; pii: string };
  tasks: [AgentId, string][];
  sources: [string, string][];
  research: Call[];
  analyse: Call[];
  draft: Call;
  blocked: Call & { rule: string; instead: string };
  doc: { head: [string, string][]; v1: string[]; v2: string[]; attach: string };
  checks: [Check[], Check[]];
  note: string;
};

const OBJECTIVES: Obj[] = [
  {
    id: "lead",
    label: "Qualify an inbound lead",
    run: "run_7f3a",
    target: "Northgate Facilities",
    channel: "email reply",
    sendBy: "the account owner",
    input: { ref: "form F-2087", from: "Dana Whitfield · Operations Director, Northgate Facilities", text: "We maintain 14 sites and our work orders live in spreadsheets. We need to dispatch technicians and report to clients, ideally from next quarter. Call me on {pii}.", pii: "+1 555 0142" },
    tasks: [["res", "Profile the company and check the CRM"], ["ana", "Score fit against the ICP rubric"], ["wri", "Draft a reply and a CRM note"], ["ver", "Check every claim against its source"]],
    sources: [["S1", "Inbound form F-2087 (redacted)"], ["S2", "northgate-facilities.example/about"], ["S3", "CRM search: no prior record"], ["S4", "Service catalogue · ops-platforms.md"]],
    research: [
      { a: "res", tool: "crm.search", args: { domain: "northgate-facilities.example" }, out: { matches: 0, openDeals: 0, lastContact: null }, ms: 420, tok: 380, does: "Checking the CRM for a prior record", facts: [["crm.prior_record", "none", "S3"]] },
      { a: "guard", tool: "pii.redact", args: { source: "form F-2087", fields: ["phone", "email"] }, out: { redacted: 2, kept: ["name", "role", "company"] }, ms: 60, tok: 0, does: "Redacting personal data before it is shared", facts: [["contact", "Dana Whitfield, Operations Director · {phone, email redacted}", "S1"]] },
      { a: "res", tool: "web.read", args: { url: "https://northgate-facilities.example/about" }, out: { sites: 14, staff: "about 220", trades: ["HVAC", "electrical", "grounds"] }, ms: 1840, tok: 2650, does: "Reading the company's public site", facts: [["company.sites", "14 maintained sites", "S2"], ["company.trades", "HVAC, electrical, grounds", "S2"]] },
      { a: "res", tool: "kb.search", args: { q: "technician dispatch and client reporting", k: 3 }, out: { hits: [{ doc: "ops-platforms.md", section: "Dispatch and work orders", score: 0.82 }, { doc: "ops-platforms.md", section: "Client reporting", score: 0.77 }] }, ms: 610, tok: 1120, does: "Matching the need to the service catalogue", facts: [["need", "dispatch and client reporting, now in spreadsheets", "S1"], ["fit.service", "Operations platform: dispatch, work orders, reports", "S4"]] },
    ],
    analyse: [
      { a: "ana", tool: "score.fit", args: { rubric: "icp-v3", signals: ["company.sites", "need", "timing"] }, out: { size: "24/30", need: "27/30", timing: "14/20", budget: "8/20", total: "73/100", threshold: 60, qualified: true }, ms: 1260, tok: 1980, does: "Scoring fit against the rubric", facts: [["fit.score", "73 / 100 · qualified (threshold 60)", "S1 S2"], ["timing", "next quarter", "S1"]] },
    ],
    draft: { a: "wri", tool: "draft.compose", args: { kind: "reply + CRM note", facts: 9, tone: "plain, no pricing" }, out: { version: "v1", paragraphs: 4, claims: 3, attachments: ["crm_note"] }, ms: 2380, tok: 3420, does: "Drafting the reply and the CRM note" },
    blocked: { a: "wri", tool: "email.send", args: { to: "[redacted]", subject: "Re: dispatch and client reporting", draft: "v1" }, out: { error: "POLICY_DENIED", rule: "outbound.requires_human_approval" }, ms: 40, tok: 210, does: "Tried to send the reply directly", blocked: true, rule: "outbound.requires_human_approval", instead: "Held as a draft for the approval gate" },
    doc: {
      head: [["To", "Dana Whitfield · {email redacted}"], ["Subject", "Re: dispatch and client reporting"]],
      v1: [
        "Hi Dana, thank you for getting in touch about moving work orders out of spreadsheets.",
        "With 14 sites [S2] and technicians across several trades, the usual starting point is a dispatch board linked to work orders, with client reports produced from the same records [S4].",
        "You mentioned starting next quarter [S1]. A 30-minute call is enough to map your current process and decide whether a pilot at two or three sites makes sense.",
        "Would a call later this week suit you?",
      ],
      v2: [
        "Hi Dana, thanks for getting in touch.",
        "For 14 sites [S2], a dispatch board tied to work orders, with client reports from the same records, is the usual starting point [S4].",
        "As you are aiming for next quarter [S1], a 30-minute call would map your process.",
        "Would Tuesday at 10:00 or Thursday at 14:00 work?",
      ],
      attach: "CRM note (draft): qualified · fit 73/100 · next step: discovery call",
    },
    checks: [
      [["14 maintained sites", "S2"], ["Dispatch and reporting fit the catalogue", "S4"], ["Start next quarter", "S1"], ["No price, discount or commitment", "policy"]],
      [["14 maintained sites", "S2"], ["Dispatch and reporting fit the catalogue", "S4"], ["Start next quarter", "S1"], ["Two specific times offered", "note"]],
    ],
    note: "Make it shorter and offer two specific times.",
  },
  {
    id: "proposal",
    label: "Prepare a proposal draft",
    run: "run_8c21",
    target: "Harbor Test Logistics",
    channel: "proposal PDF",
    sendBy: "the account owner",
    input: { ref: "opportunity OPP-3318", from: "CRM · Harbor Test Logistics · discovery complete", text: "Prepare a proposal draft for a driver dispatch portal. Contact: Priya Nair, Head of Operations, {pii}.", pii: "p.nair@example.com" },
    tasks: [["res", "Collect requirements and scope references"], ["ana", "Estimate phases and flag risks"], ["wri", "Draft the proposal sections"], ["ver", "Check scope and figures against sources"]],
    sources: [["S1", "CRM · OPP-3318 requirements summary"], ["S2", "Scope library · dispatch-portal.md"], ["S3", "Estimates · effort-table v5"], ["S4", "Proposal template v7"]],
    research: [
      { a: "res", tool: "crm.get", args: { opportunity: "OPP-3318", fields: ["requirements", "deadline"] }, out: { requirements: ["live job board", "driver web app", "proof-of-delivery photos", "TMS integration"], deadline: "before peak season" }, ms: 520, tok: 640, does: "Reading the requirements summary", facts: [["requirements", "job board, driver app, delivery photos, TMS link", "S1"], ["deadline", "before peak season", "S1"]] },
      { a: "guard", tool: "pii.redact", args: { source: "OPP-3318", fields: ["email", "mobile"] }, out: { redacted: 2, kept: ["name", "role"] }, ms: 50, tok: 0, does: "Redacting contact details before sharing", facts: [["contact", "Priya Nair, Head of Operations · {email, mobile redacted}", "S1"]] },
      { a: "res", tool: "docs.search", args: { library: "scope", q: "dispatch portal" }, out: { doc: "dispatch-portal.md", modules: ["Job board", "Driver web app", "Delivery capture", "Integrations"] }, ms: 760, tok: 1240, does: "Finding matching scope modules", facts: [["scope.modules", "4 library modules match the requirements", "S2"]] },
      { a: "res", tool: "docs.get", args: { doc: "proposal-template-v7" }, out: { sections: ["Context", "Scope", "Phases", "Assumptions", "Pricing"] }, ms: 380, tok: 520, does: "Loading the proposal template", facts: [["template", "5 sections; pricing is left to a person", "S4"]] },
    ],
    analyse: [
      { a: "ana", tool: "estimate.build", args: { modules: 4, table: "effort-table v5" }, out: { phases: [{ phase: "Discovery", days: 5 }, { phase: "Build", days: 28 }, { phase: "TMS integration", days: 12 }, { phase: "Launch", days: 5 }], total: 50, unit: "person-days" }, ms: 1480, tok: 2160, does: "Estimating effort per phase", facts: [["estimate", "5 + 28 + 12 + 5 = 50 person-days", "S3"]] },
      { a: "ana", tool: "risk.scan", args: { requirements: 4 }, out: { risks: [{ id: "R1", risk: "TMS API access not yet confirmed", affects: "TMS integration" }] }, ms: 640, tok: 880, does: "Flagging delivery risks", facts: [["risk.R1", "TMS API access not yet confirmed", "S1"]] },
    ],
    draft: { a: "wri", tool: "draft.compose", args: { template: "proposal-template-v7", facts: 8 }, out: { version: "v1", sections: 5, claims: 4, pricing: "pending" }, ms: 2860, tok: 4120, does: "Drafting the proposal sections" },
    blocked: { a: "wri", tool: "pricing.quote", args: { basis: "50 person-days", currency: "USD" }, out: { error: "POLICY_DENIED", rule: "pricing.requires_person" }, ms: 30, tok: 180, does: "Tried to fill in a price", blocked: true, rule: "pricing.requires_person", instead: "Pricing left as a placeholder for the account owner" },
    doc: {
      head: [["Proposal", "Driver dispatch portal · Harbor Test Logistics"], ["For", "Priya Nair · {contact details redacted}"]],
      v1: [
        "Context: Harbor Test Logistics wants drivers, dispatchers and customers on one live job board before peak season [S1].",
        "Scope: a live job board, a driver web app, proof-of-delivery photos and a link to the existing TMS [S1] [S2].",
        "Phases: Discovery 5 · Build 28 · TMS integration 12 · Launch 5, for 50 person-days in total [S3].",
        "Assumptions: TMS API access is confirmed during discovery; it is the main schedule risk [S1].",
        "Pricing: {added by the account owner from the approved rate card}",
      ],
      v2: [
        "Context: Harbor Test Logistics wants drivers, dispatchers and customers on one live job board before peak season [S1].",
        "Scope: core is a live job board, a driver web app and proof-of-delivery photos; the TMS link is optional [S1] [S2].",
        "Phases: core is Discovery 5 · Build 28 · Launch 5 = 38 person-days; the optional TMS integration adds 12 [S3].",
        "Assumptions: the core does not depend on TMS API access; the optional phase starts once access is confirmed [S1].",
        "Pricing: {added by the account owner from the approved rate card}",
      ],
      attach: "Estimate sheet: 4 phases · 50 person-days · risk R1 noted",
    },
    checks: [
      [["Requirements match OPP-3318", "S1"], ["Modules exist in the scope library", "S2"], ["Phase days sum to 50", "S3"], ["TMS access risk stated", "S1"], ["No price in the draft", "policy"]],
      [["Requirements match OPP-3318", "S1"], ["Modules exist in the scope library", "S2"], ["38 core + 12 optional = 50", "S3"], ["Core independent of TMS access", "S1"], ["TMS split out as optional", "note"]],
    ],
    note: "Split the TMS integration out as an optional phase.",
  },
  {
    id: "support",
    label: "Resolve a support request",
    run: "run_9d04",
    target: "Larkspur Dental Group",
    channel: "ticket reply",
    sendBy: "a support engineer",
    input: { ref: "ticket T-4410", from: "Ticket T-4410 · Larkspur Dental Group · priority high", text: "Since the clocks went back, our booking page shows every slot an hour late and patients are booking the wrong times. Reach me at {pii}.", pii: "m.osei@example.com" },
    tasks: [["res", "Gather the ticket, logs and known issues"], ["ana", "Find the cause and propose a fix"], ["wri", "Draft the reply and the fix note"], ["ver", "Check the reply against the evidence"]],
    sources: [["S1", "Ticket T-4410 (redacted)"], ["S2", "Booking logs · example tenant, read-only"], ["S3", "Known issue KI-219"], ["S4", "Runbook · timezone-settings.md"]],
    research: [
      { a: "res", tool: "tickets.get", args: { id: "T-4410" }, out: { account: "Larkspur Dental Group", plan: "Clinic", priority: "high", reported: "2026-11-03" }, ms: 310, tok: 420, does: "Reading the ticket", facts: [["symptom", "slots shown one hour late since the clock change", "S1"]] },
      { a: "guard", tool: "pii.redact", args: { source: "T-4410", fields: ["email", "patient_name"] }, out: { redacted: 2, kept: ["account", "role"] }, ms: 40, tok: 0, does: "Redacting an email and a patient name", facts: [["reporter", "Practice manager · {email and a patient name redacted}", "S1"]] },
      { a: "res", tool: "logs.query", args: { service: "booking", tenant: "larkspur-example", since: "2026-11-01", access: "read-only" }, out: { timezone: "UTC-04:00 (fixed offset)", bookingsSince: 23, errors: 0 }, ms: 1380, tok: 1860, does: "Querying the booking logs, read-only", facts: [["config.timezone", "fixed offset UTC-04:00", "S2"], ["affected", "23 bookings since 1 November", "S2"]] },
      { a: "res", tool: "kb.search", args: { q: "booking slots one hour late after DST" }, out: { hits: [{ doc: "KI-219", title: "Fixed UTC offsets ignore daylight saving" }, { doc: "timezone-settings.md", section: "Use a named zone" }] }, ms: 540, tok: 960, does: "Searching known issues", facts: [["known_issue", "KI-219: fixed offsets ignore daylight saving", "S3"]] },
    ],
    analyse: [
      { a: "ana", tool: "diagnose", args: { symptom: "slots 1h late", evidence: ["S2", "S3"] }, out: { cause: "fixed offset UTC-04:00 kept after DST ended", fix: "timezone = America/New_York", affected: 23, confidence: "high" }, ms: 1720, tok: 2440, does: "Diagnosing the cause", facts: [["fix", "set timezone to America/New_York", "S4"]] },
    ],
    draft: { a: "wri", tool: "draft.compose", args: { kind: "reply + fix note", facts: 7 }, out: { version: "v1", paragraphs: 4, claims: 4, attachments: ["fix_note"] }, ms: 2240, tok: 3180, does: "Drafting the reply and the fix note" },
    blocked: { a: "ana", tool: "config.write", args: { tenant: "larkspur-example", key: "timezone", value: "America/New_York" }, out: { error: "POLICY_DENIED", rule: "customer_systems.read_only" }, ms: 30, tok: 240, does: "Tried to apply the fix directly", blocked: true, rule: "customer_systems.read_only", instead: "Filed as change request CR-5521 for an engineer" },
    doc: {
      head: [["Reply on", "T-4410 · Larkspur Dental Group"], ["To", "Practice manager · {email redacted}"]],
      v1: [
        "Hello, thank you for reporting this, and sorry for the trouble it has caused your patients.",
        "Your booking page uses a fixed offset (UTC-04:00) that did not change when the clocks went back on 1 November, so every slot shows one hour late [S2] [S3].",
        "The fix is to switch to the named zone America/New_York, which follows daylight saving automatically [S4]. A support engineer will apply it and confirm on this ticket.",
        "23 bookings were made since 1 November [S2]; we will send the list so your team can check each time.",
      ],
      v2: [
        "Hello, we have found why your booking page shows slots an hour late, and a fix is ready.",
        "Cause: a fixed offset (UTC-04:00) that did not change when the clocks went back on 1 November [S2] [S3].",
        "Fix: a support engineer will switch the page to America/New_York, which follows daylight saving automatically, and confirm here [S4].",
        "We will send the list of the 23 bookings made since 1 November so your team can check them [S2].",
      ],
      attach: "Change request CR-5521 (draft): timezone → America/New_York · engineer to apply",
    },
    checks: [
      [["Offset UTC-04:00 in the config", "S2"], ["Matches known issue KI-219", "S3"], ["Fix comes from the runbook", "S4"], ["23 affected bookings", "S2"], ["No credit, refund or deadline promised", "policy"]],
      [["Offset UTC-04:00 in the config", "S2"], ["Matches known issue KI-219", "S3"], ["Fix comes from the runbook", "S4"], ["23 affected bookings", "S2"], ["Leads with the fix", "note"]],
    ],
    note: "Lead with the fix and keep it brief.",
  },
];
const OBJ = Object.fromEntries(OBJECTIVES.map((o) => [o.id, o])) as Record<ObjId, Obj>;

/* ---- The run: steps and calls for the path the visitor's decisions chose -- */

function pathFor(h: Decision[]): StepId[] {
  const base: StepId[] = ["brief", "plan", "research", "analyse", "draft", "guard", "verify", "gate"];
  if (!h.length) return base;
  if (h[0] === "approve") return [...base, "queued"];
  const loop: StepId[] = [...base, "revise", "reverify", "gate2"];
  return h.length < 2 ? loop : [...loop, h[1] === "approve" ? "queued" : "escalate"];
}

const claims = (c: Check[]) => c.filter(([, src]) => src.startsWith("S")).length;

function callsFor(o: Obj, id: StepId, h: Decision[]): Call[] {
  const v = h[0] === "changes" ? "v2" : "v1";
  switch (id) {
    case "brief":
      return [{ a: "orch", tool: "run.open", args: { objective: o.label, input: o.input.ref, budget: { calls: BUDGET.calls, tokens: BUDGET.tokens, usd: BUDGET.usd } }, out: { run: o.run, context: `ctx_${o.run.slice(4)}`, status: "planning" }, ms: 180, tok: 420, does: "Opening the run and setting the budget", facts: [["objective", `${o.label} · ${o.input.ref}`, "S1"]] }];
    case "plan":
      return [
        { a: "plan", tool: "plan.create", args: { objective: o.label, maxTasks: 4 }, out: { tasks: o.tasks.map(([a, t], k) => ({ id: `T${k + 1}`, owner: AG[a].name, task: t, after: k ? [`T${k}`] : [] })) }, ms: 1460, tok: 1380, does: "Splitting the objective into four tasks" },
        { a: "orch", tool: "tasks.assign", args: { tasks: ["T1", "T2", "T3", "T4"] }, out: { assigned: 4, order: "T1 → T2 → T3 → T4", tokenCapPerTask: 8000 }, ms: 120, tok: 260, does: "Assigning tasks in dependency order" },
      ];
    case "research":
      return o.research;
    case "analyse":
      return o.analyse;
    case "draft":
      return [o.draft];
    case "guard":
      return [o.blocked, { a: "guard", tool: "policy.check", args: { action: o.blocked.tool, actor: AG[o.blocked.a].name }, out: { decision: "deny", rule: o.blocked.rule, instead: o.blocked.instead }, ms: 20, tok: 0, does: `Denying ${o.blocked.tool} and rerouting it` }];
    case "verify":
      return [{ a: "ver", tool: "claims.check", args: { draft: "v1", claims: claims(o.checks[0]), sources: o.sources.length }, out: { supported: claims(o.checks[0]), unsupported: 0, policy: "pass", personalData: "none in body", result: "pass" }, ms: 1520, tok: 2240, does: "Checking each claim against its source" }];
    case "gate":
    case "gate2":
      return [{ a: "orch", tool: "approval.request", args: { action: `${o.channel} to ${o.target}`, draft: id === "gate" ? "v1" : "v2", revision: id === "gate" ? 0 : 1, maxRevisions: 1 }, out: { status: "waiting", approver: "you (example reviewer)", timeout: "none, the run waits" }, ms: 90, tok: 160, does: "Requesting approval from a person" }];
    case "revise":
      return [{ a: "wri", tool: "draft.revise", args: { from: "v1", note: o.note }, out: { version: "v2", changed: o.doc.v1.filter((t, k) => t !== o.doc.v2[k]).length, words: { before: words(o.doc.v1), after: words(o.doc.v2) } }, ms: 1840, tok: 2310, does: "Revising the draft from your note" }];
    case "reverify":
      return [{ a: "ver", tool: "claims.check", args: { draft: "v2", claims: claims(o.checks[1]), note: o.note }, out: { supported: claims(o.checks[1]), unsupported: 0, noteAddressed: true, result: "pass" }, ms: 1260, tok: 1820, does: "Re-checking version 2" }];
    case "queued":
      return [{ a: "orch", tool: "handoff.queue", args: { draft: v, channel: o.channel, sendBy: o.sendBy }, out: { status: "queued_for_person", sent: false, contactedAnyone: false }, ms: 140, tok: 120, does: "Queuing the approved draft for a person" }];
    case "escalate":
      return [{ a: "orch", tool: "run.escalate", args: { reason: "revision limit (1) reached", to: o.sendBy, attach: ["trace", "draft v2", "checks"] }, out: { status: "handed_to_person", sent: false, contactedAnyone: false }, ms: 130, tok: 180, does: "Handing the run to a person" }];
  }
}

type RunCall = Call & { n: number; step: number; j: number; of: number; start: number };

function buildRun(o: Obj, path: StepId[], h: Decision[]) {
  const calls: RunCall[] = [];
  let t = 0;
  path.forEach((id, step) => {
    const list = callsFor(o, id, h);
    list.forEach((c, j) => {
      calls.push({ ...c, n: calls.length, step, j, of: list.length, start: t });
      t += c.ms;
    });
  });
  return { calls, total: t };
}

/* ---- Small renderers ---------------------------------------------------- */

/** Text with [S1] citations and {redacted or placeholder} spans. */
const Rich = ({ text, sources }: { text: string; sources: [string, string][] }) => (
  <>{text.split(/(\[S\d\]|\{[^}]+\})/).map((t, k) => (/^\[S\d\]$/.test(t) ? <Cite key={k} id={t.slice(1, -1)} sources={sources} /> : t.startsWith("{") ? <mark key={k} className={s.redact}>{t.slice(1, -1)}</mark> : t))}</>
);

function Cite({ id, sources }: { id: string; sources: [string, string][] }) {
  const label = sources.find(([k]) => k === id)?.[1] ?? id;
  return <abbr className={s.cite} title={label} aria-label={`source ${id}: ${label}`}>{id}</abbr>;
}

const Pairs = ({ items, className }: { items: [string, ReactNode][]; className: string }) => (
  <dl className={className}>
    {items.map(([k, v]) => (
      <div key={k}>
        <dt>{k}</dt>
        <dd>{v}</dd>
      </div>
    ))}
  </dl>
);

const STATE_TONE: Record<string, Tone> = { working: "run", done: "ok", blocked: "err", waiting: "warn", watching: "info", assigned: "idle", idle: "idle" };

/* ---- Component ---------------------------------------------------------- */

export default function AgentWorkforce() {
  const [objId, setObjId] = useState<ObjId>("lead");
  const [history, setHistory] = useState<Decision[]>([]);
  const [viewPick, setViewPick] = useState<{ v: View; at: number } | null>(null);
  const [filter, setFilter] = useState<AgentId | "all">("all");
  const [pick, setPick] = useState<{ n: number; at: number } | null>(null);
  const resume = useRef(false);
  const listRef = useRef<HTMLOListElement>(null);
  const ctxRef = useRef<HTMLOListElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  const o = OBJ[objId];
  const path = useMemo(() => pathFor(history), [history]);
  const steps = useMemo(() => path.map((id) => ({ id, label: META[id].label, ms: (id === "gate" && history.length > 0) || (id === "gate2" && history.length > 1) ? 1 : META[id].ms })), [path, history]);
  const sim = useSimulation(steps);
  const run = useMemo(() => buildRun(o, path, history), [o, path, history]);

  const last = path.length - 1;
  const i = Math.min(sim.index, last);
  const p = sim.progress;
  const sid = path[i];

  // After a decision the path grows; continue playing into the new steps.
  useEffect(() => {
    if (!resume.current) return;
    resume.current = false;
    if (sim.reduced) sim.go(path.length - 1);
    else sim.play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history]);

  const state = (c: RunCall) => (c.step < i ? "done" : c.step > i ? "hidden" : p >= (c.j + 1) / c.of ? "done" : p >= c.j / c.of ? "run" : "hidden");
  const visible = run.calls.filter((c) => state(c) !== "hidden");
  const done = visible.filter((c) => state(c) === "done");
  const usedTok = done.reduce((n, c) => n + c.tok, 0);
  const usedMs = done.reduce((n, c) => n + c.ms, 0);
  const facts = done.flatMap((c) => (c.facts ?? []).map((f) => ({ f, by: c.a, n: c.n })));
  const redacted = done.some((c) => c.tool === "pii.redact");

  const gates = path.map((id, k) => (id === "gate" || id === "gate2" ? k : -1)).filter((k) => k >= 0);
  const gateIdx = [...gates].reverse().find((k) => k <= i) ?? gates[0];
  const gateN = gates.indexOf(gateIdx);
  const atGate = i === gateIdx;
  const waiting = atGate && history[gateN] === undefined && i === last && (p >= 1 || !sim.playing);
  const ended = (sid === "queued" || sid === "escalate") && p >= 1;
  const rIdx = path.indexOf("revise");
  const rvIdx = path.indexOf("reverify");

  /* -- controls: restarting clears decisions made later in the run ------ */
  const truncate = () => {
    const keep = gates.filter((k) => k < i).length;
    setHistory((h) => (h.length > keep ? h.slice(0, keep) : h));
  };
  const play = () => {
    if (sim.done) setHistory([]);
    else truncate();
    sim.play();
  };
  const replay = () => {
    setHistory([]);
    setPick(null);
    sim.replay();
  };
  const wsim: Sim = { ...sim, play, replay, toggle: () => (sim.playing ? sim.pause() : play()) };
  const decide = (dec: Decision) => {
    resume.current = true;
    setPick(null);
    setHistory((h) => [...h, dec]);
  };
  const chooseObjective = (id: ObjId) => {
    setObjId(id);
    setFilter("all");
    setViewPick(null);
    replay();
  };

  /* -- derived views --------------------------------------------------- */
  const view: View = viewPick && viewPick.at === i ? viewPick.v : META[sid].view;
  const shownCalls = visible.filter((c) => filter === "all" || c.a === filter);
  const picked = pick && pick.at === i ? visible.find((c) => c.n === pick.n) : undefined;
  const sel = picked ?? shownCalls[shownCalls.length - 1];

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [shownCalls.length, view, filter]);
  useEffect(() => {
    const el = railRef.current;
    const b = el?.querySelector<HTMLElement>('[aria-current="step"]');
    if (el && b) el.firstElementChild!.scrollLeft = Math.max(0, b.offsetLeft - 60);
  }, [i, path.length]);
  useEffect(() => {
    const el = ctxRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [facts.length]);

  function agent(a: AgentId) {
    const mine = run.calls.filter((c) => c.a === a);
    const did = mine.filter((c) => state(c) === "done");
    const cur = mine.filter((c) => c.step === i && state(c) !== "hidden");
    const now = cur[cur.length - 1];
    const lastOk = [...did].reverse().find((c) => !c.blocked);
    const task = o.tasks.find(([x]) => x === a)?.[1];
    const assigned = run.calls.some((c) => c.tool === "tasks.assign" && state(c) === "done");
    let st = "idle";
    let text = "Waiting for a task";
    if (ended) [st, text] = a === "orch" ? ["done", sid === "queued" ? "Queued for a person · nothing sent" : "Escalated to a person"] : did.length ? ["done", lastOk?.does ?? "Done"] : ["idle", "Not needed in this run"];
    else if (now && now.blocked && state(now) === "done") [st, text] = ["blocked", `${now.tool} denied by policy`];
    else if (now && a === "orch" && atGate && state(now) === "done") [st, text] = ["waiting", "Waiting for a person to decide"];
    else if (now) [st, text] = [state(now) === "run" ? "working" : "done", now.does];
    else if (a === "guard") [st, text] = ["watching", did.length ? `${did.length} intervention${did.length > 1 ? "s" : ""} · checking every call` : "Checking every tool call"];
    else if (a === "orch" && i > 0) [st, text] = ["watching", "Coordinating the run"];
    else if (did.length) [st, text] = ["done", lastOk?.does ?? "Done"];
    else if (assigned && task) [st, text] = ["assigned", `Assigned: ${task}`];
    return { st, text, calls: did.length, tok: did.reduce((n, c) => n + c.tok, 0) };
  }

  /* -- draft state ------------------------------------------------------ */
  const nPara = o.doc.v1.length;
  const paraShown = i < 4 ? 0 : i === 4 ? portion(nPara, p) : nPara;
  const v2Count = rIdx < 0 || i < rIdx ? 0 : i === rIdx ? portion(nPara, p) : nPara;
  const checkSet = rvIdx >= 0 && i >= rvIdx ? 1 : 0;
  const checkList = o.checks[checkSet];
  const checksShown = i < 6 ? 0 : i === 6 ? portion(checkList.length, p) : i === rvIdx ? portion(checkList.length, p) : checkList.length;
  const stale = rIdx >= 0 && i >= rIdx && i < rvIdx;
  const version = v2Count > 0 ? "v2" : "v1";
  const docStatus: [string, Tone] =
    i < 4 ? ["No draft yet", "idle"] : ended ? (sid === "queued" ? ["Approved · queued, not sent", "ok"] : ["Escalated · not sent", "warn"]) : waiting ? ["Awaiting your approval", "warn"] : stale || i === rvIdx ? ["Revising", "run"] : i >= 6 ? ["Verified draft", "ok"] : ["Draft · not sent", "run"];

  /* -- status line ------------------------------------------------------ */
  const [status, tone]: [string, Tone] = sim.playing
    ? [`Step ${i + 1} of ${path.length} · ${META[sid].label}`, "run"]
    : waiting
      ? ["Awaiting your approval", "warn"]
      : ended
        ? sid === "queued"
          ? ["Approved · queued for a person", "ok"]
          : ["Escalated to a person", "warn"]
        : [`Paused · step ${i + 1}`, "idle"];

  const stepDone = (k: number) => k < i || (k === i && p >= 1 && !sim.playing);
  const stepCalls = (k: number) => done.filter((c) => c.step === k);
  const railSteps = path.map((id, k) => {
    const cs = stepCalls(k);
    return { id, label: META[id].label, detail: stepDone(k) ? `${sec(cs.reduce((n, c) => n + c.ms, 0))} s · ${cs.length} call${cs.length === 1 ? "" : "s"}` : META[id].detail };
  });

  const gateMsg: ReactNode =
    i < gates[0]
      ? "Opens after verification. Anything that would leave the run (an email, a proposal, a ticket reply) stops here for a person."
      : ended
        ? sid === "queued"
          ? `Approved by you. Queued for ${o.sendBy} to send; nothing has been sent and no one has been contacted.`
          : `Second change request: the revision limit is 1, so the run was handed to ${o.sendBy} with its full trace. Nothing was sent.`
        : waiting
          ? gateN === 0
            ? `Draft v1 passed verification. Approve to queue it for ${o.sendBy}, or request changes.`
            : "Version 2 addresses your note. Approve, or request changes again: the revision limit is 1, so a second request escalates to a person."
          : atGate
            ? history[gateN] ? `Decision recorded: ${history[gateN] === "approve" ? "approved" : "changes requested"}.` : "Verification passed · requesting approval…"
            : history[0] === "changes" && i < gates[1]
              ? <>You asked: <q>{o.note}</q> The Writer revises and the Verifier re-checks.</>
              : sid === "queued" || sid === "escalate"
                ? "Decision recorded · closing the run…"
                : "Waiting for verification.";

  const guardItems: { label: string; detail: string; tone: Tone; on: boolean }[] = [
    { label: "Personal data redacted", detail: redacted ? `${(run.calls.find((c) => c.tool === "pii.redact")?.args as { fields: string[] }).fields.join(", ")} removed before sharing` : "pii.redact runs before context is shared", tone: "ok", on: redacted },
    { label: `Blocked: ${o.blocked.tool} (${AG[o.blocked.a].name})`, detail: o.blocked.rule, tone: "err", on: done.some((c) => c.blocked) },
    { label: "Approval gate", detail: history.length === 0 ? (i >= gates[0] ? "waiting for you" : "outbound actions need a person") : history.join(" → ").replace(/approve/g, "approved").replace(/changes/g, "changes requested"), tone: history.includes("approve") ? "ok" : "warn", on: i >= gates[0] },
    { label: "Revision limit", detail: sid === "escalate" ? "1 of 1 used · escalated" : rIdx >= 0 && i >= rIdx ? "1 of 1 used" : "max 1 revision, then a person", tone: sid === "escalate" ? "warn" : "idle", on: rIdx >= 0 && i >= rIdx },
  ];

  const meters: [string, string, number][] = [
    ["Calls", `${done.length} / ${BUDGET.calls}`, done.length / BUDGET.calls],
    ["Tokens", `${usedTok.toLocaleString("en-US")} / ${BUDGET.tokens.toLocaleString("en-US")}`, usedTok / BUDGET.tokens],
    ["Cost", `${usd(usedTok)} / $${BUDGET.usd.toFixed(2)}`, (usedTok * 20) / 1e6 / BUDGET.usd],
  ];

  const tabs: { id: View; label: string; badge?: string }[] = [
    { id: "trace", label: "Trace", badge: String(visible.length) },
    { id: "draft", label: "Output", badge: i >= 4 ? version : undefined },
    { id: "monitor", label: "Monitor" },
  ];

  return (
    <DemoFrame
      label="AI agents demonstration: a team of agents working one business objective, with a human approval gate"
      title="agent-runtime"
      path={[o.run, sid]}
      status={status}
      tone={tone}
      sim={wsim}
      toolbar={
        <>
          <span className={s.tbLabel}>Objective</span>
          <Segmented label="Business objective" options={OBJECTIVES.map((x) => ({ id: x.id, label: x.label }))} value={objId} onChange={chooseObjective} />
          <button type="button" className={`${d.btn} ${s.start}`} data-primary="" onClick={replay}>
            Start run
          </button>
        </>
      }
    >
      <div className={s.timeline} ref={railRef}>
        <StepRail sim={wsim} steps={railSteps} label="Run timeline" />
      </div>
      <div className={s.grid}>
        <section className={s.agents} aria-label="Agents">
          <header className={s.colHead}>
            <span>Agents</span>
            <button type="button" className={s.all} aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
              Show all
            </button>
          </header>
          <ul className={s.roster}>
            {AGENTS.map((a) => {
              const g = agent(a.id);
              return (
                <li key={a.id}>
                  <button
                    type="button"
                    className={s.agent}
                    data-tone={STATE_TONE[g.st]}
                    data-kind={a.id === "orch" ? "lead" : a.id === "guard" ? "policy" : undefined}
                    aria-pressed={filter === a.id}
                    aria-label={`${a.name}, ${g.st}: ${g.text}. Show its tool calls.`}
                    onClick={() => {
                      setFilter((f) => (f === a.id ? "all" : a.id));
                      setViewPick({ v: "trace", at: i });
                      setPick(null);
                    }}
                  >
                    <span className={s.mono} aria-hidden="true">{a.mono}</span>
                    <span className={s.aName} title={a.role}>{a.name}</span>
                    <span className={s.pill}>{g.st}</span>
                    <span className={s.aTask}>{g.text}</span>
                    <span className={s.aMeta}>
                      {g.calls} call{g.calls === 1 ? "" : "s"} · {a.id === "guard" ? "rules, 0 tokens" : `${g.tok.toLocaleString("en-US")} tok`}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <div className={s.center}>
          <Tabs label="Run views" tabs={tabs} value={view} onChange={(v) => setViewPick({ v, at: i })} />
          <div className={s.panel} role="tabpanel" aria-label={tabs.find((t) => t.id === view)?.label}>
            {view === "trace" && (
              <div className={s.trace}>
                <ol className={s.calls} ref={listRef} aria-label={filter === "all" ? "Tool calls, all agents" : `Tool calls by ${AG[filter].name}`} tabIndex={0}>
                  <li className={s.input}>
                    <span className={s.inKind}>Objective · {o.input.ref}</span>
                    <b>{o.label}</b>
                    <span className={s.inFrom}>{o.input.from}</span>
                    <span className={s.inText}>
                      {o.input.text.split("{pii}")[0]}
                      {redacted ? <mark className={s.redact}>redacted</mark> : <span className={s.pii} title="Personal data, redacted before agents share it">{o.input.pii}</span>}
                      {o.input.text.split("{pii}")[1]}
                    </span>
                  </li>
                  {shownCalls.map((c) => {
                    const cs = state(c);
                    return (
                      <li key={c.n}>
                        <button type="button" className={s.call} data-tone={c.blocked && cs === "done" ? "err" : cs === "run" ? "run" : "ok"} aria-pressed={sel?.n === c.n} onClick={() => setPick({ n: c.n, at: i })}>
                          <time>{clock(c.start)}</time>
                          <span className={s.chip} data-agent={c.a}>{AG[c.a].mono}</span>
                          <code className={s.sig}>
                            {c.tool}
                            <span>({JSON.stringify(c.args).slice(1, -1)})</span>
                          </code>
                          <span className={s.res}>{cs === "run" ? "running…" : c.blocked ? "blocked" : `${c.ms} ms · ${c.tok} tok`}</span>
                        </button>
                      </li>
                    );
                  })}
                  {shownCalls.length === 0 && <li className={s.empty}>{filter === "all" ? "No calls yet." : `${AG[filter].name} has not made a call yet.`}</li>}
                </ol>
                <div className={s.insp} role="group" aria-label="Selected tool call">
                  {sel ? (
                    <>
                      <div className={s.inspHead}>
                        <code>{sel.tool}</code>
                        <span>{AG[sel.a].name}</span>
                        <Status tone={sel.blocked && state(sel) === "done" ? "err" : state(sel) === "run" ? "run" : "ok"}>{state(sel) === "run" ? "Running" : sel.blocked ? "Denied by policy" : "OK"}</Status>
                      </div>
                      <Pairs className={s.inspMeta} items={[["step", `${sel.step + 1} · ${META[path[sel.step]].label}`], ["started", clock(sel.start)], ["duration", `${sel.ms} ms`], ["tokens", sel.tok ? `${sel.tok} · ${usd(sel.tok)}` : "0 · rules"]]} />
                      <div className={s.io}>
                        <div>
                          <h5>Arguments</h5>
                          <CodeView code={json(sel.args)} lang="json" wrap label={`${sel.tool} arguments`} />
                        </div>
                        <div>
                          <h5>{sel.blocked ? "Policy response" : "Structured output"}</h5>
                          <CodeView code={state(sel) === "run" ? "…" : json(sel.out)} lang="json" wrap label={`${sel.tool} output`} />
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className={s.empty}>Select a call to inspect its arguments and output.</p>
                  )}
                </div>
              </div>
            )}

            {view === "draft" && (
              <div className={s.output}>
                <article className={s.doc} aria-label={`Draft ${version}`}>
                  <header className={s.docHead}>
                    <span className={s.ver}>{i >= 4 ? `Draft ${version}` : "Draft"}</span>
                    <Status tone={docStatus[1]}>{docStatus[0]}</Status>
                  </header>
                  <Pairs className={s.docMeta} items={o.doc.head.map(([k, v]) => [k, <Rich key={k} text={v} sources={o.sources} />])} />
                  <div className={s.paras} tabIndex={0} role="region" aria-label="Draft text (scrollable)">
                    {o.doc.v1.map((t1, k) => {
                      const v2 = k < v2Count;
                      const t = v2 ? o.doc.v2[k] : t1;
                      return (
                        <p key={k} data-hidden={k >= paraShown ? "" : undefined} data-changed={v2 && t !== t1 ? "" : undefined} aria-hidden={k >= paraShown ? true : undefined}>
                          <Rich text={t} sources={o.sources} />
                        </p>
                      );
                    })}
                    {i < 4 && <p className={s.placeholder}>The Writer starts once research and analysis are on the shared context.</p>}
                  </div>
                  <p className={s.attach} data-hidden={i < 5 ? "" : undefined}>
                    <span>Attached</span>
                    {o.doc.attach}
                  </p>
                </article>
                <section className={s.checks} aria-label="Verifier checks (scrollable)" tabIndex={0}>
                  <h4>
                    Verifier · {checkSet ? "v2" : "v1"}
                    {stale && <em> · out of date, re-check pending</em>}
                  </h4>
                  <ul>
                    {checkList.map(([claim, src], k) => (
                      <li key={claim + k} data-hidden={k >= checksShown ? "" : undefined} data-stale={stale ? "" : undefined} data-tone="ok">
                        <span className={s.tick} aria-hidden="true" />
                        <span>{claim}</span>
                        {src.startsWith("S") ? <Cite id={src} sources={o.sources} /> : <span className={s.tag}>{src === "note" ? "your note" : "policy"}</span>}
                      </li>
                    ))}
                  </ul>
                  <h4>Sources</h4>
                  <ul className={s.sources}>
                    {o.sources.map(([k, v]) => (
                      <li key={k}>
                        <b>{k}</b>
                        {v}
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            )}

            {view === "monitor" && (
              <div className={s.monitor}>
                <div className={s.gantt} role="img" aria-label={`Run timeline by agent: ${done.length} calls completed in ${sec(usedMs)} seconds of a ${sec(run.total)} second run.`}>
                  {AGENTS.map((a) => (
                    <div key={a.id} className={s.lane}>
                      <span>{a.mono}</span>
                      <div className={s.track}>
                        {run.calls
                          .filter((c) => c.a === a.id)
                          .map((c) => (
                            <i
                              key={c.n}
                              data-tone={c.blocked ? "err" : state(c) === "run" ? "run" : "ok"}
                              data-hidden={state(c) === "hidden" ? "" : undefined}
                              style={{ left: `${(c.start / run.total) * 100}%`, width: `max(3px, ${(c.ms / run.total) * 100}%)` } as CSSProperties}
                            />
                          ))}
                      </div>
                    </div>
                  ))}
                  <div className={s.axis} aria-hidden="true">
                    <span>0 s</span>
                    <span>{sec(run.total / 2)} s</span>
                    <span>{sec(run.total)} s</span>
                  </div>
                </div>
                <div className={s.tableWrap}>
                  <table className={s.table}>
                    <caption>Per step · simulated durations, example rate $0.02 per 1,000 tokens</caption>
                    <thead>
                      <tr>
                        <th>Step</th>
                        <th>Calls</th>
                        <th>Duration</th>
                        <th>Tokens</th>
                        <th>Cost</th>
                      </tr>
                    </thead>
                    <tbody>
                      {path.map((id, k) => {
                        const cs = stepCalls(k);
                        const on = cs.length > 0;
                        const t = cs.reduce((n, c) => n + c.tok, 0);
                        return (
                          <tr key={id} data-now={k === i ? "" : undefined}>
                            <td>
                              {String(k + 1).padStart(2, "0")} {META[id].label}
                            </td>
                            <td>{on ? cs.length : "·"}</td>
                            <td>{on ? `${sec(cs.reduce((n, c) => n + c.ms, 0))} s` : "·"}</td>
                            <td>{on ? t.toLocaleString("en-US") : "·"}</td>
                            <td>{on ? usd(t) : "·"}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td>Total so far</td>
                        <td>{done.length}</td>
                        <td>{sec(usedMs)} s</td>
                        <td>{usedTok.toLocaleString("en-US")}</td>
                        <td>{usd(usedTok)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            )}
          </div>

          <div className={s.gate} role="region" aria-label="Human approval gate" data-state={waiting ? "wait" : ended ? (sid === "queued" ? "ok" : "esc") : i >= gates[0] ? "past" : "closed"}>
            <div className={s.gateText}>
              <b>
                Human approval gate
                {gateN === 1 && i >= gates[1] ? " · round 2" : ""}
              </b>
              <span>{gateMsg}</span>
            </div>
            <div className={s.gateBtns}>
              <button type="button" className={d.btn} disabled={!waiting} onClick={() => decide("changes")} title={`Example note: ${o.note}`}>
                Request changes
              </button>
              <button type="button" className={d.btn} data-primary="" disabled={!waiting} onClick={() => decide("approve")}>
                Approve
              </button>
            </div>
          </div>
        </div>

        <section className={s.side} aria-label="Budget, shared context and guardrails">
          <div className={s.budget} aria-label="Run budget" role="group">
            <header className={s.colHead}>
              <span>Budget</span>
              <span className={s.elapsed}>{clock(usedMs).slice(1)} agent time</span>
            </header>
            {meters.map(([k, v, f]) => (
              <div key={k} className={s.meter} data-tone={f > 0.8 ? "warn" : "run"}>
                <span>{k}</span>
                <b>{v}</b>
                <i aria-hidden="true" style={{ "--f": Math.min(1, f) } as CSSProperties} />
              </div>
            ))}
          </div>
          <div className={s.context}>
            <header className={s.colHead}>
              <span>Shared context</span>
              <span className={s.count}>{facts.length} fact{facts.length === 1 ? "" : "s"}</span>
            </header>
            <ol ref={ctxRef} aria-label="Shared context entries" tabIndex={0}>
              {facts.map(({ f: [key, value, src], by, n }) => (
                <li key={`${n}-${key}`}>
                  <code>{key}</code>
                  <span className={s.by} title={AG[by].name}>{AG[by].mono}</span>
                  <span className={s.val}>
                    <Rich text={value} sources={o.sources} />
                  </span>
                  <span className={s.cites}>
                    {src.split(" ").map((x) => (
                      <Cite key={x} id={x} sources={o.sources} />
                    ))}
                  </span>
                </li>
              ))}
              {facts.length === 0 && <li className={s.empty}>Empty. Agents write facts here, each with its source.</li>}
            </ol>
          </div>
          <div className={s.guards}>
            <header className={s.colHead}>
              <span>Guardrails</span>
            </header>
            <ul>
              {guardItems.map((g) => (
                <li key={g.label} data-tone={g.on ? g.tone : "idle"} data-on={g.on ? "" : undefined}>
                  <i aria-hidden="true" />
                  <b>{g.label}</b>
                  <span>{g.detail}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
      <p className={d.sr}>Select an agent to see only its tool calls. When the run reaches the approval gate, approve the draft or request changes.</p>
    </DemoFrame>
  );
}
