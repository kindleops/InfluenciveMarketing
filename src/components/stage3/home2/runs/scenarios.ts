import type { LogoSlug } from "@/content/logos";

/*
 * Four illustrative runs, one per department. Every company, person, address,
 * id, amount and time below is invented for the demonstration (fictional
 * names, .example domains). Nothing here is connected to a real system.
 *
 * A run is a list of stages. Each stage names the agent doing the work, the
 * information that moves between systems while it happens (moves), what the
 * visitor sees (scene) and what an engineer would inspect (insp).
 */

export type NodeRole = "src" | "person" | "agent" | "tool";
export type RunNode = { id: string; name: string; short?: string; sub?: string; logo?: LogoSlug; mono?: string; initials?: string };
export type MoveKind = "rec" | "doc" | "call" | "msg" | "ok" | "warn";
/** Information travelling between two nodes. `w` is its window inside the stage (0..1). */
export type Move = { from: string; to: string; label: string; kind: MoveKind; w?: [number, number] };

export type Field = [string, string];
export type Seg = string | { cite: number };

export type Scene =
  | { kind: "event"; source: string; logo?: LogoSlug; mono?: string; ref: string; fields: Field[]; message: string; foot: string }
  | { kind: "classify"; rows: { k: string; v: string; c: number }[]; route: string }
  | { kind: "research"; rows: { logo?: LogoSlug; mono?: string; app: string; t: string; f: string }[] }
  | {
      kind: "decide";
      rules?: { t: string; v: string; ok: boolean }[];
      match?: { cols: string[]; rows: string[][]; flag: [number, number][] };
      drivers?: { k: string; v: number }[];
      driversNote?: string;
      verdict: string;
      tone?: "ok" | "warn";
      action: string;
      why: string;
    }
  | { kind: "call"; tool: string; logo?: LogoSlug; mono?: string; method: string; action: string; fields: Field[]; code: string; status: string; result: string; ms: number }
  | { kind: "draft"; doc: "email" | "brief"; head: Field[]; body: Seg[]; cites: string[]; checks: string[]; flag?: number }
  | { kind: "approve"; ask: string; detail: string[]; person: string; initials: string; wait: number; result: string }
  | { kind: "review"; claim: string; note: string; fix: string; from: string; to: string }
  | { kind: "send"; msgs: { logo?: LogoSlug; mono?: string; app: string; to: string; t: string; meta: string }[] }
  | { kind: "update"; records: { logo?: LogoSlug; mono?: string; app: string; t: string; id: string; fields: [string, string, string][] }[] }
  | { kind: "verify"; checks: { t: string; probe: string }[] }
  | { kind: "outcome"; landed: { logo?: LogoSlug; mono?: string; app: string; t: string; d: string; ref: string; at: string }[] };

export type Kind = Scene["kind"];

export type Stage = {
  id: string;
  name: string;
  /** Seconds the stage plays on screen. */
  dur: number;
  /** Synthetic seconds since the run started, for timestamps and the run clock. */
  at: number;
  agent: string;
  plain: string;
  calls: number;
  moves: Move[];
  scene: Scene;
  insp: { input: string[]; call?: string; output: string[]; log: [string, string] };
};

export type Scenario = {
  id: "sales" | "finance" | "support" | "growth";
  chip: string;
  dept: string;
  workspace: string;
  title: string;
  runId: string;
  start: string;
  objective: string;
  /** The result in plain language, stated before the run plays. */
  outcome: string;
  /** The rule that puts a person at the permission boundary, when the run has one. */
  gate?: string;
  by: { role: string; initials: string };
  summary: string;
  nodes: { src: RunNode; person: RunNode; agents: RunNode[]; tools: RunNode[] };
  stages: Stage[];
};

