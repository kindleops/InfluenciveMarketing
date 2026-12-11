"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useSimulation, type Step } from "../sim";
import { DemoFrame, EventLog, Segmented, Status, Tabs, type LogItem, type Tone } from "../ui";
import d from "../demo.module.css";
import s from "./workflow.module.css";

/*
 * Business automation: one inquiry, eight connected stages.
 *
 * A node canvas on a fixed coordinate system (SVG wires under HTML nodes,
 * both placed in the same units, so wires meet nodes at every width; a
 * vertical pipeline on phones). The scenario changes the inquiry, and the
 * run follows from it: a duplicate takes the merge branch, a large deal
 * goes to a senior owner and waits for a person, an enrichment outage is
 * retried with backoff. Every input is the previous stage's output, every
 * duration in the log adds up to the run total, and the reply is a draft
 * queued for a person, never sent.
 */

type Sc = "new" | "returning" | "large" | "outage";
type Id = "trigger" | "validate" | "dedupe" | "crm" | "merge" | "enrich" | "classify" | "route" | "assign" | "senior" | "approval" | "draft" | "followup" | "analytics" | "done";
type Kind = "trigger" | "stage" | "cond" | "branch" | "person" | "end";
type L = "h" | "v";
type Pt = [number, number];

const SCENARIOS: { id: Sc; label: string }[] = [
  { id: "new", label: "New inquiry" },
  { id: "returning", label: "Returning customer" },
  { id: "large", label: "Large deal" },
  { id: "outage", label: "Enrichment outage" },
];

/* ---- The graph ----------------------------------------------------------- */

const N: Record<Id, { kind: Kind; tag: string; title: string; meta: string; sys?: string; h: Pt; v: Pt; logic: string }> = {
  trigger: { kind: "trigger", tag: "Trigger", title: "Inquiry received", meta: "POST /hooks/inquiry", sys: "Web form", h: [7.5, 20], v: [28, 10], logic: "// Worker route: accept fast, process async\nPOST /hooks/inquiry  →  202 Accepted\nawait queue.send({ inquiryId, body })" },
  validate: { kind: "stage", tag: "Stage 1", title: "Validate inquiry", meta: "schema · spam · consent", h: [23, 20], v: [28, 34], logic: "const inq = InquirySchema.parse(body);\nif (spamScore(inq) > 0.8) return quarantine(inq);\nif (!inq.consent) return reject(\"no consent\");" },
  dedupe: { kind: "cond", tag: "If", title: "Known contact?", meta: "match score ≥ 0.90", h: [38.5, 20], v: [28, 58], logic: "const m = await crm.findContact({ email, domain });\nreturn m && m.score >= 0.9 ? \"merge\" : \"create\";" },
  crm: { kind: "stage", tag: "Stage 2", title: "Create CRM record", meta: "contact + company", sys: "CRM", h: [54, 20], v: [28, 82], logic: "crm.contacts.create(data, {\n  idempotencyKey: inquiryId, // a replay never duplicates\n});" },
  merge: { kind: "branch", tag: "Stage 2 · branch", title: "Merge into contact", meta: "keep history", sys: "CRM", h: [54, 6.5], v: [76, 82], logic: "crm.contacts.merge(match.id, data, {\n  keepHistory: true,\n  fields: [\"phone\", \"last_inquiry_at\"],\n});" },
  enrich: { kind: "stage", tag: "Stage 3", title: "Enrich company", meta: "retry ×3 with backoff", sys: "Enrichment API", h: [70.5, 20], v: [28, 106], logic: "await retry(() => enrichment.company(domain), {\n  attempts: 3,\n  backoffMs: [500, 1000],\n  retryOn: [429, 502, 503, 504],\n});" },
  classify: { kind: "stage", tag: "Stage 4", title: "Classify opportunity", meta: "rules, then a model", h: [88, 20], v: [28, 130], logic: "const opp = OpportunitySchema.parse(\n  await classify(inquiry, company),\n); // invalid output stops the run" },
  route: { kind: "cond", tag: "If", title: "Deal ≥ $50k?", meta: "estimated value", h: [88, 37], v: [28, 154], logic: "return opp.estValue >= 50_000\n  ? \"senior\"   // senior owner + approval\n  : \"standard\";" },
  assign: { kind: "stage", tag: "Stage 5", title: "Assign owner", meta: "account owner or round-robin", h: [71, 37], v: [28, 178], logic: "const owner = contact.ownerId\n  ?? roundRobin(\"operations\", { maxOpen: 6 });" },
  senior: { kind: "branch", tag: "Stage 5 · branch", title: "Senior owner", meta: "enterprise pod", h: [88, 50], v: [76, 178], logic: "const owner = pick(pool(\"enterprise\"));\nawait approvals.request(runId, \"sales-lead\");" },
  approval: { kind: "person", tag: "Person", title: "Sales lead approval", meta: "human gate", h: [71, 50], v: [76, 202], logic: "// The run pauses here until a person decides.\nconst d = await approvals.wait(runId);\nif (d.decision !== \"approved\") return reroute();" },
  draft: { kind: "stage", tag: "Stage 6", title: "Draft response", meta: "queued for review", sys: "Mail drafts", h: [53.5, 37], v: [28, 226], logic: "await drafts.create({ to, subject, body,\n  status: \"awaiting_review\", // never sent automatically\n  reviewer: owner.id });" },
  followup: { kind: "stage", tag: "Stage 7", title: "Schedule follow-up", meta: "owner's calendar", sys: "Calendar", h: [36, 37], v: [28, 250], logic: "calendar.createTask({ owner,\n  due: addBusinessDays(now, opp.slaDays),\n  type: \"call_prep\" });" },
  analytics: { kind: "stage", tag: "Stage 8", title: "Update analytics", meta: "run + stage timings", sys: "Analytics", h: [19, 37], v: [28, 274], logic: "analytics.track(\"inquiry_processed\", {\n  runId, stageMs, branches, retries,\n});" },
  done: { kind: "end", tag: "End", title: "Run complete", meta: "pending", h: [19, 50], v: [28, 297], logic: "run.complete({ status: \"succeeded\" });" },
};
const IDS = Object.keys(N) as Id[];
const DIM: Record<L, Pt> = { h: [100, 56], v: [100, 308] };
const SIZE: Record<L, { box: Pt; small: Pt }> = { h: { box: [13.4, 8], small: [12, 7.2] }, v: { box: [40, 18], small: [34, 15.5] } };
const sizeOf = (id: Id, l: L) => (N[id].kind === "cond" || N[id].kind === "end" ? SIZE[l].small : SIZE[l].box);

