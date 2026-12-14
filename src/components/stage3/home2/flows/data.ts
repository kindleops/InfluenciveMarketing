import type { LogoSlug } from "@/content/logos";

/*
 * The five home flows, rebuilt for the spatial stage. Content follows the
 * live site's HOME_FLOWS (src/content/flows.ts): same flows, same systems,
 * extended so each run shows a model decision, a hand-off to a person or an
 * error that is retried or routed, and what landed in every tool.
 *
 * Everything is synthetic: invented companies, example values, .example
 * domains. Product names appear only as integration targets.
 */

export type Sys = { name: string; logo?: LogoSlug; mono?: string };
export type Kind = "trigger" | "ai" | "check" | "human" | "action";
export type Tone = "ok" | "warn" | "bad" | "info" | "muted";

/** What the tool looks like while the step happens. Each kind has its own renderer. */
export type Screen =
  | { t: "order"; ref: string; customer: string; items: [string, string][]; total: string; toast?: string; tracking?: [string, string][] }
  | { t: "payment"; amount: string; customer: string; method: string; id: string }
  | { t: "agent"; task: string; input: string; reasons: string[]; options: [string, string]; score: [string, string]; verdict: string }
  | { t: "ledger"; doc: string; party: string; lines: [string, string][]; total: string; terms: string }
  | { t: "email"; folder: "Inbox" | "Sent"; from: string; to: string; subject: string; body: string[]; attach?: string }
  | { t: "chat"; channel: string; text: string; fields?: [string, string][]; quote?: string; approver?: string }
  | { t: "form"; title: string; answers: [string, string][] }
  | { t: "crm"; kind: "Contact" | "Deal"; name: string; sub: string; props: [string, string][]; dupe?: string; stages?: string[]; attach?: string }
  | { t: "calendar"; day: string; title: string; busy: string; slot: string; who: string }
  | { t: "ticket"; id: string; subject: string; requester: string; message: string; reply?: string; solved?: boolean }
  | { t: "doc"; title: string; path: string; blocks: string[]; hl: number[] }
  | { t: "table"; app: "airtable" | "sheets"; title: string; cols: string[]; rows: string[][]; hl: number; bad?: [number, number]; append?: boolean }
  | { t: "chart"; issue: string; where: string; series: number[] }
  | { t: "commits"; repo: string; items: [string, string, string][]; suspect: number }
  | { t: "issue"; key: string; title: string; team: string; body: string[]; labels: string[] }
  | { t: "pager"; title: string; service: string; steps: [string, string, Tone][] };

export type Step = {
  sys: Sys;
  kind: Kind;
  /** The call, as a log would show it. */
  action: string;
  /** One line a person can read. */
  says: string;
  /** The data that travels into this tool. */
  payload: string;
  screen: Screen;
  /** Log lines, revealed as the step plays (lp threshold, text, tone). */
  log: [number, string, Tone?][];
  /** What this step left behind, for the completion manifest. */
  lands: string;
  /** Something went wrong here and was handled (drives the vermilion beat). */
  error?: { what: string; fix: string; routed?: boolean };
  /** A later update this step writes back into an earlier tool's window. */
  echo?: [number, string];
};

export type Flow = { id: string; team: string; label: string; title: string; summary: string; person: string; outcome: string; steps: Step[] };

const S = {
  shopify: { name: "Shopify", logo: "shopify" },
  stripe: { name: "Stripe", logo: "stripe" },
  quickbooks: { name: "QuickBooks", logo: "quickbooks" },
  gmail: { name: "Gmail", logo: "gmail" },
  slack: { name: "Slack", mono: "Sl" },
  hubspot: { name: "HubSpot", logo: "hubspot" },
  typeform: { name: "Typeform", logo: "typeform" },
  calendar: { name: "Google Calendar", logo: "googlecalendar" },
  zendesk: { name: "Zendesk", logo: "zendesk" },
  notion: { name: "Notion", logo: "notion" },
  airtable: { name: "Airtable", logo: "airtable" },
  sheets: { name: "Google Sheets", logo: "googlesheets" },
  sentry: { name: "Sentry", logo: "sentry" },
  github: { name: "GitHub", logo: "github" },
  linear: { name: "Linear", logo: "linear" },
  pagerduty: { name: "PagerDuty", logo: "pagerduty" },
  agent: { name: "Agent", mono: "AI" },
} satisfies Record<string, Sys>;