/* ---- Sales: a demo request becomes a qualified call -------------------- */
const sales: Scenario = {
  id: "sales",
  chip: "Sales · Demo request",
  dept: "Sales",
  workspace: "Halden",
  title: "Demo request → qualified call",
  runId: "1042",
  start: "14:02:07",
  objective: "When a demo request comes in, qualify it, reply with the right answer, and book a call if it's a fit.",
  outcome: "Brindlemoor Logistics gets an approved, cited reply and a discovery call on Thursday at 10:30.",
  gate: "Customer emails need a person",
  by: { role: "Head of sales", initials: "HS" },
  summary:
    "A website demo request is classified, researched against the CRM, the sales playbook and a rep's calendar, and qualified as a strong fit. A writer agent drafts a cited reply; the sales lead approves it; the call is booked, the email sent, the rep told in Slack and the CRM deal opened. A verifier checks each result before the run is marked complete.",
  nodes: {
    src: { id: "form", name: "Demo form", short: "Form", sub: "Typeform", mono: "Tf" },
    person: { id: "lead", name: "Sales lead", short: "Sales lead", sub: "Approver", initials: "SL" },
    agents: [
      { id: "intake", name: "Intake agent", short: "Intake", sub: "Reads and routes" },
      { id: "research", name: "Research agent", short: "Research", sub: "Checks your records" },
      { id: "writer", name: "Writer agent", short: "Writer", sub: "Drafts and cites" },
      { id: "verify", name: "Verifier", short: "Verifier", sub: "Checks the result" },
    ],
    tools: [
      { id: "hubspot", name: "HubSpot", logo: "hubspot" },
      { id: "notion", name: "Notion", logo: "notion" },
      { id: "gcal", name: "Google Calendar", short: "Calendar", logo: "googlecalendar" },
      { id: "gmail", name: "Gmail", logo: "gmail" },
      { id: "slack", name: "Slack", mono: "Sl" },
    ],
  },
  stages: [
    {
      id: "event", name: "Request arrives", dur: 4.4, at: 0, agent: "intake", calls: 0,
      plain: "A demo request lands from the website form. The run starts on its own; nobody has to forward it.",
      moves: [{ from: "form", to: "intake", label: "submission · 7 fields", kind: "rec" }],
      scene: {
        kind: "event", source: "Typeform · Demo request", mono: "Tf", ref: "sub_8f2c41",
        fields: [["Name", "Ilse Marten"], ["Company", "Brindlemoor Logistics"], ["Email", "ilse@brindlemoor.example"], ["Team size", "101–250"]],
        message: "We route about 4,000 shipments a week and our ops inbox is drowning. Could we see it working on Thursday?",
        foot: "webhook received · 200 · 41 ms",
      },
      insp: {
        input: ["POST /hooks/typeform", "form = demo-request"],
        call: `intake.receive({\n  source: "typeform",\n  id: "sub_8f2c41",\n  fields: 7\n})`,
        output: ["Lead lead_3391 created", "Run 1042 opened"],
        log: ["trigger", "form.submitted · demo_request"],
      },
    },
    {
      id: "classify", name: "Classified", dur: 4, at: 0.6, agent: "intake", calls: 0,
      plain: "It reads the request and works out what it is, how urgent it is and who should own it.",
      moves: [],
      scene: {
        kind: "classify",
        rows: [
          { k: "Intent", v: "Demo request", c: 0.97 },
          { k: "Segment", v: "Mid-market logistics", c: 0.91 },
          { k: "Urgency", v: "Asked for this week", c: 0.88 },
          { k: "Territory", v: "West · AE West", c: 0.95 },
        ],
        route: "Qualify against the playbook",
      },
      insp: {
        input: ["lead_3391 · 7 fields", "Routing rules v12"],
        call: `model.classify({\n  lead: "lead_3391",\n  labels: ["intent", "segment",\n    "urgency", "territory"]\n})`,
        output: ["intent = demo_request", "segment = mid_market", "territory = west"],
        log: ["model", "classify → demo · mid-market · west"],
      },
    },
    {
      id: "research", name: "Researched", dur: 4.6, at: 1.4, agent: "research", calls: 3,
      plain: "Before deciding anything it checks your own records: the CRM, the sales playbook and the rep's calendar.",
      moves: [
        { from: "intake", to: "research", label: "lead brief", kind: "doc", w: [0.02, 0.24] },
        { from: "hubspot", to: "research", label: "company · no deal", kind: "rec", w: [0.26, 0.6] },
        { from: "notion", to: "research", label: "fit rules", kind: "doc", w: [0.34, 0.68] },
        { from: "gcal", to: "research", label: "3 open slots", kind: "rec", w: [0.42, 0.76] },
      ],
      scene: {
        kind: "research",
        rows: [
          { logo: "hubspot", app: "HubSpot", t: "Company · Brindlemoor Logistics", f: "148 staff · no open deal" },
          { logo: "notion", app: "Notion", t: "Sales playbook › Qualification", f: "Fit: 50–500 staff, ops-heavy" },
          { logo: "googlecalendar", app: "Google Calendar", t: "AE West · Thursday 17 Dec", f: "09:00 · 10:30 · 15:00 free" },
        ],
      },
      insp: {
        input: ["lead_3391", "Scopes: crm.read, docs.read, calendar.read"],
        call: `hubspot.companies.search({\n  domain: "brindlemoor.example",\n  props: ["staff", "deals"]\n})`,
        output: ["148 staff · 0 open deals", "Playbook § Qualification", "3 free slots on Thursday"],
        log: ["read", "crm.companies · playbook · calendar"],
      },
    },
    {
      id: "decide", name: "Qualified", dur: 4.4, at: 2.3, agent: "research", calls: 0,
      plain: "It weighs the request against the playbook's rules and makes a call it can explain.",
      moves: [],
      scene: {
        kind: "decide",
        rules: [
          { t: "Team size 50–500", v: "148 staff", ok: true },
          { t: "Ops-heavy use case", v: "Shipment inbox", ok: true },
          { t: "Not already in a deal", v: "No open deal", ok: true },
          { t: "Asked for a time", v: "Thursday", ok: true },
        ],
        verdict: "Strong fit",
        action: "Offer a discovery call on Thursday at 10:30",
        why: "Meets all four fit rules in the playbook. 10:30 is the earliest free slot on the day they asked for.",
      },
      insp: {
        input: ["Playbook § Qualification", "Company record", "Calendar slots"],
        call: `model.decide({\n  policy: "playbook#qualify",\n  evidence: 3\n})`,
        output: ["verdict = strong_fit", "next = book_discovery", "slot = Thu 10:30"],
        log: ["model", "qualify → strong fit · 4 of 4 rules"],
      },
    },
    {
      id: "draft", name: "Reply drafted", dur: 5.4, at: 3.2, agent: "writer", calls: 1,
      plain: "A writer agent drafts the reply and cites where each fact came from, so a person can check it quickly.",
      moves: [{ from: "research", to: "writer", label: "verdict + slot", kind: "doc", w: [0.02, 0.22] }],
      scene: {
        kind: "draft", doc: "email",
        head: [["To", "ilse@brindlemoor.example"], ["Subject", "Thursday 10:30 works for a walkthrough"]],
        body: [
          "Hi Ilse, thanks for the detail on your ops inbox. Our West team can show you an agent triaging shipment emails on Thursday at 10:30",
          { cite: 1 },
          ". We'll start with your busiest inbox and the cases it should never answer alone",
          { cite: 2 },
          ". Reply here if another time suits better.",
        ],
        cites: ["Google Calendar · AE West, Thu 10:30", "Notion · Playbook › Discovery agenda"],
        checks: ["No pricing promises", "Every fact cited"],
      },
      insp: {
        input: ["verdict = strong_fit", "slot = Thu 10:30", "Playbook › Discovery agenda"],
        call: `gmail.drafts.create({\n  to: "ilse@brindlemoor.example",\n  cite: ["cal:ae-west",\n    "notion:discovery"],\n  rules: ["no_pricing"]\n})`,
        output: ["Draft d_219 · 64 words", "2 citations · 2 checks passed"],
        log: ["model", "draft → 2 citations · checks passed"],
      },
    },
    {
      id: "approve", name: "Sales lead approves", dur: 5.8, at: 4.1, agent: "writer", calls: 1,
      plain: "Nothing reaches a customer without a person. The run pauses until the sales lead says yes.",
      moves: [
        { from: "writer", to: "lead", label: "approval request", kind: "msg", w: [0.02, 0.2] },
        { from: "lead", to: "writer", label: "approved", kind: "ok", w: [0.76, 0.94] },
      ],
      scene: {
        kind: "approve", ask: "Send this reply to Brindlemoor Logistics?",
        detail: ["Email · 64 words · 2 citations", "Books Thursday 10:30 with AE West"],
        person: "Sales lead", initials: "SL", wait: 89, result: "Approved · no edits",
      },
      insp: {
        input: ["Draft d_219", "Rule: email.send needs a person"],
        call: `approvals.request({\n  action: "email.send",\n  draft: "d_219",\n  approver: "role:sales_lead"\n})`,
        output: ["Approved by the sales lead", "0 edits · waited 1\u00a0m\u00a029\u00a0s"],
        log: ["human", "approved by sales lead · 0 edits"],
      },
    },
    {
      id: "call", name: "Call booked", dur: 4.6, at: 93.4, agent: "intake", calls: 1,
      plain: "With approval on record it books the call: a typed request to the calendar, checked before it is sent.",
      moves: [
        { from: "writer", to: "intake", label: "go ahead", kind: "msg", w: [0.02, 0.18] },
        { from: "intake", to: "gcal", label: "events.insert", kind: "call", w: [0.2, 0.5] },
        { from: "gcal", to: "intake", label: "evt_7hq2", kind: "ok", w: [0.72, 0.94] },
      ],
      scene: {
        kind: "call", tool: "Google Calendar", logo: "googlecalendar", method: "calendar.events.insert",
        action: "Create the calendar event",
        fields: [["Calendar", "AE West"], ["When", "Thu 17 Dec · 10:30 · 30 min"], ["Guests", "ilse@brindlemoor.example, ae-west@halden.example"], ["Video", "Included"]],
        code: `{\n  calendarId: "ae-west",\n  start: "2026-12-17T10:30",\n  minutes: 30,\n  attendees: [\n    "ilse@brindlemoor.example",\n    "ae-west@halden.example"\n  ],\n  video: true\n}`,
        status: "200 OK", result: "evt_7hq2 · invites sent", ms: 184,
      },
      insp: {
        input: ["slot = Thu 10:30", "approval apr_5521"],
        call: `calendar.events.insert({\n  calendarId: "ae-west",\n  start: "2026-12-17T10:30",\n  minutes: 30\n})`,
        output: ["Event evt_7hq2", "Invites sent to 2 people"],
        log: ["write", "calendar.events.insert → evt_7hq2"],
      },
    },
    {
      id: "send", name: "Reply sent", dur: 4.6, at: 94.1, agent: "writer", calls: 2,
      plain: "The approved email goes out, and the rep hears about the call where they already work.",
      moves: [
        { from: "writer", to: "gmail", label: "send d_219", kind: "msg", w: [0.04, 0.4] },
        { from: "writer", to: "slack", label: "#sales-west", kind: "msg", w: [0.3, 0.66] },
      ],
      scene: {
        kind: "send",
        msgs: [
          { logo: "gmail", app: "Gmail", to: "ilse@brindlemoor.example", t: "Thursday 10:30 works for a walkthrough", meta: "Sent · approved by the sales lead" },
          { mono: "Sl", app: "Slack", to: "#sales-west", t: "New discovery call: Brindlemoor Logistics, Thu 10:30. Strong fit, 4 of 4 rules. Run 1042 attached.", meta: "Posted to the channel" },
        ],
      },
      insp: {
        input: ["Draft d_219 (approved)", "Channel #sales-west"],
        call: `gmail.drafts.send({\n  draft: "d_219",\n  approval: "apr_5521"\n})`,
        output: ["Message msg_44f1 sent", "Slack post in #sales-west"],
        log: ["write", "email sent · rep notified"],
      },
    },
    {
      id: "update", name: "CRM updated", dur: 4.8, at: 94.9, agent: "intake", calls: 1,
      plain: "The CRM is brought up to date, so the record matches what actually happened.",
      moves: [{ from: "intake", to: "hubspot", label: "deal · 5 fields", kind: "rec", w: [0.04, 0.4] }],
      scene: {
        kind: "update",
        records: [
          {
            logo: "hubspot", app: "HubSpot", t: "Deal · Brindlemoor Logistics", id: "deal 88213",
            fields: [["Stage", "—", "Discovery"], ["Owner", "—", "AE West"], ["Next step", "—", "Call · Thu 10:30"], ["Source", "—", "Demo form"], ["Run", "—", "1042 attached"]],
          },
        ],
      },
      insp: {
        input: ["company = Brindlemoor Logistics", "event = evt_7hq2"],
        call: `hubspot.deals.create({\n  stage: "discovery",\n  owner: "ae-west",\n  next: "evt_7hq2",\n  run: "1042"\n})`,
        output: ["Deal 88213 created", "Linked to company and contact"],
        log: ["write", "crm.deals.create → 88213 · discovery"],
      },
    },
    {
      id: "verify", name: "Verified", dur: 5, at: 95.8, agent: "verify", calls: 4,
      plain: "A separate verifier checks that the work actually landed before anyone is told it's done.",
      moves: [
        { from: "verify", to: "gmail", label: "check", kind: "call", w: [0.04, 0.34] },
        { from: "verify", to: "gcal", label: "check", kind: "call", w: [0.14, 0.44] },
        { from: "verify", to: "hubspot", label: "check", kind: "call", w: [0.24, 0.54] },
      ],
      scene: {
        kind: "verify",
        checks: [
          { t: "Email delivered", probe: "gmail.messages.get → delivered" },
          { t: "Invite on both calendars", probe: "calendar.events.get → 2 attendees" },
          { t: "Deal linked to the company", probe: "hubspot.deals.get → linked" },
          { t: "No pricing in the sent copy", probe: "policy.scan → 0 matches" },
          { t: "Approval on record", probe: "audit.find → apr_5521" },
        ],
      },
      insp: {
        input: ["msg_44f1 · evt_7hq2 · deal 88213", "Policy: no_pricing"],
        call: `verify.all([\n  "gmail:msg_44f1",\n  "calendar:evt_7hq2",\n  "hubspot:88213"\n])`,
        output: ["5 of 5 checks passed", "0 exceptions"],
        log: ["check", "5 of 5 passed · run sealed"],
      },
    },
    {
      id: "outcome", name: "Done", dur: 5, at: 97, agent: "verify", calls: 0,
      plain: "The result lands in the tools your team already uses, and the whole run stays open for review.",
      moves: [],
      scene: {
        kind: "outcome",
        landed: [
          { logo: "gmail", app: "Gmail", t: "Reply sent", d: "Approved, 2 sources cited", ref: "msg_44f1", at: "send" },
          { logo: "googlecalendar", app: "Google Calendar", t: "Call booked", d: "Thu 17 Dec, 10:30 · AE West", ref: "evt_7hq2", at: "call" },
          { logo: "hubspot", app: "HubSpot", t: "Deal opened", d: "Discovery, run attached", ref: "deal 88213", at: "update" },
          { mono: "Sl", app: "Slack", t: "Rep told", d: "#sales-west", ref: "ts 4417.02", at: "send" },
        ],
      },
      insp: {
        input: ["11 stages", "1 approval"],
        output: ["Run 1042 complete", "Full record kept for review"],
        log: ["done", "run 1042 complete · 1\u00a0m\u00a037\u00a0s"],
      },
    },
  ],
};