type Edge = { a: Id; b: Id; lab?: [string, number, number, "start" | "middle" | "end", number, number] };
const EDGES: Edge[] = [
  { a: "trigger", b: "validate" },
  { a: "validate", b: "dedupe" },
  { a: "dedupe", b: "crm", lab: ["new", 45.9, 18.6, "middle", 31, 71] },
  { a: "dedupe", b: "merge", lab: ["match", 45.2, 11, "end", 47.5, 63] },
  { a: "crm", b: "enrich" },
  { a: "merge", b: "enrich" },
  { a: "enrich", b: "classify" },
  { a: "classify", b: "route" },
  { a: "route", b: "assign", lab: ["<50k", 79.85, 35.6, "middle", 31, 166.5] },
  { a: "route", b: "senior", lab: ["≥50k", 89.2, 44, "start", 47.5, 159] },
  { a: "senior", b: "approval" },
  { a: "assign", b: "draft" },
  { a: "approval", b: "draft" },
  { a: "draft", b: "followup" },
  { a: "followup", b: "analytics" },
  { a: "analytics", b: "done" },
];

const r2 = (n: number) => Math.round(n * 100) / 100;
function wire(a: Id, b: Id, l: L) {
  const [ax, ay] = N[a][l];
  const [bx, by] = N[b][l];
  const [aw, ah] = sizeOf(a, l);
  const [bw, bh] = sizeOf(b, l);
  if (Math.abs(ax - bx) < 1) {
    const dir = Math.sign(by - ay);
    const y0 = ay + (dir * ah) / 2;
    const y1 = by - (dir * bh) / 2;
    const k = Math.max(Math.abs(y1 - y0) / 2, 2);
    return `M${r2(ax)} ${r2(y0)} C${r2(ax)} ${r2(y0 + dir * k)} ${r2(bx)} ${r2(y1 - dir * k)} ${r2(bx)} ${r2(y1)}`;
  }
  const dir = Math.sign(bx - ax);
  const x0 = ax + (dir * aw) / 2;
  const x1 = bx - (dir * bw) / 2;
  const k = Math.max(Math.abs(x1 - x0) / 2, 3);
  return `M${r2(x0)} ${r2(ay)} C${r2(x0 + dir * k)} ${r2(ay)} ${r2(x1 - dir * k)} ${r2(by)} ${r2(x1)} ${r2(by)}`;
}
// The retry loop drawn on the enrichment node: under it on the canvas, beside it on phones.
const LOOP: Record<L, { d: string; t: Pt }> = {
  h: { d: "M73.1 24 C73.1 31.4 67.9 31.4 67.9 24", t: [70.5, 32.6] },
  v: { d: "M8 102 C0.8 102 0.8 110 8 110", t: [0.6, 95.6] },
};

// The inbound message drops into the trigger (wide layout only; phones start at the trigger).
const INBOUND = "M7.5 12.6 L7.5 16";

/* ---- The four inquiries -------------------------------------------------- */