export const FLOWS: Flow[] = [
  {
    id: "order-to-books",
    team: "Ecommerce",
    label: "Order to books",
    title: "Order to books",
    summary: "An order is risk-scored, booked in accounting, confirmed with a receipt, and the team hears about the big ones.",
    person: "Orders the model scores as risky wait for a person before they ship.",
    outcome: "Order booked, customer confirmed, team told",
    steps: [
      {
        sys: S.shopify, kind: "trigger", action: "orders/create", says: "Order #1042 placed · $1,240.00",
        payload: '{ "order": 1042, "total": 1240.00 }',
        screen: { t: "order", ref: "#1042", customer: "Avery Lin · returning customer", items: [["Linen duvet cover · Queen", "$540.00"], ["Sateen sheet set · Queen", "$420.00"], ["Pillowcase pair × 2", "$280.00"]], total: "$1,240.00", toast: "New order #1042 · $1,240.00" },
        log: [[0.35, "webhook orders/create · #1042 · 3 items"]],
        lands: "Order #1042, tagged booked",
      },
      {
        sys: S.stripe, kind: "check", action: "charge.succeeded", says: "Payment captured · risk normal",
        payload: '{ "order": 1042, "amount": 124000 }',
        screen: { t: "payment", amount: "$1,240.00", customer: "Avery Lin", method: "Visa ending 4242", id: "ch_3Pq…9f2" },
        log: [[0.4, "charge ch_3Pq…9f2 · captured · risk normal"]],
        lands: "Charge captured, payout scheduled",
      },
      {
        sys: S.agent, kind: "ai", action: "score_risk(order)", says: "Low risk · release to fulfillment",
        payload: '{ "charge": "captured", "risk": "normal" }',
        screen: { t: "agent", task: "Score order risk", input: "Order #1042 · $1,240 · 3 items · returning customer", reasons: ["Returning customer, four earlier orders", "Billing and shipping addresses match", "Card verified, no disputes on file"], options: ["Release to fulfillment", "Hold for a person"], score: ["risk", "0.08 · low"], verdict: "Release to fulfillment" },
        log: [[0.3, "model · 3 signals read"], [0.85, "decision · release · risk 0.08", "info"]],
        lands: "Risk score and reasons on the order",
      },
      {
        sys: S.quickbooks, kind: "action", action: "SalesReceipt.create", says: "Sales receipt SR-2291 booked",
        payload: '{ "route": "release", "lines": 3 }',
        screen: { t: "ledger", doc: "Sales receipt SR-2291", party: "Avery Lin", lines: [["Linen duvet cover", "$540.00"], ["Sateen sheet set", "$420.00"], ["Pillowcase pair × 2", "$280.00"]], total: "$1,240.00", terms: "Deposited to Undeposited Funds" },
        log: [[0.3, "SalesReceipt.create → 429 rate limited", "bad"], [0.5, "retry 1 of 3 in 2.0 s", "warn"], [0.86, "201 created · SR-2291", "ok"]],
        error: { what: "429 · rate limited", fix: "Retried after 2.0 s" },
        lands: "Sales receipt SR-2291, after one retry",
        echo: [0, "Booked in QuickBooks · SR-2291"],
      },
      {
        sys: S.gmail, kind: "action", action: "messages.send", says: "Confirmation sent with receipt",
        payload: '{ "receipt": "SR-2291", "to": "avery@" }',
        screen: { t: "email", folder: "Sent", from: "Halden Home", to: "avery@lin.example", subject: "Your order #1042 is confirmed", body: ["Hi Avery, thanks for your order.", "We're packing it now. Your receipt is attached, and tracking follows when it ships."], attach: "SR-2291.pdf" },
        log: [[0.3, "render receipt · SR-2291.pdf"], [0.8, "messages.send · order-confirmed", "ok"]],
        lands: "Confirmation and receipt PDF sent",
      },
      {
        sys: S.slack, kind: "action", action: "chat.postMessage", says: "#orders · high-value heads-up",
        payload: '{ "order": 1042, "over": 1000 }',
        screen: { t: "chat", channel: "orders", text: "High-value order #1042 · $1,240.00 · low risk, released to fulfillment", fields: [["Customer", "Avery Lin"], ["Receipt", "SR-2291"]] },
        log: [[0.6, "chat.postMessage · #orders", "ok"]],
        lands: "Heads-up posted in #orders",
      },
    ],
  },
  {
    id: "lead-to-meeting",
    team: "Sales",
    label: "Lead to meeting",
    title: "Lead to meeting",
    summary: "A form fill becomes a clean contact, a qualified lead, a booked call and a deal with a brief, before a rep opens their inbox.",
    person: "A rep accepts every lead the model routes to them; leads outside the rules go to a person to decide.",
    outcome: "Qualified, accepted, booked and in the pipeline",
    steps: [
      {
        sys: S.typeform, kind: "trigger", action: "form_response", says: "Demo request · Varnholt Logistics",
        payload: '{ "company": "Varnholt", "size": "50–200" }',
        screen: { t: "form", title: "Book a demo", answers: [["Company", "Varnholt Logistics"], ["Team size", "50–200"], ["What would you automate first?", "Support triage and order follow-ups"], ["Work email", "dana@varnholt.example"]] },
        log: [[0.4, "form_response · Book a demo"]],
        lands: "Response stored with the contact",
      },
      {
        sys: S.hubspot, kind: "action", action: "contacts.upsert", says: "Duplicate found · records merged",
        payload: '{ "email": "dana@varnholt.example" }',
        screen: { t: "crm", kind: "Contact", name: "Dana Ortiz", sub: "Head of Operations · Varnholt Logistics", props: [["Lifecycle stage", "Lead"], ["Source", "Demo form"], ["Company size", "50–200"], ["Owner", "AE · West"]], dupe: "2 records share dana@varnholt.example" },
        log: [[0.3, "contacts.search · 2 matches", "warn"], [0.75, "merged into contact 88213", "ok"]],
        lands: "Contact 88213, one duplicate merged",
        echo: [0, "Synced to HubSpot · 88213"],
      },
      {
        sys: S.agent, kind: "ai", action: "qualify(lead)", says: "Strong fit · route to an account exec",
        payload: '{ "contact": 88213, "size": "50–200" }',
        screen: { t: "agent", task: "Qualify inbound lead", input: "Varnholt · 50–200 · ops lead · support and order automation", reasons: ["Team size fits mid-market", "Names two processes we automate", "Work email, not a free domain"], options: ["Route to account exec", "Send to nurture"], score: ["fit", "strong"], verdict: "Route to account exec" },
        log: [[0.3, "model · 3 signals read"], [0.85, "decision · AE · fit strong", "info"]],
        lands: "Fit and reasons on the contact",
      },
      {
        sys: S.slack, kind: "human", action: "approval.request", says: "Accepted by the account exec",
        payload: '{ "fit": "strong", "brief": true }',
        screen: { t: "chat", channel: "sales-west", text: "New qualified demo request: Varnholt Logistics. Take it?", fields: [["Fit", "Strong"], ["Segment", "Mid-market"]], approver: "AE · West" },
        log: [[0.2, "waiting on AE · West", "warn"], [0.8, "accepted by AE · West", "ok"]],
        lands: "Accepted in #sales-west",
      },
      {
        sys: S.calendar, kind: "action", action: "events.insert", says: "Call booked Thu 10:30",
        payload: '{ "owner": "AE · West", "length": 30 }',
        screen: { t: "calendar", day: "Thu 14", title: "Varnholt · Discovery", busy: "Pipeline review", slot: "10:30", who: "Dana Ortiz, AE · West" },
        log: [[0.3, "events.insert 10:00 → 409 conflict", "bad"], [0.55, "fallback · next free slot", "warn"], [0.85, "event created · Thu 10:30", "ok"]],
        error: { what: "10:00 already taken", fix: "Booked the next free slot" },
        lands: "Discovery call, Thu 10:30",
        echo: [1, "Meeting booked · Thu 10:30"],
      },
      {
        sys: S.hubspot, kind: "action", action: "deals.create", says: "Deal opened · Discovery, brief attached",
        payload: '{ "meeting": "Thu 10:30", "brief": "pdf" }',
        screen: { t: "crm", kind: "Deal", name: "Varnholt · Automation", sub: "Pipeline · New business", props: [["Owner", "AE · West"], ["Discovery call", "Thu 14, 10:30"]], stages: ["Discovery", "Demo", "Proposal", "Won"], attach: "Call brief · Varnholt.pdf" },
        log: [[0.35, "write call brief · 1 page"], [0.8, "deals.create · stage discovery", "ok"]],
        lands: "Deal in Discovery, call brief attached",
      },
    ],
  },
  {
    id: "ticket-to-resolution",
    team: "Support",
    label: "Ticket to resolution",
    title: "Ticket to resolution",
    summary: "A ticket is checked against the order and your policy, answered with citations, and approved before it sends.",
    person: "Every reply that offers a reship or refund waits for a support lead.",
    outcome: "Checked, answered with sources, approved, solved",
    steps: [
      {
        sys: S.zendesk, kind: "trigger", action: "ticket.created", says: "Ticket #5521 · where is my order?",
        payload: '{ "ticket": 5521, "order": 1187 }',
        screen: { t: "ticket", id: "#5521", subject: "Where is my order?", requester: "Sam Patel", message: "My order was due Monday and the tracking hasn't moved in three days." },
        log: [[0.3, "ticket.created · #5521 · email"], [0.75, "classified · late_delivery · medium", "info"]],
        lands: "Ticket #5521, solved",
      },
      {
        sys: S.shopify, kind: "check", action: "fulfillments.tracking", says: "Last scan three days ago",
        payload: '{ "order": 1187 }',
        screen: { t: "order", ref: "#1187", customer: "Sam Patel · shipped Thu", items: [["Wool throw · Slate", "$96.00"], ["Ceramic mug set", "$48.00"]], total: "$144.00", tracking: [["Thu 09:12", "Picked up"], ["Thu 18:40", "In transit · Leeds hub"], ["No scan since", "72 h"]] },
        log: [[0.3, "carrier API → timeout after 8 s", "bad"], [0.5, "retry 1 of 3 in 1.5 s", "warn"], [0.85, "tracking · last scan 72 h ago", "ok"]],
        error: { what: "Carrier API timed out", fix: "Retried after 1.5 s" },
        lands: "Order #1187 flagged for reship",
        echo: [0, "Order #1187 · no scan in 72 h"],
      },
      {
        sys: S.notion, kind: "check", action: "search(policy)", says: "Two policy passages found",
        payload: '{ "intent": "late_delivery", "scan": "72h" }',
        screen: { t: "doc", title: "Shipping policy", path: "Support / Policies", blocks: ["Orders ship within two business days.", "If tracking has not updated for 72 hours, offer a free reship or a full refund.", "Refunds over $200 need a lead's approval.", "Always share the new tracking number."], hl: [1, 3] },
        log: [[0.6, "2 passages · Shipping policy §2, §4", "ok"]],
        lands: "Policy passages cited in the reply",
      },
      {
        sys: S.agent, kind: "ai", action: "draft(reply, cite)", says: "Reply drafted · reship offered",
        payload: '{ "passages": 2, "order": 1187 }',
        screen: { t: "agent", task: "Draft reply with citations", input: "#5521 · no scan in 72 h · policy §2, §4", reasons: ["Policy §2 allows a reship or a refund", "Customer asked for the order, not money", "Under the refund limit either way"], options: ["Offer a free reship", "Refund in full"], score: ["citations", "2 of 2"], verdict: "Offer a free reship" },
        log: [[0.3, "model · draft with 2 citations"], [0.85, "decision · reship", "info"]],
        lands: "Draft with two citations",
      },
      {
        sys: S.slack, kind: "human", action: "approval.request", says: "Approved by the support lead",
        payload: '{ "draft": "reship", "cites": 2 }',
        screen: { t: "chat", channel: "support-approvals", text: "Draft reply for #5521 (reship, policy §2). Approve?", quote: "Sorry about the wait, Sam. We'll reship today at no cost and send the new tracking number.", approver: "Support lead" },
        log: [[0.2, "waiting on support lead", "warn"], [0.8, "approved · 0 edits", "ok"]],
        lands: "Approval recorded in #support-approvals",
      },
      {
        sys: S.zendesk, kind: "action", action: "ticket.update", says: "Reply sent · ticket solved",
        payload: '{ "approved": true, "status": "solved" }',
        screen: { t: "ticket", id: "#5521", subject: "Where is my order?", requester: "Sam Patel", message: "My order was due Monday and the tracking hasn't moved in three days.", reply: "Sorry about the wait, Sam. Your tracking hasn't updated in over 72 hours, so we'll reship today at no cost and send the new tracking number.", solved: true },
        log: [[0.6, "ticket.update · solved · tag ai-drafted", "ok"]],
        lands: "Reply sent, ticket solved",
      },
    ],
  },
  {
    id: "invoice-to-bill",
    team: "Finance",
    label: "Invoice to bill-out",
    title: "Invoice in, bill out",
    summary: "A supplier invoice is read, matched against the purchase order, cleared by a person where it differs, and booked.",
    person: "Any variance against the PO goes to accounts payable to approve or reject.",
    outcome: "Read, matched, approved, booked and logged",
    steps: [
      {
        sys: S.gmail, kind: "trigger", action: "message.received", says: "Invoice from Brindlemoor Supply",
        payload: '{ "attachment": "INV-7710.pdf" }',
        screen: { t: "email", folder: "Inbox", from: "Brindlemoor Supply · Billing", to: "ap@halden.example", subject: "Invoice INV-7710 for PO-4417", body: ["Please find attached invoice INV-7710 for PO-4417.", "Payment terms: Net 30."], attach: "INV-7710.pdf" },
        log: [[0.4, "message.received · 1 attachment"]],
        lands: "Invoice email labelled Processed",
      },
      {
        sys: S.agent, kind: "ai", action: "extract(invoice)", says: "Vendor, four lines, PO-4417",
        payload: '{ "file": "INV-7710.pdf", "pages": 1 }',
        screen: { t: "agent", task: "Read the invoice", input: "INV-7710.pdf · 1 page · Brindlemoor Supply", reasons: ["Every field read with high confidence", "PO number present: PO-4417", "Line totals add up to $3,230.00"], options: ["Match against the PO", "Ask AP to key it in"], score: ["confidence", "high"], verdict: "Match against the PO" },
        log: [[0.3, "model · 4 lines, 6 fields"], [0.85, "decision · match against PO-4417", "info"]],
        lands: "Fields extracted to the bill draft",
      },
      {
        sys: S.airtable, kind: "check", action: "records.find(PO-4417)", says: "Freight $50 over the PO",
        payload: '{ "po": "PO-4417", "amount": 3230.00 }',
        screen: { t: "table", app: "airtable", title: "Purchase orders", cols: ["Line", "PO", "Invoice", "Match"], rows: [["Cartons", "$1,420.00", "$1,420.00", "Yes"], ["Labels", "$360.00", "$360.00", "Yes"], ["Pallet wrap", "$900.00", "$900.00", "Yes"], ["Freight", "$500.00", "$550.00", "+$50.00"]], hl: 3, bad: [3, 3] },
        log: [[0.35, "3 of 4 lines match"], [0.7, "variance · freight +$50.00 → AP", "bad"]],
        error: { what: "Freight is $50 over the PO", fix: "Sent to AP to decide", routed: true },
        lands: "PO-4417 marked Billed",
        echo: [0, "Matched to PO-4417"],
      },
      {
        sys: S.slack, kind: "human", action: "approval.request", says: "Variance approved by AP",
        payload: '{ "variance": 50.00, "line": "freight" }',
        screen: { t: "chat", channel: "ap-approvals", text: "INV-7710 from Brindlemoor: freight is $50.00 over PO-4417. Approve the variance?", fields: [["Invoice", "$3,230.00"], ["PO", "$3,180.00"]], approver: "AP lead" },
        log: [[0.2, "waiting on AP lead", "warn"], [0.8, "variance approved · note added", "ok"]],
        lands: "Variance approval on file",
      },
      {
        sys: S.quickbooks, kind: "action", action: "Bill.create", says: "Bill B-1188 booked · Net 30",
        payload: '{ "approved": true, "total": 3230.00 }',
        screen: { t: "ledger", doc: "Bill B-1188", party: "Brindlemoor Supply", lines: [["Packaging · cartons", "$1,420.00"], ["Labels", "$360.00"], ["Pallet wrap", "$900.00"], ["Freight", "$550.00"]], total: "$3,230.00", terms: "Net 30 · due Nov 21" },
        log: [[0.7, "Bill.create · B-1188 · Net 30", "ok"]],
        lands: "Bill B-1188, due in 30 days",
        echo: [2, "Billed · B-1188"],
      },
      {
        sys: S.sheets, kind: "action", action: "values.append", says: "Logged to the AP register",
        payload: '{ "bill": "B-1188", "row": 214 }',
        screen: { t: "table", app: "sheets", title: "AP register", cols: ["Date", "Vendor", "Bill", "Amount"], rows: [["Oct 20", "Lumen Co.", "B-1186", "$1,920.00"], ["Oct 21", "Halvard & Sons", "B-1187", "$640.00"], ["Oct 22", "Brindlemoor", "B-1188", "$3,230.00"]], hl: 2, append: true },
        log: [[0.6, "values.append · AP register · row 214", "ok"]],
        lands: "AP register, row 214",
      },
    ],
  },
  {
    id: "incident-to-fix",
    team: "Engineering",
    label: "Incident to fix",
    title: "Incident to fix",
    summary: "An error spike becomes a linked issue with the likely commit, and a page that escalates until someone answers.",
    person: "On-call decides on the rollback; the agent gathers and summarizes.",
    outcome: "Triaged, assigned and acknowledged in minutes",
    steps: [
      {
        sys: S.sentry, kind: "trigger", action: "issue.alert", says: "Error spike · checkout API",
        payload: '{ "events": 412, "window": "5m" }',
        screen: { t: "chart", issue: "TypeError: cannot read 'rate' of null", where: "checkout-api · tax/region.ts", series: [3, 2, 4, 3, 2, 3, 5, 4, 3, 4, 18, 46, 71, 88, 96, 92] },
        log: [[0.45, "issue.alert · 412 events in 5 min", "bad"]],
        lands: "Sentry issue linked to PAY-219",
      },
      {
        sys: S.github, kind: "check", action: "commits.list", says: "Three deploys in the window",
        payload: '{ "since": "14:00", "repo": "checkout" }',
        screen: { t: "commits", repo: "halden/checkout", items: [["a91f3c2", "Move tax lookup to region service", "payments"], ["7c04e1b", "Bump currency formatter", "platform"], ["e55d0a9", "Copy change on receipt", "web"]], suspect: 0 },
        log: [[0.6, "3 deploys · suspect a91f3c2", "warn"]],
        lands: "Suspect commit a91f3c2 linked",
      },
      {
        sys: S.agent, kind: "ai", action: "summarize(incident)", says: "Likely cause: null tax region",
        payload: '{ "suspect": "a91f3c2", "events": 412 }',
        screen: { t: "agent", task: "Summarize the incident", input: "412 errors · checkout-api · after deploy a91f3c2", reasons: ["Checkout errors stop orders", "Started two minutes after a91f3c2", "Still rising across five minutes"], options: ["Page on-call now", "Open an issue only"], score: ["confidence", "medium"], verdict: "Page on-call now" },
        log: [[0.3, "model · 3 pieces of evidence"], [0.85, "decision · page on-call", "info"]],
        lands: "Summary with evidence",
      },
      {
        sys: S.linear, kind: "action", action: "issueCreate", says: "Issue PAY-219 · urgent",
        payload: '{ "summary": true, "evidence": 3 }',
        screen: { t: "issue", key: "PAY-219", title: "Checkout fails when tax region is null", team: "Payments", body: ["Since 14:02, 412 errors on checkout-api.", "Likely cause: a91f3c2 moved the tax lookup; orders with no region now throw.", "Evidence: Sentry issue, deploy log, stack trace."], labels: ["incident", "checkout"] },
        log: [[0.7, "issueCreate · PAY-219 · urgent", "ok"]],
        lands: "PAY-219, urgent, evidence linked",
        echo: [0, "Linked · PAY-219"],
      },
      {
        sys: S.pagerduty, kind: "human", action: "incidents.create", says: "Acknowledged by secondary on-call",
        payload: '{ "issue": "PAY-219", "severity": "high" }',
        screen: { t: "pager", title: "Checkout API errors", service: "checkout", steps: [["14:06", "Paged primary on-call", "info"], ["14:11", "No acknowledgement in 5 min", "bad"], ["14:11", "Escalated to secondary", "warn"], ["14:12", "Acknowledged by secondary", "ok"]] },
        log: [[0.25, "paged primary · waiting", "warn"], [0.45, "no ack in 5 min → escalate", "bad"], [0.85, "acknowledged by secondary", "ok"]],
        error: { what: "Primary didn't answer", fix: "Escalated to secondary", routed: true },
        lands: "Incident acknowledged by secondary",
        echo: [3, "Assigned to secondary on-call"],
      },
      {
        sys: S.slack, kind: "action", action: "chat.postMessage", says: "#incidents · summary posted",
        payload: '{ "issue": "PAY-219", "acked": true }',
        screen: { t: "chat", channel: "incidents", text: "Checkout API errors since 14:02. Likely a91f3c2 (null tax region). PAY-219 open, secondary on-call has it. Rollback is their call.", fields: [["Issue", "PAY-219"], ["On-call", "Secondary"]] },
        log: [[0.6, "chat.postMessage · #incidents · 3 links", "ok"]],
        lands: "Summary posted in #incidents",
      },
    ],
  },
];