/* ---- Finance: a supplier invoice matched and queued for payment -------- */
const finance: Scenario = {
  id: "finance",
  chip: "Finance · Supplier invoice",
  dept: "Finance",
  workspace: "Lumen Foods",
  title: "Supplier invoice → matched and queued",
  runId: "2218",
  start: "09:14:22",
  objective: "Match every supplier invoice to its purchase order and delivery, queue what's right for payment, and chase what isn't.",
  outcome: "Invoice INV-20931 is queued for Friday at 14,185.00, and the supplier is asked to credit 225.00 for a short delivery.",
  gate: "Bills over 10,000.00 need a person",
  by: { role: "Finance controller", initials: "FC" },
  summary:
    "A supplier invoice arrives by email. It is classified, filed and matched line by line against the purchase order and the receiving log. One line was short-delivered, so the system drafts the bill for what arrived and a credit request for the rest. The finance controller approves; the books are updated, the supplier is written to and the payment is queued. A verifier checks the totals and terms.",
  nodes: {
    src: { id: "inbox", name: "AP inbox", short: "AP inbox", sub: "Gmail", logo: "gmail" },
    person: { id: "fc", name: "Finance controller", short: "Controller", sub: "Approver", initials: "FC" },
    agents: [
      { id: "intake", name: "Intake agent", short: "Intake", sub: "Reads and files" },
      { id: "match", name: "Matching agent", short: "Matching", sub: "Matches and books" },
      { id: "writer", name: "Writer agent", short: "Writer", sub: "Drafts and cites" },
      { id: "verify", name: "Verifier", short: "Verifier", sub: "Checks the result" },
    ],
    tools: [
      { id: "drive", name: "Google Drive", short: "Drive", logo: "googledrive" },
      { id: "qb", name: "QuickBooks", short: "QuickBooks", logo: "quickbooks" },
      { id: "sheets", name: "Google Sheets", short: "Sheets", logo: "googlesheets" },
      { id: "slack", name: "Slack", mono: "Sl" },
    ],
  },
  stages: [
    {
      id: "event", name: "Invoice arrives", dur: 4.4, at: 0, agent: "intake", calls: 0,
      plain: "A supplier emails an invoice to the accounts-payable inbox. The run picks it up the moment it lands.",
      moves: [{ from: "inbox", to: "intake", label: "INV-20931.pdf", kind: "doc" }],
      scene: {
        kind: "event", source: "AP inbox · ap@lumenfoods.example", logo: "gmail", ref: "msg_a17c",
        fields: [["From", "billing@varnholt.example"], ["Subject", "Invoice INV-20931 · PO-4471"], ["Attachment", "INV-20931.pdf · 2 pages"], ["Received", "Mon 14 Dec, 09:14"]],
        message: "Please find attached our invoice for the November delivery. Terms net 30.",
        foot: "mailbox watch · 1 attachment",
      },
      insp: {
        input: ["mailbox = ap@lumenfoods.example", "1 new message"],
        call: `intake.receive({\n  source: "gmail",\n  id: "msg_a17c",\n  attachments: 1\n})`,
        output: ["Document doc_5530 stored", "Run 2218 opened"],
        log: ["trigger", "email.received · ap inbox · 1 pdf"],
      },
    },
    {
      id: "classify", name: "Classified", dur: 4, at: 1.1, agent: "intake", calls: 1,
      plain: "It reads the PDF, recognises a supplier invoice, finds the purchase order it refers to and checks it isn't a duplicate.",
      moves: [],
      scene: {
        kind: "classify",
        rows: [
          { k: "Document", v: "Supplier invoice", c: 0.99 },
          { k: "Supplier", v: "Varnholt Packaging · known", c: 0.98 },
          { k: "PO reference", v: "PO-4471", c: 0.96 },
          { k: "Duplicate", v: "Not seen before", c: 0.99 },
        ],
        route: "Extract lines, then three-way match",
      },
      insp: {
        input: ["doc_5530 · 2 pages", "Vendor list · 214 suppliers"],
        call: `model.extract({\n  doc: "doc_5530",\n  schema: "invoice.v3"\n})`,
        output: ["3 lines · total 14,410.00", "po = PO-4471", "duplicate = false"],
        log: ["model", "extract → invoice · 3 lines · PO-4471"],
      },
    },
    {
      id: "research", name: "Filed and looked up", dur: 4.6, at: 2.4, agent: "match", calls: 3,
      plain: "It files the PDF, then pulls the purchase order and the warehouse's receiving log to compare against.",
      moves: [
        { from: "intake", to: "drive", label: "file pdf", kind: "doc", w: [0.02, 0.26] },
        { from: "intake", to: "match", label: "3 lines · 14,410.00", kind: "rec", w: [0.12, 0.34] },
        { from: "qb", to: "match", label: "PO-4471", kind: "rec", w: [0.38, 0.7] },
        { from: "sheets", to: "match", label: "receipt row 1187", kind: "rec", w: [0.46, 0.78] },
      ],
      scene: {
        kind: "research",
        rows: [
          { logo: "googledrive", app: "Google Drive", t: "Invoices › Varnholt › 2026-12", f: "INV-20931.pdf filed" },
          { logo: "quickbooks", app: "QuickBooks", t: "Purchase order PO-4471", f: "3 lines · open · 14,410.00" },
          { logo: "googlesheets", app: "Google Sheets", t: "Receiving log · row 1187", f: "Delivered 4 Dec · 1 line short" },
        ],
      },
      insp: {
        input: ["doc_5530", "Scopes: drive.write, books.read, sheets.read"],
        call: `quickbooks.purchaseOrders.get({\n  id: "PO-4471",\n  lines: true\n})`,
        output: ["PO-4471 · 3 lines", "Receipt row 1187", "Filed to Drive"],
        log: ["read", "books.po · receiving log · drive.files"],
      },
    },
    {
      id: "decide", name: "Three-way matched", dur: 5, at: 3.1, agent: "match", calls: 0,
      plain: "Ordered, received and invoiced, line by line. One line doesn't add up, and it decides what to do about it.",
      moves: [],
      scene: {
        kind: "decide",
        match: {
          cols: ["Line", "Ordered", "Received", "Invoiced"],
          rows: [["Cartons 40×30", "6,000", "6,000", "6,000"], ["Stretch wrap", "120", "110", "120"], ["Freight", "1", "1", "1"]],
          flag: [[1, 2], [1, 3]],
        },
        verdict: "1 line short",
        tone: "warn",
        action: "Pay for what arrived: 14,185.00. Ask for a 225.00 credit.",
        why: "The invoice bills 10 rolls of stretch wrap that the receiving log never recorded.",
      },
      insp: {
        input: ["Invoice · 3 lines", "PO-4471 · 3 lines", "Receipt row 1187"],
        call: `model.match({\n  invoice: "INV-20931",\n  po: "PO-4471",\n  receipt: "R-1187",\n  tolerance: 0\n})`,
        output: ["line 2 short by 10 rolls", "variance = 225.00", "pay = 14,185.00"],
        log: ["model", "3-way match → 1 variance · 225.00"],
      },
    },
    {
      id: "call", name: "Bill drafted", dur: 4.8, at: 3.9, agent: "match", calls: 1,
      plain: "It drafts the bill in the accounting system for the delivered quantity only, as a typed request.",
      moves: [
        { from: "match", to: "qb", label: "bills.create", kind: "call", w: [0.12, 0.44] },
        { from: "qb", to: "match", label: "bill 8812", kind: "ok", w: [0.72, 0.94] },
      ],
      scene: {
        kind: "call", tool: "QuickBooks", logo: "quickbooks", method: "quickbooks.bills.create",
        action: "Create the bill as a draft",
        fields: [["Vendor", "Varnholt Packaging"], ["References", "INV-20931 · PO-4471"], ["Lines", "Cartons 6,000 · Stretch wrap 110 · Freight 1"], ["Total", "14,185.00 · draft"]],
        code: `{\n  vendor: "Varnholt Packaging",\n  ref: "INV-20931", po: "PO-4471",\n  lines: [\n    { item: "CTN-4030", qty: 6000 },\n    { item: "WRAP-500", qty: 110 },\n    { item: "FREIGHT", qty: 1 }\n  ],\n  total: 14185.00, status: "draft"\n}`,
        status: "201 Created", result: "bill 8812 · draft", ms: 212,
      },
      insp: {
        input: ["pay = 14,185.00", "line 2 qty = 110"],
        call: `quickbooks.bills.create({\n  ref: "INV-20931",\n  total: 14185.00,\n  status: "draft"\n})`,
        output: ["Bill 8812 · draft", "Linked to PO-4471"],
        log: ["write", "books.bills.create → 8812 · draft"],
      },
    },
    {
      id: "draft", name: "Credit request drafted", dur: 5.2, at: 4.6, agent: "writer", calls: 1,
      plain: "A writer agent drafts a short, factual note to the supplier, citing the delivery record and the price on the order.",
      moves: [{ from: "match", to: "writer", label: "variance 225.00", kind: "doc", w: [0.02, 0.22] }],
      scene: {
        kind: "draft", doc: "email",
        head: [["To", "billing@varnholt.example"], ["Subject", "INV-20931: short delivery on stretch wrap"]],
        body: [
          "Hello Varnholt billing team, we received 110 of the 120 rolls of stretch wrap on PO-4471",
          { cite: 1 },
          ". We've approved payment for the delivered quantity and ask for a credit note of 225.00 for the other 10 rolls",
          { cite: 2 },
          ". Everything else on the invoice matches.",
        ],
        cites: ["Google Sheets · Receiving log, row 1187", "QuickBooks · PO-4471, line 2 at 22.50"],
        checks: ["Amounts tie to the PO", "Factual tone"],
      },
      insp: {
        input: ["variance = 225.00", "receipt row 1187", "PO-4471 line 2"],
        call: `gmail.drafts.create({\n  to: "billing@varnholt.example",\n  cite: ["sheets:R-1187",\n    "books:PO-4471#2"]\n})`,
        output: ["Draft d_604 · 52 words", "2 citations · 2 checks passed"],
        log: ["model", "draft → credit request · 2 citations"],
      },
    },
    {
      id: "approve", name: "Controller approves", dur: 5.8, at: 5.4, agent: "writer", calls: 1,
      plain: "Bills over 10,000.00 need the finance controller. The run holds here until they sign off.",
      moves: [
        { from: "writer", to: "fc", label: "bill + note", kind: "msg", w: [0.02, 0.2] },
        { from: "fc", to: "writer", label: "approved", kind: "ok", w: [0.76, 0.94] },
      ],
      scene: {
        kind: "approve", ask: "Approve bill 8812 for 14,185.00 and send the credit request?",
        detail: ["Bills over 10,000.00 need the controller", "Variance 225.00 · 1 line short"],
        person: "Finance controller", initials: "FC", wait: 192, result: "Approved · no edits",
      },
      insp: {
        input: ["Bill 8812 · 14,185.00", "Draft d_604", "Rule: bills > 10,000.00 need a person"],
        call: `approvals.request({\n  action: "bill.approve",\n  bill: "8812",\n  approver: "role:controller"\n})`,
        output: ["Approved by the finance controller", "0 edits · waited 3\u00a0m\u00a012\u00a0s"],
        log: ["human", "approved by controller · 0 edits"],
      },
    },
    {
      id: "update", name: "Books updated", dur: 5, at: 197.6, agent: "match", calls: 2,
      plain: "The bill is approved and scheduled, the purchase order balance drops, and the receiving log is marked as matched.",
      moves: [
        { from: "writer", to: "match", label: "go ahead", kind: "msg", w: [0.02, 0.16] },
        { from: "match", to: "qb", label: "bill 8812 · approve", kind: "rec", w: [0.18, 0.5] },
        { from: "match", to: "sheets", label: "row 1187", kind: "rec", w: [0.3, 0.62] },
      ],
      scene: {
        kind: "update",
        records: [
          { logo: "quickbooks", app: "QuickBooks", t: "Bill 8812 · Varnholt", id: "INV-20931", fields: [["Status", "Draft", "Approved"], ["Payment run", "—", "Fri 18 Dec"], ["PO-4471 open", "14,410.00", "225.00"]] },
          { logo: "googlesheets", app: "Google Sheets", t: "Receiving log", id: "row 1187", fields: [["Matched", "—", "Bill 8812"], ["Short by", "—", "10 rolls"]] },
        ],
      },
      insp: {
        input: ["approval apr_7730", "bill 8812"],
        call: `quickbooks.bills.update({\n  id: "8812",\n  status: "approved",\n  payOn: "2026-12-18"\n})`,
        output: ["Bill 8812 approved", "PO-4471 open 225.00", "Row 1187 matched"],
        log: ["write", "bill approved · po balance · log row"],
      },
    },
    {
      id: "send", name: "Supplier told", dur: 4.6, at: 198.5, agent: "writer", calls: 2,
      plain: "The credit request goes to the supplier from the AP mailbox, and the team sees the payment is queued.",
      moves: [
        { from: "writer", to: "inbox", label: "credit request", kind: "msg", w: [0.04, 0.4] },
        { from: "writer", to: "slack", label: "#accounts-payable", kind: "msg", w: [0.3, 0.66] },
      ],
      scene: {
        kind: "send",
        msgs: [
          { logo: "gmail", app: "Gmail", to: "billing@varnholt.example", t: "INV-20931: short delivery on stretch wrap", meta: "Sent from ap@lumenfoods.example" },
          { mono: "Sl", app: "Slack", to: "#accounts-payable", t: "Bill 8812 approved for Friday's payment run. 225.00 credit requested from Varnholt.", meta: "Posted to the channel" },
        ],
      },
      insp: {
        input: ["Draft d_604 (approved)", "Channel #accounts-payable"],
        call: `gmail.drafts.send({\n  draft: "d_604",\n  from: "ap@lumenfoods.example"\n})`,
        output: ["Message msg_b902 sent", "Slack post in #accounts-payable"],
        log: ["write", "credit request sent · team notified"],
      },
    },
    {
      id: "verify", name: "Verified", dur: 5, at: 199.3, agent: "verify", calls: 3,
      plain: "A verifier re-adds the numbers, checks the payment date against the terms and confirms nothing was paid twice.",
      moves: [
        { from: "verify", to: "qb", label: "check", kind: "call", w: [0.04, 0.34] },
        { from: "verify", to: "sheets", label: "check", kind: "call", w: [0.16, 0.46] },
      ],
      scene: {
        kind: "verify",
        checks: [
          { t: "Lines add up to the bill", probe: "sum(lines) → 14,185.00" },
          { t: "Invoice not paid twice", probe: "bills.query(INV-20931) → 1" },
          { t: "Paid within terms", probe: "due 31 Dec · runs 18 Dec" },
          { t: "PO balance updated", probe: "po.get → 225.00 open" },
          { t: "Approval on record", probe: "audit.find → apr_7730" },
        ],
      },
      insp: {
        input: ["bill 8812 · PO-4471 · row 1187", "Terms: net 30"],
        call: `verify.all([\n  "books:bill_8812",\n  "books:PO-4471",\n  "sheets:R-1187"\n])`,
        output: ["5 of 5 checks passed", "0 exceptions"],
        log: ["check", "5 of 5 passed · run sealed"],
      },
    },
    {
      id: "outcome", name: "Done", dur: 5, at: 200, agent: "verify", calls: 0,
      plain: "The bill is queued for Friday, the supplier has the credit request and the books match the warehouse.",
      moves: [],
      scene: {
        kind: "outcome",
        landed: [
          { logo: "quickbooks", app: "QuickBooks", t: "Bill approved", d: "14,185.00 · Friday's payment run", ref: "bill 8812", at: "update" },
          { logo: "gmail", app: "Gmail", t: "Credit requested", d: "225.00 for 10 rolls", ref: "msg_b902", at: "send" },
          { logo: "googlesheets", app: "Google Sheets", t: "Delivery reconciled", d: "Receiving log row 1187", ref: "row 1187", at: "update" },
          { logo: "googledrive", app: "Google Drive", t: "Invoice filed", d: "Invoices › Varnholt › 2026-12", ref: "INV-20931", at: "research" },
        ],
      },
      insp: {
        input: ["11 stages", "1 approval"],
        output: ["Run 2218 complete", "Full record kept for review"],
        log: ["done", "run 2218 complete · 3\u00a0m\u00a020\u00a0s"],
      },
    },
  ],
};