type Owner = { id: string; name: string; pod: string; how: string };
type Facts = {
  inq: string; name: string; email: string; company: string; domain: string; msg: string; band: string; topic: string;
  emp: number; industry: string; sites: number; value: number; intent: string; conf: number;
  owner: Owner; open: number; due: string; sla: number; contact: string; co: string; ms: number[];
};
const SC: Record<Sc, Facts> = {
  new: {
    inq: "inq_7Q2M", name: "Dana Reyes", email: "dana.reyes@northgate.example.com", company: "Northgate Facilities", domain: "northgate.example.com",
    msg: "We want to automate work-order intake across our 14 sites.", band: "20k-40k", topic: "automating work-order intake",
    emp: 240, industry: "Facilities management", sites: 14, value: 28000, intent: "new_project", conf: 0.86,
    owner: { id: "usr_priya", name: "Priya Nair", pod: "operations", how: "round_robin" }, open: 3, due: "2026-12-15 10:00", sla: 2,
    contact: "cnt_7F3A", co: "co_2291", ms: [18, 41, 63, 212, 486, 734, 9, 57, 1912, 148, 96],
  },
  returning: {
    inq: "inq_7Q2N", name: "Sam Okafor", email: "sam.okafor@harbortest.example.com", company: "Harbor Test Logistics", domain: "harbortest.example.com",
    msg: "Can we extend our dispatch workflow to two more warehouses?", band: "10k-20k", topic: "extending the dispatch workflow",
    emp: 410, industry: "Logistics", sites: 9, value: 18000, intent: "expansion", conf: 0.91,
    owner: { id: "usr_leo", name: "Leo Martins", pod: "operations", how: "account_owner" }, open: 4, due: "2026-12-15 11:30", sla: 2,
    contact: "cnt_0412", co: "co_0187", ms: [17, 39, 71, 188, 41, 702, 8, 44, 1764, 151, 92],
  },
  large: {
    inq: "inq_7Q2P", name: "Ines Varga", email: "ines.varga@fernhill.example.com", company: "Fernhill Cold Storage", domain: "fernhill.example.com",
    msg: "We need one intake and approval process for six regional sites.", band: "100k+", topic: "a single intake and approval process",
    emp: 1800, industry: "Cold-chain storage", sites: 31, value: 120000, intent: "new_project", conf: 0.88,
    owner: { id: "usr_marta", name: "Marta Alvarez", pod: "enterprise", how: "senior_pool" }, open: 2, due: "2026-12-14 09:30", sla: 1,
    contact: "cnt_7F3C", co: "co_2293", ms: [19, 44, 66, 231, 512, 811, 10, 61, 2104, 163, 101],
  },
  outage: {
    inq: "inq_7Q2R", name: "Ade Mensah", email: "ade.mensah@lindenrow.example.com", company: "Linden Row Clinics", domain: "lindenrow.example.com",
    msg: "We'd like booking inquiries routed to the right clinic automatically.", band: "20k-40k", topic: "routing booking inquiries",
    emp: 520, industry: "Healthcare clinics", sites: 22, value: 32000, intent: "new_project", conf: 0.84,
    owner: { id: "usr_theo", name: "Theo Lindqvist", pod: "operations", how: "round_robin" }, open: 2, due: "2026-12-15 14:00", sla: 2,
    contact: "cnt_7F3D", co: "co_2294", ms: [18, 42, 64, 207, 0, 748, 9, 55, 1887, 146, 99],
  },
};
const APPROVAL_MS = 192000;
const OUTAGE: Ev[] = [
  { text: "Enrichment API · attempt 1 → 503 Service Unavailable", ms: 412, tone: "err", call: 1 },
  { text: "Backoff before retry", ms: 500, tone: "warn" },
  { text: "Enrichment API · attempt 2 → 503 Service Unavailable", ms: 398, tone: "err", call: 2 },
  { text: "Backoff before retry", ms: 1000, tone: "warn" },
  { text: "Enrichment API · attempt 3 → 200 OK, company enriched", ms: 455, tone: "ok", call: 3 },
];

type Ev = { text: string; ms: number; tone?: Tone; call?: number };
type Hop = { id: Id; step: number; evs: Ev[]; out: Record<string, unknown>; res: string; flow: string };
type RHop = Hop & { from?: Id; start: number; ms: number; j: number; k: number; attempts: number; input: unknown };
type Run = { hops: RHop[]; total: number; retries: number; items: (LogItem & { hop: number; end: number })[]; facts: Facts };

const dur = (ms: number) => `${ms.toLocaleString("en-US")} ms`;
const stamp = (ms: number) => (ms < 60000 ? `+${(ms / 1000).toFixed(3)}s` : `+${Math.floor(ms / 60000)}m ${((ms % 60000) / 1000).toFixed(1)}s`);
const human = (ms: number) => (ms < 60000 ? `${(ms / 1000).toFixed(3)} s` : `${Math.floor(ms / 60000)}m ${((ms % 60000) / 1000).toFixed(1)}s`);
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