/* ---- Support: an escalation resolved with a refund a person approves --- */
const support: Scenario = {
  id: "support",
  chip: "Support · Escalated refund",
  dept: "Support",
  workspace: "Fernmoor Home",
  title: "Escalation → refund, policy cited",
  runId: "3307",
  start: "11:46:03",
  objective: "When a ticket is escalated, find out what happened, apply our returns policy, and resolve it, with a person signing off on any refund.",
  outcome: "Rosa is refunded 186.00 under the returns policy, answered with the policy cited, and the repeat damage goes to operations.",
  gate: "Refunds over 150.00 need a person",
  by: { role: "Support lead", initials: "SU" },
  summary:
    "An escalated help-desk ticket about a second damaged delivery is classified and investigated across the order, the ticket history and the returns policy. The policy covers a full refund without a return; because the amount is over the automatic limit, the support lead approves. The refund is issued, the order and ticket updated, the customer answered with the policy cited and the pattern flagged to operations. A verifier checks it all.",
  nodes: {
    src: { id: "zendesk", name: "Zendesk", short: "Zendesk", sub: "Escalations", logo: "zendesk" },
    person: { id: "lead", name: "Support lead", short: "Support lead", sub: "Approver", initials: "SU" },
    agents: [
      { id: "triage", name: "Triage agent", short: "Triage", sub: "Reads and routes" },
      { id: "invest", name: "Investigator", short: "Investigator", sub: "Finds what happened" },
      { id: "writer", name: "Writer agent", short: "Writer", sub: "Drafts and cites" },
      { id: "verify", name: "Verifier", short: "Verifier", sub: "Checks the result" },
    ],
    tools: [
      { id: "shopify", name: "Shopify", logo: "shopify" },
      { id: "stripe", name: "Stripe", logo: "stripe" },
      { id: "notion", name: "Notion", logo: "notion" },
      { id: "slack", name: "Slack", mono: "Sl" },
    ],
  },
  stages: [
    {
      id: "event", name: "Escalation arrives", dur: 4.4, at: 0, agent: "triage", calls: 0,
      plain: "A frustrated customer's ticket is escalated by the first-line team. The run takes it from there.",
      moves: [{ from: "zendesk", to: "triage", label: "ticket 58213", kind: "rec" }],
      scene: {
        kind: "event", source: "Zendesk · Ticket 58213 escalated", logo: "zendesk", ref: "tkt_58213",
        fields: [["Customer", "Rosa Lindqvist-Hale"], ["Order", "FH-20417"], ["Escalated by", "Tier 1 · after 2 replies"], ["Attachments", "2 photos"]],
        message: "This is the second lamp that has arrived broken. I don't want another replacement. I want my money back.",
        foot: "ticket.escalated · priority set by Tier 1",
      },
      insp: {
        input: ["webhook ticket.escalated", "group = escalations"],
        call: `intake.receive({\n  source: "zendesk",\n  ticket: "58213",\n  attachments: 2\n})`,
        output: ["Case case_7710 opened", "Run 3307 opened"],
        log: ["trigger", "ticket.escalated · 58213"],
      },
    },
    {
      id: "classify", name: "Classified", dur: 4, at: 0.7, agent: "triage", calls: 0,
      plain: "It works out what the customer wants, how they feel and which part of the policy applies.",
      moves: [],
      scene: {
        kind: "classify",
        rows: [
          { k: "Intent", v: "Refund, not replacement", c: 0.96 },
          { k: "Sentiment", v: "Frustrated · repeat issue", c: 0.93 },
          { k: "Priority", v: "High", c: 0.9 },
          { k: "Policy area", v: "Damaged in transit", c: 0.94 },
        ],
        route: "Investigate against the returns policy",
      },
      insp: {
        input: ["Ticket 58213 · 3 messages", "2 photos"],
        call: `model.classify({\n  ticket: "58213",\n  labels: ["intent", "sentiment",\n    "priority", "policy"]\n})`,
        output: ["intent = refund", "priority = high", "policy = damaged_transit"],
        log: ["model", "classify → refund · high · damaged"],
      },
    },
    {
      id: "research", name: "Investigated", dur: 4.8, at: 1.5, agent: "invest", calls: 3,
      plain: "It pulls the order, the ticket history and the returns policy, so the decision rests on facts, not on the tone of the email.",
      moves: [
        { from: "triage", to: "invest", label: "case brief", kind: "doc", w: [0.02, 0.24] },
        { from: "shopify", to: "invest", label: "order FH-20417", kind: "rec", w: [0.26, 0.6] },
        { from: "zendesk", to: "invest", label: "2 prior tickets", kind: "rec", w: [0.34, 0.68] },
        { from: "notion", to: "invest", label: "policy § 4.2", kind: "doc", w: [0.42, 0.76] },
      ],
      scene: {
        kind: "research",
        rows: [
          { logo: "shopify", app: "Shopify", t: "Order FH-20417 · Arc floor lamp", f: "186.00 · delivered 9 Dec" },
          { logo: "zendesk", app: "Zendesk", t: "History · ticket 57940", f: "Replacement sent 22 Nov, same item" },
          { logo: "notion", app: "Notion", t: "Returns policy › § 4.2", f: "2nd damaged delivery: full refund" },
        ],
      },
      insp: {
        input: ["case_7710", "Scopes: orders.read, tickets.read, docs.read"],
        call: `shopify.orders.get({\n  name: "FH-20417",\n  fields: ["total", "fulfillments"]\n})`,
        output: ["Order 186.00 · delivered 9 Dec", "Prior replacement 22 Nov", "Policy § 4.2 applies"],
        log: ["read", "orders · ticket history · policy"],
      },
    },
    {
      id: "decide", name: "Policy applied", dur: 4.8, at: 2.6, agent: "invest", calls: 0,
      plain: "It checks the case against the policy point by point, and knows which part it may not do alone.",
      moves: [],
      scene: {
        kind: "decide",
        rules: [
          { t: "Photos show the damage", v: "2 photos", ok: true },
          { t: "Within 30 days of delivery", v: "5 days", ok: true },
          { t: "Second incident, same item", v: "Since 22 Nov", ok: true },
          { t: "Refund under the 150.00 auto limit", v: "186.00 · ask a person", ok: false },
        ],
        verdict: "Full refund, no return",
        action: "Refund 186.00 to the original card",
        why: "Returns policy § 4.2 covers a second damaged delivery. The amount is over the automatic limit, so a person signs off.",
      },
      insp: {
        input: ["Order FH-20417", "Policy § 4.2", "Refund limit 150.00"],
        call: `model.decide({\n  policy: "returns#4.2",\n  evidence: 3,\n  limit: 150.00\n})`,
        output: ["verdict = refund_full", "return_required = false", "needs_person = true"],
        log: ["model", "policy § 4.2 → full refund · needs a person"],
      },
    },
    {
      id: "draft", name: "Reply drafted", dur: 5.4, at: 3.6, agent: "writer", calls: 1,
      plain: "A writer agent drafts the reply: an apology, the decision and the policy it rests on, in plain words.",
      moves: [{ from: "invest", to: "writer", label: "decision + policy", kind: "doc", w: [0.02, 0.22] }],
      scene: {
        kind: "draft", doc: "email",
        head: [["To", "Rosa · ticket 58213"], ["Subject", "Your refund for order FH-20417"]],
        body: [
          "Hi Rosa, I'm sorry the replacement arrived broken too. Under our returns policy a second damaged delivery is refunded in full, and you don't need to send anything back",
          { cite: 1 },
          ". We'll refund 186.00 to your original card today. It usually shows within 5 to 10 business days",
          { cite: 2 },
          ".",
        ],
        cites: ["Notion · Returns policy § 4.2", "Help centre › Refund timing"],
        checks: ["Policy cited", "Apology without excuses"],
      },
      insp: {
        input: ["verdict = refund_full", "Policy § 4.2", "Refund timing article"],
        call: `zendesk.drafts.create({\n  ticket: "58213",\n  cite: ["notion:returns#4.2",\n    "help:refund-timing"]\n})`,
        output: ["Draft d_881 · 58 words", "2 citations · 2 checks passed"],
        log: ["model", "draft → reply · policy cited"],
      },
    },
    {
      id: "approve", name: "Support lead approves", dur: 5.8, at: 4.5, agent: "writer", calls: 1,
      plain: "Refunds over the automatic limit need a person. The support lead sees the evidence and decides.",
      moves: [
        { from: "writer", to: "lead", label: "refund + reply", kind: "msg", w: [0.02, 0.2] },
        { from: "lead", to: "writer", label: "approved", kind: "ok", w: [0.76, 0.94] },
      ],
      scene: {
        kind: "approve", ask: "Refund 186.00 to Rosa and send the reply?",
        detail: ["Refunds over 150.00 need a person", "Policy § 4.2 · 2 photos attached"],
        person: "Support lead", initials: "SU", wait: 125, result: "Approved · no edits",
      },
      insp: {
        input: ["Refund 186.00", "Draft d_881", "Rule: refunds > 150.00 need a person"],
        call: `approvals.request({\n  action: "refund.create",\n  amount: 186.00,\n  approver: "role:support_lead"\n})`,
        output: ["Approved by the support lead", "0 edits · waited 2\u00a0m\u00a005\u00a0s"],
        log: ["human", "approved by support lead · 0 edits"],
      },
    },
    {
      id: "call", name: "Refund issued", dur: 4.8, at: 130.2, agent: "invest", calls: 1,
      plain: "It issues the refund through the payment system, tagged with the ticket, the policy and the approval.",
      moves: [
        { from: "writer", to: "invest", label: "go ahead", kind: "msg", w: [0.02, 0.16] },
        { from: "invest", to: "stripe", label: "refunds.create", kind: "call", w: [0.18, 0.48] },
        { from: "stripe", to: "invest", label: "re_1QfL77", kind: "ok", w: [0.72, 0.94] },
      ],
      scene: {
        kind: "call", tool: "Stripe", logo: "stripe", method: "stripe.refunds.create",
        action: "Refund the original payment",
        fields: [["Payment", "pi_3QfK29"], ["Amount", "186.00"], ["Reason", "Requested by the customer"], ["Linked", "Ticket 58213 · policy 4.2 · approval apr_6104"]],
        code: `{\n  payment_intent: "pi_3QfK29",\n  amount: 18600, // in cents\n  reason: "requested_by_customer",\n  metadata: {\n    ticket: "58213", policy: "returns-4.2",\n    approval: "apr_6104"\n  }\n}`,
        status: "200 OK", result: "re_1QfL77 · succeeded", ms: 236,
      },
      insp: {
        input: ["approval apr_6104", "payment pi_3QfK29"],
        call: `stripe.refunds.create({\n  payment_intent: "pi_3QfK29",\n  amount: 18600\n})`,
        output: ["Refund re_1QfL77", "Status succeeded"],
        log: ["write", "payments.refunds.create → succeeded"],
      },
    },
    {
      id: "update", name: "Order and ticket updated", dur: 5, at: 131, agent: "invest", calls: 2,
      plain: "The store and the help desk now say the same thing: refunded, solved, and why.",
      moves: [
        { from: "invest", to: "shopify", label: "order · refunded", kind: "rec", w: [0.04, 0.38] },
        { from: "invest", to: "zendesk", label: "ticket · solved", kind: "rec", w: [0.2, 0.54] },
      ],
      scene: {
        kind: "update",
        records: [
          { logo: "shopify", app: "Shopify", t: "Order FH-20417", id: "Arc floor lamp", fields: [["Payment", "Paid", "Refunded"], ["Tags", "—", "damaged-repeat"]] },
          { logo: "zendesk", app: "Zendesk", t: "Ticket 58213", id: "Rosa", fields: [["Status", "Escalated", "Solved"], ["Root cause", "—", "Carrier damage · lane 3"]] },
        ],
      },
      insp: {
        input: ["refund re_1QfL77", "case_7710"],
        call: `shopify.orders.update({\n  name: "FH-20417",\n  tags: ["damaged-repeat"]\n})`,
        output: ["Order refunded and tagged", "Ticket solved · cause recorded"],
        log: ["write", "order refunded · ticket solved"],
      },
    },
    {
      id: "send", name: "Customer answered", dur: 4.6, at: 131.9, agent: "writer", calls: 2,
      plain: "The customer gets the approved reply, and operations hear about the pattern behind it.",
      moves: [
        { from: "writer", to: "zendesk", label: "public reply", kind: "msg", w: [0.04, 0.4] },
        { from: "writer", to: "slack", label: "#ops-quality", kind: "msg", w: [0.3, 0.66] },
      ],
      scene: {
        kind: "send",
        msgs: [
          { logo: "zendesk", app: "Zendesk", to: "Rosa · ticket 58213", t: "Your refund for order FH-20417", meta: "Public reply · approved by the support lead" },
          { mono: "Sl", app: "Slack", to: "#ops-quality", t: "Second damaged lamp on carrier lane 3 this month. Refund issued on FH-20417; flagging for a packaging review.", meta: "Posted to the channel" },
        ],
      },
      insp: {
        input: ["Draft d_881 (approved)", "Channel #ops-quality"],
        call: `zendesk.tickets.reply({\n  ticket: "58213",\n  draft: "d_881",\n  public: true\n})`,
        output: ["Reply sent to the customer", "Slack post in #ops-quality"],
        log: ["write", "customer answered · ops notified"],
      },
    },
    {
      id: "verify", name: "Verified", dur: 5, at: 132.6, agent: "verify", calls: 3,
      plain: "A verifier confirms the money moved, the records agree and the reply says what the policy says.",
      moves: [
        { from: "verify", to: "stripe", label: "check", kind: "call", w: [0.04, 0.34] },
        { from: "verify", to: "shopify", label: "check", kind: "call", w: [0.14, 0.44] },
      ],
      scene: {
        kind: "verify",
        checks: [
          { t: "Refund succeeded", probe: "stripe.refunds.get → succeeded" },
          { t: "Order shows refunded", probe: "shopify.orders.get → refunded" },
          { t: "Amount matches the order", probe: "186.00 = 186.00" },
          { t: "Reply cites the policy", probe: "scan(reply) → § 4.2" },
          { t: "Approval on record", probe: "audit.find → apr_6104" },
        ],
      },
      insp: {
        input: ["re_1QfL77 · FH-20417 · 58213", "Policy § 4.2"],
        call: `verify.all([\n  "stripe:re_1QfL77",\n  "shopify:FH-20417",\n  "zendesk:58213"\n])`,
        output: ["5 of 5 checks passed", "0 exceptions"],
        log: ["check", "5 of 5 passed · run sealed"],
      },
    },
    {
      id: "outcome", name: "Done", dur: 5, at: 133, agent: "verify", calls: 0,
      plain: "The customer is refunded and answered, the records agree, and the pattern is in front of the right team.",
      moves: [],
      scene: {
        kind: "outcome",
        landed: [
          { logo: "stripe", app: "Stripe", t: "Refund issued", d: "186.00 to the original card", ref: "re_1QfL77", at: "call" },
          { logo: "zendesk", app: "Zendesk", t: "Customer answered", d: "Ticket solved, policy cited", ref: "#58213", at: "send" },
          { logo: "shopify", app: "Shopify", t: "Order updated", d: "Refunded · damaged-repeat", ref: "FH-20417", at: "update" },
          { mono: "Sl", app: "Slack", t: "Pattern flagged", d: "#ops-quality · carrier lane 3", ref: "ts 5120.44", at: "send" },
        ],
      },
      insp: {
        input: ["11 stages", "1 approval"],
        output: ["Run 3307 complete", "Full record kept for review"],
        log: ["done", "run 3307 complete · 2\u00a0m\u00a013\u00a0s"],
      },
    },
  ],
};