function build(sc: Sc): Run {
  const f = SC[sc];
  const dup = sc === "returning";
  const big = sc === "large";
  const first = f.name.split(" ")[0];
  const ownerFirst = f.owner.name.split(" ")[0];
  const one = (text: string, ms: number, tone: Tone = "ok"): Ev[] => [{ text, ms, tone }];
  const hops: Hop[] = [
    {
      id: "trigger", step: 0, flow: "", res: f.inq,
      evs: one(`Inquiry ${f.inq} received from the web form`, f.ms[0], "info"),
      out: { inquiry_id: f.inq, received_at: "2026-12-11T14:02:07.118Z", source: "web_form", contact: { name: f.name, email: f.email }, company: f.company, message: f.msg, budget_band: f.band, consent: true },
    },
    {
      id: "validate", step: 1, flow: "inquiry · 7 fields", res: "valid · spam 0.03",
      evs: one("Schema valid, spam score 0.03, consent recorded", f.ms[1]),
      out: { inquiry_id: f.inq, valid: true, checks: { schema: "pass", spam_score: 0.03, consent: "recorded" }, normalized: { email: f.email, domain: f.domain } },
    },
    {
      id: "dedupe", step: 2, flow: "email + domain", res: dup ? "match → merge" : "no match → create",
      evs: one(dup ? `Existing contact ${f.contact} matched on email (score 0.98)` : "No existing contact (best match 0.41 < 0.90)", f.ms[2], dup ? "info" : "ok"),
      out: dup ? { match: { contact_id: f.contact, score: 0.98, on: "email" }, branch: "merge" } : { match: null, best_score: 0.41, threshold: 0.9, branch: "create" },
    },
    dup
      ? {
          id: "merge", step: 3, flow: `merge into ${f.contact}`, res: "2 fields updated",
          evs: one(`Merged into ${f.contact}: 2 fields updated, history kept`, f.ms[3]),
          out: { contact_id: f.contact, company_id: f.co, merged: true, fields_updated: ["phone", "last_inquiry_at"], history_kept: true, owner_id: f.owner.id },
        }
      : {
          id: "crm", step: 3, flow: "branch = create", res: f.contact,
          evs: one(`Contact ${f.contact} and company ${f.co} created`, f.ms[3]),
          out: { contact_id: f.contact, company_id: f.co, created: true, idempotency_key: f.inq },
        },
    {
      id: "enrich", step: 4, flow: `domain ${f.domain}`, res: dup ? "from cache" : `${f.emp.toLocaleString("en-US")} employees`,
      evs: sc === "outage" ? OUTAGE : one(dup ? "Company profile served from cache (9 days old)" : `Company enriched: ${f.emp.toLocaleString("en-US")} employees, ${f.sites} sites`, f.ms[4]),
      out: {
        company_id: f.co, domain: f.domain, employees: f.emp, industry: f.industry, sites: f.sites, source: dup ? "cache" : "enrichment_api", degraded: false,
        ...(sc === "outage" && { attempts: OUTAGE.filter((e) => e.call).map((e) => ({ n: e.call, status: e.tone === "ok" ? 200 : 503, ms: e.ms })), backoff_ms: [500, 1000] }),
      },
    },
    {
      id: "classify", step: 5, flow: "contact + company profile", res: `${f.intent} · ${usd(f.value)}`,
      evs: one(`Classified ${f.intent}, est. ${usd(f.value)}, confidence ${f.conf}`, f.ms[5]),
      out: { intent: f.intent, service: "workflow_automation", est_value: f.value, currency: "USD", confidence: f.conf, sla_days: f.sla, schema: "OpportunitySchema@3" },
    },
    {
      id: "route", step: 6, flow: `est_value ${f.value}`, res: big ? "yes → senior" : "no → standard",
      evs: one(big ? `${usd(f.value)} ≥ $50,000: senior owner and approval` : `${usd(f.value)} < $50,000: standard routing`, f.ms[6], big ? "info" : "ok"),
      out: { rule: "est_value >= 50000", est_value: f.value, result: big, branch: big ? "senior" : "standard" },
    },
    ...(big
      ? ([
          {
            id: "senior", step: 7, flow: "branch = senior", res: f.owner.name,
            evs: one(`${f.owner.name} proposed from the enterprise pod; approval requested`, f.ms[7], "info"),
            out: { proposed_owner: { id: f.owner.id, name: f.owner.name, pod: f.owner.pod }, requires_approval: true, approver: "usr_jonah" },
          },
          {
            id: "approval", step: 7, flow: "approval request", res: "approved",
            evs: one("Approved by Jonah Brandt (sales lead) after 3m 12s", APPROVAL_MS, "info"),
            out: { decision: "approved", by: "Jonah Brandt", role: "sales_lead", waited_ms: APPROVAL_MS, owner: { id: f.owner.id, name: f.owner.name }, note: "Call within 1 business day" },
          },
        ] as Hop[])
      : ([
          {
            id: "assign", step: 7, flow: "branch = standard", res: f.owner.name,
            evs: one(dup ? `Kept account owner ${f.owner.name}` : `Assigned to ${f.owner.name} (round-robin, ${f.open} open)`, f.ms[7]),
            out: { owner: { id: f.owner.id, name: f.owner.name, pod: f.owner.pod }, method: f.owner.how, open_inquiries: f.open },
          },
        ] as Hop[])),
    {
      id: "draft", step: 8, flow: "owner + full context", res: "awaiting review",
      evs: one(`Reply drafted and queued for ${ownerFirst}'s review (not sent)`, f.ms[8]),
      out: { draft_id: "drf_51C0", status: "awaiting_review", sent: false, reviewer: f.owner.id, to: f.email, subject: `Re: ${f.topic}`, preview: `Hi ${first}, thanks for getting in touch about ${f.topic}. ${ownerFirst} will…` },
    },
    {
      id: "followup", step: 9, flow: "draft_id + owner", res: f.due.slice(5),
      evs: one(`Follow-up task for ${ownerFirst}: ${f.due} (SLA ${f.sla} business day${f.sla > 1 ? "s" : ""})`, f.ms[9]),
      out: { task_id: "tsk_88D1", owner: f.owner.id, due: f.due, type: "call_prep", sla_business_days: f.sla, linked: { contact: f.contact, draft: "drf_51C0" } },
    },
  ];
  // Timings first, so analytics and the summary report the run they belong to.
  const timed = hops.map((h) => ({ ...h, ms: h.evs.reduce((a, e) => a + e.ms, 0) }));
  const analyticsMs = f.ms[10];
  const preTotal = timed.reduce((a, h) => a + h.ms, 0);
  const total = preTotal + analyticsMs;
  const retries = sc === "outage" ? 2 : 0;
  const stageMs = Object.fromEntries([...timed.map((h) => [h.id, h.ms]), ["analytics", analyticsMs]]);
  const branches = { dedupe: dup ? "merge" : "create", route: big ? "senior" : "standard" };
  const all: Hop[] = [
    ...hops,
    {
      id: "analytics", step: 10, flow: "run summary", res: "event recorded",
      evs: one("inquiry_processed recorded with stage timings", analyticsMs),
      out: { event: "inquiry_processed", run_id: "run_3C9E", stage_ms: stageMs, total_ms: total, retries, branches },
    },
    { id: "done", step: 10, flow: "", res: dur(total), evs: one(`Run complete · total ${dur(total)}`, 0), out: { run_id: "run_3C9E", status: "succeeded", total_ms: total, stages: hops.length + 1, retries, reply: "draft awaiting review" } },
  ];
  let t = 0;
  const items: Run["items"] = [];
  const rh: RHop[] = all.map((h, n) => {
    const start = t;
    const ms = h.evs.reduce((a, e) => a + e.ms, 0);
    let c = 0;
    h.evs.forEach((e) => {
      c += e.ms;
      items.push({ t: stamp(t), text: e.text, tone: e.tone, meta: dur(e.ms), hop: n, end: ms ? c / ms : 1 });
      t += e.ms;
    });
    const same = all.filter((x) => x.step === h.step);
    return { ...h, from: all[n - 1]?.id, start, ms, j: same.indexOf(h), k: same.length, attempts: h.evs.filter((e) => e.call).length || 1, input: n === 0 ? { method: "POST", path: "/hooks/inquiry", body: { name: f.name, email: f.email, company: f.company, message: f.msg, budget_band: f.band, consent: true } } : all[n - 1].out };
  });
  return { hops: rh, total: t, retries, items, facts: f };
}
const RUNS: Record<Sc, Run> = { new: build("new"), returning: build("returning"), large: build("large"), outage: build("outage") };

const LABELS = ["Receive the inquiry", "Validate it", "Check for a duplicate", "Write the CRM record", "Enrich the company", "Classify the opportunity", "Check the deal size", "Assign an owner", "Draft a response", "Schedule the follow-up", "Update analytics"];
const BASE = [1700, 2000, 1900, 2300, 2400, 2500, 1900, 2400, 2700, 2100, 3000];
const STEPS = Object.fromEntries(
  SCENARIOS.map(({ id }) => [id, LABELS.map((label, i) => ({ id: `s${i}`, label, ms: id === "outage" && i === 4 ? 6200 : id === "large" && i === 7 ? 4600 : BASE[i] }))]),
) as Record<Sc, Step[]>;

/* ---- Run state at a point in the sequence -------------------------------- */

const TRAVEL = 0.3; // share of a hop spent on the wire
const DONE_AT = 0.92; // share at which the stage reports done
type State = "idle" | "next" | "run" | "retry" | "wait" | "done" | "skip";
type View = { state: State; f: number; line: string; hop?: RHop };

const localQ = (h: RHop, i: number, p: number) => (h.step < i ? 1 : h.step > i ? -1 : p * h.k - h.j < 0 ? -1 : Math.min(1, p * h.k - h.j));
const proc = (q: number) => Math.max(0, Math.min(1, (q - TRAVEL) / (DONE_AT - TRAVEL)));

function evAt(h: RHop, f: number) {
  let c = 0;
  for (let e = 0; e < h.evs.length; e++) {
    const w = h.evs[e].ms / h.ms;
    if (f < c + w || e === h.evs.length - 1) return { e, ev: h.evs[e], within: w ? (f - c) / w : 1 };
    c += w;
  }
  return { e: 0, ev: h.evs[0], within: 0 };
}

function viewOf(run: Run, id: Id, i: number, p: number): View {
  const h = run.hops.find((x) => x.id === id);
  if (!h) {
    const decider = id === "crm" || id === "merge" ? "dedupe" : "route";
    const dq = localQ(run.hops.find((x) => x.id === decider)!, i, p);
    return { state: dq >= DONE_AT ? "skip" : "idle", f: 0, line: dq >= DONE_AT ? "skipped" : N[id].meta };
  }
  const q = localQ(h, i, p);
  if (q < 0) return { state: "idle", f: 0, line: N[id].meta, hop: h };
  if (q >= DONE_AT) return { state: "done", f: 1, line: h.res, hop: h };
  if (h.from && q < TRAVEL) return { state: "next", f: 0, line: "receiving…", hop: h };
  const f = proc(q);
  if (id === "approval") return { state: "wait", f, line: "waiting for a person", hop: h };
  if (h.evs.length > 1) {
    const { ev, e } = evAt(h, f);
    if (!ev.call) return { state: "retry", f, line: `503 · backoff ${ev.ms} ms`, hop: h };
    return { state: e > 0 ? "retry" : "run", f, line: `attempt ${ev.call}/3 · calling`, hop: h };
  }
  return { state: "run", f, line: id === "trigger" ? "accepted · 202" : "processing…", hop: h };
}

/* ---- Component ----------------------------------------------------------- */

type Pane = "inspect" | "log";
type Data = "output" | "input" | "logic";

const pct = (n: number, of: number) => `${r2((n / of) * 100)}%`;
function placement(id: Id): CSSProperties {
  const out: Record<string, string> = {};
  (["h", "v"] as L[]).forEach((l) => {
    const [x, y] = N[id][l];
    const [w, h] = sizeOf(id, l);
    const [W, H] = DIM[l];
    out[`--${l}l`] = pct(x - w / 2, W);
    out[`--${l}t`] = pct(y - h / 2, H);
    out[`--${l}w`] = pct(w, W);
    out[`--${l}h`] = pct(h, H);
  });
  return out as CSSProperties;
}