/* ---- Growth: a weekly objective becomes a researched, published brief -- */
const growth: Scenario = {
  id: "growth",
  chip: "Growth · Weekly brief",
  dept: "Growth",
  workspace: "Halden",
  title: "Weekly objective → published brief",
  runId: "4120",
  start: "08:00:00",
  objective: "Every Monday, work out why sign-ups moved last week and publish a brief the team can act on.",
  outcome: "The team has a sourced brief by 08:01: sign-ups 412 → 468, mostly organic search, with three owned tasks.",
  by: { role: "Growth lead", initials: "GL" },
  summary:
    "A weekly objective fires on schedule. The system scopes it, queries the warehouse, researches search and campaign records, and ranks what drove the change. A writer agent drafts the brief; the verifier challenges one claim that has no source, and the writer removes it. Tasks are created, the brief is published and the team is told. A final check confirms every number traces to a query.",
  nodes: {
    src: { id: "sched", name: "Schedule", short: "Schedule", sub: "Mondays 08:00", mono: "Mo" },
    person: { id: "lead", name: "Growth lead", short: "Growth lead", sub: "Owner", initials: "GL" },
    agents: [
      { id: "analyst", name: "Analyst agent", short: "Analyst", sub: "Queries the numbers" },
      { id: "research", name: "Research agent", short: "Research", sub: "Finds the causes" },
      { id: "writer", name: "Writer agent", short: "Writer", sub: "Drafts the brief" },
      { id: "verify", name: "Verifier", short: "Verifier", sub: "Checks the result" },
    ],
    tools: [
      { id: "snowflake", name: "Snowflake", logo: "snowflake" },
      { id: "gsc", name: "Search Console", short: "Search", mono: "Sc" },
      { id: "notion", name: "Notion", logo: "notion" },
      { id: "linear", name: "Linear", logo: "linear" },
      { id: "slack", name: "Slack", mono: "Sl" },
    ],
  },
  stages: [
    {
      id: "event", name: "Objective fires", dur: 4.4, at: 0, agent: "analyst", calls: 0,
      plain: "No one has to remember. Every Monday at 08:00 the standing objective starts a new run.",
      moves: [{ from: "sched", to: "analyst", label: "weekly objective", kind: "doc" }],
      scene: {
        kind: "event", source: "Schedule · Weekly growth review", mono: "Mo", ref: "sch_w50",
        fields: [["Week", "50 · 7–13 Dec"], ["Audience", "Growth team"], ["Publish to", "Notion › Growth › Weekly"], ["Due", "Mon 14 Dec, 10:00"]],
        message: "Work out why sign-ups moved last week and publish a brief the team can act on.",
        foot: "schedule fired · 08:00:00",
      },
      insp: {
        input: ["cron: Mondays 08:00", "objective obj_growth_weekly"],
        call: `runs.start({\n  objective: "growth_weekly",\n  week: 50\n})`,
        output: ["Run 4120 opened"],
        log: ["trigger", "schedule.fired · growth weekly"],
      },
    },
    {
      id: "classify", name: "Scoped", dur: 4, at: 0.8, agent: "analyst", calls: 0,
      plain: "It turns the objective into a plan: which number, which comparison, which sources and what to deliver.",
      moves: [],
      scene: {
        kind: "classify",
        rows: [
          { k: "Question", v: "Why did sign-ups change?", c: 0.95 },
          { k: "Metric", v: "Trial sign-ups · week 50 vs 49", c: 0.97 },
          { k: "Sources", v: "Warehouse · search · campaign log", c: 0.9 },
          { k: "Deliver", v: "1-page brief + tasks", c: 0.96 },
        ],
        route: "Pull the numbers first",
      },
      insp: {
        input: ["objective text", "Last 4 weekly briefs"],
        call: `model.plan({\n  objective: "growth_weekly",\n  metric: "trial_signups",\n  compare: ["w49", "w50"]\n})`,
        output: ["3 sources", "deliverable = brief + tasks"],
        log: ["model", "scope → sign-ups · w50 vs w49 · 3 sources"],
      },
    },
    {
      id: "call", name: "Numbers pulled", dur: 5, at: 2.1, agent: "analyst", calls: 1,
      plain: "It queries the warehouse directly, so every number in the brief comes from a query anyone can rerun.",
      moves: [
        { from: "analyst", to: "snowflake", label: "query", kind: "call", w: [0.1, 0.42] },
        { from: "snowflake", to: "analyst", label: "6 rows", kind: "ok", w: [0.72, 0.94] },
      ],
      scene: {
        kind: "call", tool: "Snowflake", logo: "snowflake", method: "snowflake.query",
        action: "Run a read-only query",
        fields: [["Table", "signups"], ["Compares", "Week 49 with week 50"], ["Grouped by", "Channel"], ["Sorted by", "Largest change first"]],
        code: `select channel,\n  count_if(week = 49) as w49,\n  count_if(week = 50) as w50\nfrom signups\nwhere week in (49, 50)\ngroup by channel\norder by w50 - w49 desc;`,
        status: "Succeeded", result: "6 rows · total 412 → 468", ms: 910,
      },
      insp: {
        input: ["table signups", "weeks 49, 50"],
        call: `snowflake.query({\n  sql: "q_w50.sql",\n  role: "analyst_read"\n})`,
        output: ["6 rows", "412 → 468 sign-ups"],
        log: ["read", "warehouse.query → 6 rows · 0.9 s"],
      },
    },
    {
      id: "research", name: "Researched", dur: 4.8, at: 11.4, agent: "research", calls: 3,
      plain: "A research agent looks for the reasons behind the numbers: search, landing pages and what changed in campaigns.",
      moves: [
        { from: "analyst", to: "research", label: "6 rows", kind: "rec", w: [0.02, 0.24] },
        { from: "gsc", to: "research", label: "page queries", kind: "rec", w: [0.26, 0.6] },
        { from: "snowflake", to: "research", label: "by landing page", kind: "rec", w: [0.34, 0.68] },
        { from: "notion", to: "research", label: "campaign log", kind: "doc", w: [0.42, 0.76] },
      ],
      scene: {
        kind: "research",
        rows: [
          { mono: "Sc", app: "Search Console", t: "/compare/ops-inbox", f: "Indexed 8 Dec · 2,140 impressions" },
          { logo: "snowflake", app: "Snowflake", t: "Sign-ups by landing page", f: "/compare: 9 → 80" },
          { logo: "notion", app: "Notion", t: "Campaign log · week 50", f: "Paid social creative unchanged 5 weeks" },
        ],
      },
      insp: {
        input: ["6 rows by channel", "Scopes: search.read, warehouse.read, docs.read"],
        call: `search.pages.query({\n  page: "/compare/ops-inbox",\n  range: "2026-12-07..13"\n})`,
        output: ["Comparison page indexed 8 Dec", "/compare 9 → 80", "Creative unchanged 5 weeks"],
        log: ["read", "search · warehouse · campaign log"],
      },
    },
    {
      id: "decide", name: "Drivers ranked", dur: 4.8, at: 19.2, agent: "research", calls: 0,
      plain: "It ranks what moved the number, up and down, and decides what the team should do about it.",
      moves: [],
      scene: {
        kind: "decide",
        drivers: [{ k: "Organic search", v: 71 }, { k: "Referral", v: 9 }, { k: "Direct", v: -2 }, { k: "Paid social", v: -22 }],
        driversNote: "Sign-ups 412 → 468",
        verdict: "Organic carried the week",
        action: "Build two more comparison pages; refresh paid social creative",
        why: "The new comparison page explains most of the gain. Paid social has run the same creative for five weeks.",
      },
      insp: {
        input: ["6 rows", "3 research findings"],
        call: `model.attribute({\n  delta: 56,\n  channels: 6,\n  evidence: 3\n})`,
        output: ["organic +71 · paid social −22", "2 recommendations"],
        log: ["model", "attribute → organic +71 · paid −22"],
      },
    },
    {
      id: "draft", name: "Brief drafted", dur: 5.4, at: 31.5, agent: "writer", calls: 1,
      plain: "A writer agent drafts the brief for the team, citing the query or record behind each claim.",
      moves: [{ from: "research", to: "writer", label: "drivers + actions", kind: "doc", w: [0.02, 0.22] }],
      scene: {
        kind: "draft", doc: "brief",
        head: [["Title", "Week 50 growth brief"], ["For", "Growth team"]],
        body: [
          "Sign-ups rose from 412 to 468. Most of the gain came from the new ops-inbox comparison page, indexed on 8 December",
          { cite: 1 },
          ". Paid social fell by 22 after five weeks on the same creative",
          { cite: 2 },
          ". ",
          "Cost per click also rose sharply this week.",
          " Recommended: two more comparison pages and a creative refresh.",
        ],
        cites: ["Snowflake · Sign-ups by landing page", "Notion · Campaign log, week 50"],
        checks: ["Numbers from the query", "Plain language"],
        flag: 5,
      },
      insp: {
        input: ["drivers ranked", "2 recommendations", "Brief template v4"],
        call: `notion.drafts.create({\n  template: "weekly-brief",\n  cite: ["sf:q_w50",\n    "notion:campaign-log"]\n})`,
        output: ["Draft v1 · 71 words", "2 citations"],
        log: ["model", "draft v1 → brief · 2 citations"],
      },
    },
    {
      id: "review", name: "Claim challenged", dur: 5.6, at: 39.8, agent: "verify", calls: 0,
      plain: "Before anything is published, the verifier reads the draft. One sentence has no source, so it goes back to the writer.",
      moves: [
        { from: "writer", to: "verify", label: "draft v1", kind: "doc", w: [0.02, 0.22] },
        { from: "verify", to: "writer", label: "1 claim, no source", kind: "warn", w: [0.3, 0.52] },
        { from: "writer", to: "verify", label: "draft v2", kind: "doc", w: [0.7, 0.9] },
      ],
      scene: {
        kind: "review",
        claim: "Cost per click also rose sharply this week.",
        note: "No query or record supports this. Cite it or remove it.",
        fix: "Removed. Spend was flat, so the brief now says the drop is about the creative, not the budget.",
        from: "Verifier", to: "Writer agent",
      },
      insp: {
        input: ["Draft v1 · 5 claims", "Rule: every number traces to a source"],
        call: `verify.claims({\n  draft: "v1",\n  require: "source"\n})`,
        output: ["4 of 5 claims sourced", "1 removed in v2", "v2: 4 of 4 sourced"],
        log: ["check", "claim unsupported → returned · v2 passes"],
      },
    },
    {
      id: "update", name: "Tasks created", dur: 4.8, at: 52.3, agent: "analyst", calls: 1,
      plain: "Recommendations become tasks with owners in the team's tracker, linked back to the brief.",
      moves: [{ from: "analyst", to: "linear", label: "3 issues", kind: "rec", w: [0.04, 0.4] }],
      scene: {
        kind: "update",
        records: [
          { logo: "linear", app: "Linear", t: "Growth · Week 50", id: "3 new issues", fields: [["GRO-212", "—", "Two comparison pages · Content"], ["GRO-213", "—", "Refresh paid creative · Design"], ["GRO-214", "—", "Tag referral links · Growth eng"]] },
        ],
      },
      insp: {
        input: ["2 recommendations", "1 tracking gap"],
        call: `linear.issues.create({\n  team: "GRO",\n  count: 3,\n  link: "brief:w50"\n})`,
        output: ["GRO-212 · GRO-213 · GRO-214", "Each with an owner"],
        log: ["write", "tracker.issues.create → 3"],
      },
    },
    {
      id: "send", name: "Brief published", dur: 4.6, at: 55.1, agent: "writer", calls: 2,
      plain: "The brief is published where the team reads it, and the growth lead is told in Slack.",
      moves: [
        { from: "writer", to: "notion", label: "brief v2", kind: "doc", w: [0.04, 0.38] },
        { from: "writer", to: "slack", label: "#growth", kind: "msg", w: [0.26, 0.6] },
        { from: "slack", to: "lead", label: "mention", kind: "msg", w: [0.62, 0.9] },
      ],
      scene: {
        kind: "send",
        msgs: [
          { logo: "notion", app: "Notion", to: "Growth › Weekly", t: "Week 50 growth brief", meta: "Published · 1 page · 2 citations" },
          { mono: "Sl", app: "Slack", to: "#growth", t: "Week 50 brief is up: sign-ups 412 → 468, mostly organic. 3 tasks in Linear. Growth lead, over to you.", meta: "Posted to the channel" },
        ],
      },
      insp: {
        input: ["Draft v2 (verified)", "Channel #growth"],
        call: `notion.pages.publish({\n  draft: "v2",\n  parent: "growth/weekly"\n})`,
        output: ["Page published", "Slack post in #growth"],
        log: ["write", "brief published · team told"],
      },
    },
    {
      id: "verify", name: "Verified", dur: 5, at: 56, agent: "verify", calls: 3,
      plain: "A last check: the numbers trace, the links work, the tasks have owners and nothing private slipped in.",
      moves: [
        { from: "verify", to: "notion", label: "check", kind: "call", w: [0.04, 0.34] },
        { from: "verify", to: "linear", label: "check", kind: "call", w: [0.16, 0.46] },
      ],
      scene: {
        kind: "verify",
        checks: [
          { t: "Every number traces to a query", probe: "trace(v2) → 4 of 4" },
          { t: "Links resolve", probe: "http.head → 3 of 3" },
          { t: "Tasks have owners", probe: "linear.issues.get → 3 assigned" },
          { t: "Published before 10:00", probe: "notion.page → 08:01" },
          { t: "No customer data in the brief", probe: "pii.scan → 0 found" },
        ],
      },
      insp: {
        input: ["brief v2 · GRO-212..214", "Due 10:00"],
        call: `verify.all([\n  "notion:brief_w50",\n  "linear:GRO-212..214"\n])`,
        output: ["5 of 5 checks passed", "0 exceptions"],
        log: ["check", "5 of 5 passed · run sealed"],
      },
    },
    {
      id: "outcome", name: "Done", dur: 5, at: 61, agent: "verify", calls: 0,
      plain: "By 08:01 the team has a sourced brief, three owned tasks and a query anyone can rerun.",
      moves: [],
      scene: {
        kind: "outcome",
        landed: [
          { logo: "notion", app: "Notion", t: "Brief published", d: "Week 50, every claim sourced", ref: "page w50", at: "send" },
          { logo: "linear", app: "Linear", t: "3 tasks created", d: "Each with an owner", ref: "GRO-212–214", at: "update" },
          { mono: "Sl", app: "Slack", t: "Team told", d: "#growth · growth lead mentioned", ref: "ts 0801.12", at: "send" },
          { logo: "snowflake", app: "Snowflake", t: "Query saved", d: "Rerun it any Monday", ref: "q_w50", at: "call" },
        ],
      },
      insp: {
        input: ["11 stages", "1 claim corrected"],
        output: ["Run 4120 complete", "Full record kept for review"],
        log: ["done", "run 4120 complete · 1\u00a0m\u00a001\u00a0s"],
      },
    },
  ],
};

export const SCENARIOS: Scenario[] = [sales, finance, support, growth];