const STATE_TEXT: Record<State, string> = { idle: "Waiting", next: "Receiving", run: "Running", retry: "Retrying", wait: "Waiting for a person", done: "Done", skip: "Skipped" };
const STATE_TONE: Record<State, Tone> = { idle: "idle", next: "run", run: "run", retry: "warn", wait: "info", done: "ok", skip: "idle" };

export default function WorkflowEngine() {
  const [sc, setSc] = useState<Sc>("new");
  const sim = useSimulation(STEPS[sc]);
  const [pick, setPick] = useState<Id | null>(null);
  const [pane, setPane] = useState<Pane>("inspect");
  const [data, setData] = useState<Data>("output");
  const scroller = useRef<HTMLDivElement>(null);

  const run = RUNS[sc];
  const i = sim.index;
  const p = sim.progress;
  const views = Object.fromEntries(IDS.map((id) => [id, viewOf(run, id, i, p)])) as Record<Id, View>;

  // The stage in focus: the latest one the run has reached.
  const reachedHops = run.hops.filter((h) => localQ(h, i, p) >= 0);
  const cur = reachedHops[reachedHops.length - 1] ?? run.hops[0];
  const curQ = localQ(cur, i, p);
  const focus = cur.id;
  const shownId = pick ?? focus;
  const sel = views[shownId];

  // Packet: on the incoming wire while travelling, round the retry loop during a backoff.
  let packet: { key: string; t: number } | null = null;
  if (!sim.reduced && curQ >= 0 && curQ < DONE_AT) {
    if (curQ < TRAVEL) packet = { key: cur.from ? `${cur.from}-${cur.id}` : "in", t: curQ / TRAVEL };
    else if (cur.evs.length > 1) {
      const a = evAt(cur, proc(curQ));
      if (!a.ev.call) packet = { key: "loop", t: a.within };
    }
  }
  const edgeState = (e: Edge) => {
    const h = run.hops.find((x) => x.id === e.b && x.from === e.a);
    if (!h) return views[e.b].state === "skip" || views[e.a].state === "skip" ? "skip" : "idle";
    const q = localQ(h, i, p);
    return q < 0 ? "idle" : q < TRAVEL ? "active" : "taken";
  };
  const enrichView = views.enrich;
  const loopOn = sc === "outage";
  const loopState = !loopOn ? "off" : packet?.key === "loop" ? "active" : enrichView.state === "done" ? "taken" : "idle";

  const shownLog = run.items.filter((it) => {
    const h = run.hops[it.hop];
    const q = localQ(h, i, p);
    return q >= DONE_AT || (h.evs.length > 1 && q >= TRAVEL && proc(q) >= it.end - 1e-9);
  }).length;
  const finished = views.done.state === "done";
  const elapsed = run.hops.reduce((a, h) => {
    const q = localQ(h, i, p);
    return a + (q >= DONE_AT ? h.ms : q > TRAVEL ? Math.round(h.ms * proc(q)) : 0);
  }, 0);

  useEffect(() => {
    const el = scroller.current;
    if (!el || el.scrollHeight <= el.clientHeight + 4) return;
    const y = (N[focus].v[1] / DIM.v[1]) * el.scrollHeight;
    el.scrollTo({ top: Math.max(0, y - el.clientHeight / 2), behavior: sim.reduced ? "auto" : "smooth" });
  }, [focus, sim.reduced]);

  const choose = (v: Sc) => {
    setSc(v);
    if (sim.reduced) sim.go(LABELS.length - 1);
    else sim.replay();
  };

  const status = sim.playing ? `Running · ${N[focus].title}` : finished ? `Completed in ${human(run.total)}` : `Paused · step ${i + 1} of ${LABELS.length}`;
  const tone: Tone = sim.playing ? "run" : finished ? "ok" : "idle";

  const hud = finished
    ? { tone: "ok" as Tone, text: `Run complete · ${run.hops.length - 1} stages · ${dur(run.total)}` }
    : views[focus].state === "next"
      ? { tone: "run" as Tone, text: `${N[cur.from!].title} → ${N[focus].title} · ${cur.flow}` }
      : { tone: STATE_TONE[views[focus].state], text: `${N[focus].title} · ${views[focus].line}` };

  const svg = (l: L) => (
    <svg className={s[`svg${l.toUpperCase()}`]} viewBox={`0 0 ${DIM[l][0]} ${DIM[l][1]}`} aria-hidden="true">
      {EDGES.map((e) => (
        <path key={e.a + e.b} className={s.wire} d={wire(e.a, e.b, l)} data-state={edgeState(e)} />
      ))}
      {l === "h" && <path className={s.wire} d={INBOUND} data-state={views.trigger.state === "idle" ? "idle" : "taken"} data-loop="" />}
      {loopOn && <path className={s.wire} d={LOOP[l].d} data-state={loopState} data-loop="" />}
      {loopOn && (
        <text className={s.lab} x={LOOP[l].t[0]} y={LOOP[l].t[1]} textAnchor={l === "h" ? "middle" : "start"} data-tone={loopState === "idle" ? undefined : "warn"}>
          retry
        </text>
      )}
      {EDGES.map((e) =>
        e.lab ? (
          <text key={`l${e.a}${e.b}`} className={s.lab} x={l === "h" ? e.lab[1] : e.lab[4]} y={l === "h" ? e.lab[2] : e.lab[5]} textAnchor={l === "h" ? e.lab[3] : "start"} data-on={edgeState(e) === "taken" || edgeState(e) === "active" ? "" : undefined}>
            {e.lab[0]}
          </text>
        ) : null,
      )}
      {packet && !(packet.key === "in" && l === "v") && (
        <g key={packet.key} className={s.packet}>
          {(() => {
            const dd = packet.key === "loop" ? LOOP[l].d : packet.key === "in" ? INBOUND : wire(packet.key.split("-")[0] as Id, packet.key.split("-")[1] as Id, l);
            const sPos = packet.t * 104 - 4;
            return (
              <>
                <path d={dd} pathLength={100} className={s.trail} strokeDasharray="18 300" strokeDashoffset={-(sPos + 4 - 18)} />
                <path d={dd} pathLength={100} className={s.head} strokeDasharray="0.1 300" strokeDashoffset={-(sPos + 3)} />
              </>
            );
          })()}
        </g>
      )}
    </svg>
  );

  const selHop = sel.hop;
  const selQ = selHop ? localQ(selHop, i, p) : -1;
  const reachedSel = !!selHop && selQ >= DONE_AT;
  const live = !!selHop && !reachedSel && selQ >= TRAVEL ? evAt(selHop, proc(selQ)) : null;
  const liveAttempts = live && selHop!.evs.length > 1 ? selHop!.evs.slice(0, live.e).filter((e) => e.call) : [];
  const json = (o: unknown) => JSON.stringify(o, null, 2);
  const skipWhy =
    shownId === "crm" ? "The duplicate check matched an existing contact, so the run merged instead of creating a record."
    : shownId === "merge" ? "No existing contact matched (best score 0.41, needs 0.90), so the run created a new record."
    : shownId === "assign" ? `The estimated value (${usd(run.facts.value)}) met the $50,000 rule, so the senior branch ran.`
    : `The estimated value (${usd(run.facts.value)}) is under $50,000, so the standard branch ran.`;
  const body =
    data === "logic" ? N[shownId].logic
    : !selHop ? `// ${sel.state === "skip" ? "Skipped in this run" : "Not decided yet"}`
    : !reachedSel
      ? selQ < 0
        ? "// Not reached yet in this run"
        : liveAttempts.length
          ? json({ status: "retrying", attempts: liveAttempts.map((e) => ({ n: e.call, status: 503, ms: e.ms })), next: live!.ev.call ? `attempt ${live!.ev.call} in flight` : `retry in ${live!.ev.ms} ms` })
          : "// Running: the output appears when the stage completes"
    : json(data === "output" ? selHop.out : selHop.input);

  const segs = run.hops.filter((h) => h.ms > 0);
  const rest = segs.reduce((a, h) => a + (h.id === "approval" ? 0 : h.ms), 0);

  return (
    <DemoFrame
      label="Business automation demonstration: one customer inquiry running through an eight-stage workflow"
      title="inquiry-intake"
      path={["workflows", `run_3C9E`]}
      status={status}
      tone={tone}
      sim={sim}
      toolbar={
        <>
          <span className={s.tbLabel}>Inquiry</span>
          <Segmented label="Example inquiry" options={SCENARIOS} value={sc} onChange={choose} />
          <button type="button" className={`${d.btn} ${s.send}`} data-primary="" onClick={() => (sim.reduced ? sim.go(LABELS.length - 1) : sim.replay())}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M2 8h10M8 4l4 4-4 4" />
            </svg>
            Send inquiry
          </button>
        </>
      }
    >
      <div className={s.grid}>
        <div className={s.canvasCol}>
          <div className={s.hud} data-tone={hud.tone}>
            <i aria-hidden="true" />
            <span>{hud.text}</span>
            <ul className={s.legend} aria-hidden="true">
              <li data-tone="ok">done</li>
              <li data-tone="run">running</li>
              <li data-tone="warn">retry</li>
              <li data-tone="idle">skipped</li>
            </ul>
          </div>
          <div className={s.scroller} ref={scroller}>
            <div className={s.stage} role="group" aria-label={`Workflow canvas: ${run.hops.map((h) => N[h.id].title).join(", then ")}`}>
              <div className={s.inbound} data-on={views.trigger.state !== "done" ? "" : undefined} aria-hidden="true">
                <span className={s.inTag}>Inbound · web form · 14:02:07</span>
                <b>
                  {run.facts.name} · {run.facts.company}
                </b>
                <span className={s.inMail}>{run.facts.email}</span>
                <span className={s.inMsg}>“{run.facts.msg}”</span>
              </div>
              {svg("h")}
              {svg("v")}
              {IDS.map((id) => {
                const v = views[id];
                const n = N[id];
                return (
                  <button
                    key={id}
                    type="button"
                    className={s.node}
                    data-kind={n.kind}
                    data-state={v.state}
                    aria-pressed={shownId === id && pick === id}
                    data-sel={shownId === id ? "" : undefined}
                    aria-label={`${n.title}: ${STATE_TEXT[v.state]}${v.state === "done" ? `, ${v.line}` : ""}. Inspect`}
                    onClick={() => {
                      setPick(id);
                      setPane("inspect");
                    }}
                    style={{ ...placement(id), "--f": v.f } as CSSProperties}
                  >
                    {n.sys && <span className={s.sys}>{n.sys}</span>}
                    <span className={s.tag}>
                      {n.tag}
                      {v.state === "done" && v.hop && v.hop.ms > 0 && <em>{v.hop.attempts > 1 ? `${v.hop.attempts}× · ` : ""}{dur(v.hop.ms)}</em>}
                    </span>
                    <b className={s.title}>{n.title}</b>
                    <span className={s.line}>{id === "done" && v.state === "done" ? `total ${dur(run.total)}` : v.line}</span>
                    <i className={s.bar} aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
          <div className={s.gantt}>
            <div className={s.ganttHead}>
              <span>Run timeline</span>
              <b>
                {dur(finished ? run.total : elapsed)} <small>of {dur(run.total)}</small>
              </b>
            </div>
            <div className={s.track} aria-hidden="true">
              {segs.map((h) => {
                const v = views[h.id];
                return (
                  <span
                    key={h.id}
                    title={`${N[h.id].title} · ${dur(h.ms)}`}
                    data-state={v.state === "done" ? "done" : v.state === "idle" ? "idle" : "run"}
                    data-tone={h.id === "approval" ? "info" : h.attempts > 1 ? "warn" : "ok"}
                    data-break={h.id === "approval" ? "" : undefined}
                    style={{ "--g": h.id === "approval" ? Math.min(h.ms, rest * 0.45) : h.ms, "--f": v.f } as CSSProperties}
                  />
                );
              })}
            </div>
            {sc === "large" && <p className={s.ganttNote}>Approval wait shortened on the timeline (3m 12s, not to scale).</p>}
          </div>
        </div>

        <aside className={s.side} aria-label="Stage inspector and run log">
          <Tabs<Pane>
            label="Inspector views"
            tabs={[
              { id: "inspect", label: "Inspect stage" },
              { id: "log", label: "Run log", badge: shownLog || undefined },
            ]}
            value={pane}
            onChange={setPane}
          />
          <div className={s.sideBody} role="tabpanel" aria-label={pane === "inspect" ? "Inspect stage" : "Run log"}>
            {pane === "inspect" ? (
              <div className={s.insp}>
                <div className={s.inspHead}>
                  <span className={s.inspTag} data-kind={N[shownId].kind}>
                    {N[shownId].tag}
                  </span>
                  <h4>{N[shownId].title}</h4>
                  <Status tone={STATE_TONE[sel.state]}>{STATE_TEXT[sel.state]}</Status>
                </div>
                <dl className={s.facts}>
                  <div>
                    <dt>System</dt>
                    <dd>{N[shownId].sys ?? (N[shownId].kind === "person" ? "Approvals" : "Workflow engine")}</dd>
                  </div>
                  <div>
                    <dt>Started</dt>
                    <dd>{selHop && selQ >= 0 ? stamp(selHop.start) : "—"}</dd>
                  </div>
                  <div>
                    <dt>{shownId === "done" ? "Run total" : "Duration"}</dt>
                    <dd>{reachedSel ? dur(shownId === "done" ? run.total : selHop!.ms) : live ? `${dur(Math.round(selHop!.ms * proc(selQ)))}…` : "—"}</dd>
                  </div>
                  <div>
                    <dt>Attempts</dt>
                    <dd data-tone={(reachedSel && selHop!.attempts > 1) || liveAttempts.length ? "warn" : undefined}>{reachedSel ? `${selHop!.attempts}${selHop!.attempts > 1 ? " (2 × 503)" : ""}` : live ? (selHop!.evs.length > 1 ? `${live.ev.call ?? liveAttempts.length} of 3` : "1") : "—"}</dd>
                  </div>
                </dl>
                {sel.state === "skip" && <p className={s.note}>{skipWhy}</p>}
                <Tabs<Data>
                  size="sm"
                  label="Stage data"
                  tabs={[
                    { id: "output", label: "Output" },
                    { id: "input", label: "Input" },
                    { id: "logic", label: "Logic" },
                  ]}
                  value={data}
                  onChange={setData}
                />
                <pre className={s.json} tabIndex={0} aria-label={`${N[shownId].title} ${data}`}>
                  <code>{body}</code>
                </pre>
                <div className={s.inspFoot}>
                  {pick ? (
                    <button type="button" className={d.btn} onClick={() => setPick(null)}>
                      Follow the run
                    </button>
                  ) : (
                    <span>Following the run · select any node</span>
                  )}
                  {selHop && selHop.step !== i && (
                    <button type="button" className={d.btn} onClick={() => sim.go(selHop.step)}>
                      Jump to this stage
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className={s.logWrap}>
                <div className={s.logScroll}>
                  <EventLog label="Run log" items={run.items} shown={shownLog} />
                </div>
                <p className={s.sum}>
                  {run.items.length} events · durations sum to <b>{dur(run.total)}</b>
                  {run.retries ? ` · ${run.retries} retries` : ""}
                </p>
              </div>
            )}
          </div>
        </aside>
      </div>
      <p className={d.sr}>
        Each node is a button that opens its input, output, logic, duration and attempts in the inspector. The run log lists every event with its start time and duration.
      </p>
    </DemoFrame>
  );
}
