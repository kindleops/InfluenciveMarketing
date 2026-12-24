import type { LogoSlug } from "./logos";

/*
 * Example automations across real third-party systems — the kinds of flows
 * we build, not records of client work. Every value (order numbers, amounts,
 * timings, names) is illustrative and labeled as such wherever it renders.
 *
 * A system is either a brand mark we may show, or a name with a monogram
 * for brands that don't permit redistribution of their mark.
 */

export type FlowSystem = { name: string; logo?: LogoSlug; mono?: string };
export type StepKind = "trigger" | "ai" | "check" | "human" | "action";

export type FlowStep = {
  sys: FlowSystem;
  kind: StepKind;
  /** The event or call, as it would appear in a log. */
  action: string;
  /** One line a person can read. */
  says: string;
  /** Example payload, shown on the active card. */
  payload: string;
  ms: number;
};

/** The departments the library can be filtered by, in display order. */
export const DEPARTMENTS = ["Sales", "Marketing", "Customer ops", "Finance", "Ecommerce", "Operations", "Executive ops", "Engineering", "Data"] as const;
export type Department = (typeof DEPARTMENTS)[number];

export type Flow = {
  id: string;
  /** Short label for the theater's scene bar. */
  team: string;
  title: string;
  summary: string;
  steps: FlowStep[];
  /** Where a person stays in charge. */
  person: string;
  outcome: string;
  /** Facets for the library filters. The stack is derived from the steps (see stackOf). */
  department: Department;
  /** Kinds of business the shape suits. Generic, not a client list. */
  industries: string[];
  /** What the flow is for, in a few words. */
  objective: string;
  /** The pain, in a buyer's words. */
  challenge: string;
};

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
  drive: { name: "Google Drive", logo: "googledrive" },
  sentry: { name: "Sentry", logo: "sentry" },
  github: { name: "GitHub", logo: "github" },
  linear: { name: "Linear", logo: "linear" },
  pagerduty: { name: "PagerDuty", logo: "pagerduty" },
  asana: { name: "Asana", logo: "asana" },
  postgres: { name: "PostgreSQL", logo: "postgresql" },
  snowflake: { name: "Snowflake", logo: "snowflake" },
  esign: { name: "E-signature", mono: "eS" },
  mailchimp: { name: "Mailchimp", logo: "mailchimp" },
  calendly: { name: "Calendly", logo: "calendly" },
  twilio: { name: "Twilio", mono: "Tw" },
  agent: { name: "Agent", mono: "AI" },
} satisfies Record<string, FlowSystem>;

export const FLOWS: Flow[] = [
  {
    id: "order-to-books",
    team: "Ecommerce",
    title: "Order to books",
    summary: "Every order is risk-checked, booked in accounting and confirmed, and big ones get a heads-up.",
    person: "Orders the model flags as risky wait for a person before they ship.",
    outcome: "Order booked, customer confirmed, team told",
    department: "Ecommerce",
    industries: ["Ecommerce"],
    objective: "Reduce manual entry",
    challenge: "We retype the same data into every tool",
    steps: [
      { sys: S.shopify, kind: "trigger", action: "orders/create", says: "Order #1042 placed", payload: '{ "order": 1042, "total": 1240.00, "items": 3 }', ms: 0 },
      { sys: S.stripe, kind: "check", action: "charge.succeeded", says: "Payment captured", payload: '{ "charge": "ch_…9f2", "risk_level": "normal" }', ms: 210 },
      { sys: S.agent, kind: "ai", action: "score_risk(order)", says: "Low risk · ship", payload: '{ "risk": 0.08, "reasons": ["repeat customer"] }', ms: 640 },
      { sys: S.quickbooks, kind: "action", action: "SalesReceipt.create", says: "Sales receipt booked", payload: '{ "receipt": "SR-2291", "account": "Sales" }', ms: 380 },
      { sys: S.gmail, kind: "action", action: "messages.send", says: "Confirmation sent", payload: '{ "to": "customer", "template": "order-confirmed" }', ms: 290 },
      { sys: S.slack, kind: "action", action: "chat.postMessage", says: "#orders · high-value order", payload: '{ "channel": "#orders", "threshold": 1000 }', ms: 180 },
    ],
  },
  {
    id: "lead-to-meeting",
    team: "Sales",
    title: "Lead to meeting",
    summary: "A form fill becomes a qualified contact, a booked call and a deal, before a rep has opened their inbox.",
    person: "Leads outside the rules go to a rep to decide, with the model’s reasoning attached.",
    outcome: "Qualified, booked and in the pipeline",
    department: "Sales",
    industries: ["B2B SaaS", "Professional services"],
    objective: "Never miss a lead",
    challenge: "Leads wait hours for a reply",
    steps: [
      { sys: S.typeform, kind: "trigger", action: "form_response", says: "Demo request received", payload: '{ "company": "Bellweir Logistics", "team_size": "50–200" }', ms: 0 },
      { sys: S.hubspot, kind: "action", action: "contacts.upsert", says: "Contact created, deduped", payload: '{ "contact": 88213, "source": "demo form" }', ms: 260 },
      { sys: S.agent, kind: "ai", action: "qualify(lead)", says: "Fit: strong · route to Jonah Pryce", payload: '{ "fit": "strong", "segment": "mid-market" }', ms: 720 },
      { sys: S.calendar, kind: "action", action: "events.insert", says: "Call booked Fri 10:30", payload: '{ "owner": "Jonah Pryce", "length": 30 }', ms: 340 },
      { sys: S.slack, kind: "action", action: "chat.postMessage", says: "Rep notified with brief", payload: '{ "to": "@jonah.pryce", "brief": true }', ms: 160 },
      { sys: S.hubspot, kind: "action", action: "deals.create", says: "Deal opened · Discovery", payload: '{ "deal": "Bellweir Logistics", "stage": "discovery" }', ms: 230 },
    ],
  },
  {
    id: "ticket-to-resolution",
    team: "Support",
    title: "Ticket to resolution",
    summary: "Tickets are classified, answered from your own docs with citations, and approved before they send.",
    person: "Every refund and exception waits for a support lead’s approval in Slack.",
    outcome: "Answered with sources, approved, logged",
    department: "Customer ops",
    industries: ["Ecommerce", "B2B SaaS"],
    objective: "Respond faster",
    challenge: "Customers wait too long for answers",
    steps: [
      { sys: S.zendesk, kind: "trigger", action: "ticket.created", says: "Ticket #5521 · late delivery", payload: '{ "ticket": 5521, "channel": "email" }', ms: 0 },
      { sys: S.agent, kind: "ai", action: "classify(ticket)", says: "Shipping · medium urgency", payload: '{ "intent": "late_delivery", "urgency": "medium" }', ms: 410 },
      { sys: S.notion, kind: "check", action: "search(policy)", says: "2 policy passages found", payload: '{ "pages": ["Shipping policy", "Refunds"] }', ms: 280 },
      { sys: S.agent, kind: "ai", action: "draft(reply, cite)", says: "Reply drafted · reship offer", payload: '{ "citations": 2, "offer": "reship" }', ms: 1300 },
      { sys: S.slack, kind: "human", action: "approval.request", says: "Approved by support lead", payload: '{ "approver": "support lead", "edits": 0 }', ms: 0 },
      { sys: S.zendesk, kind: "action", action: "ticket.update", says: "Reply sent · solved", payload: '{ "status": "solved", "tag": "auto-drafted" }', ms: 240 },
    ],
  },
  {
    id: "invoice-to-bill",
    team: "Finance",
    title: "Invoice in, bill out",
    summary: "Supplier invoices are read, matched to the purchase order and booked, with mismatches sent to a person.",
    person: "Any mismatch against the PO goes to accounts payable to resolve.",
    outcome: "Matched, booked and logged",
    department: "Finance",
    industries: ["Ecommerce", "Home services"],
    objective: "Reduce manual entry",
    challenge: "We retype the same data into every tool",
    steps: [
      { sys: S.gmail, kind: "trigger", action: "message.received", says: "Invoice from Kettleby Supply", payload: '{ "attachment": "INV-7710.pdf" }', ms: 0 },
      { sys: S.agent, kind: "ai", action: "extract(invoice)", says: "Vendor, lines, PO-4417", payload: '{ "amount": 3180.00, "po": "PO-4417", "lines": 4 }', ms: 980 },
      { sys: S.airtable, kind: "check", action: "records.find(PO-4417)", says: "PO matched · 4 of 4 lines", payload: '{ "match": true, "variance": 0 }', ms: 310 },
      { sys: S.quickbooks, kind: "action", action: "Bill.create", says: "Bill booked · due in 30 days", payload: '{ "bill": "B-1188", "terms": "Net 30" }', ms: 420 },
      { sys: S.sheets, kind: "action", action: "values.append", says: "Logged to AP register", payload: '{ "sheet": "AP register", "row": 214 }', ms: 190 },
    ],
  },
  {
    id: "incident-to-fix",
    team: "Engineering",
    title: "Incident to fix",
    summary: "An error spike becomes a summarized, linked issue with the likely commit, and pages someone only when it matters.",
    person: "On-call decides on rollback; the agent only gathers and summarizes.",
    outcome: "Triaged, assigned and visible in minutes",
    department: "Engineering",
    industries: ["B2B SaaS", "Ecommerce"],
    objective: "Respond faster",
    challenge: "Incidents take too long to triage",
    steps: [
      { sys: S.sentry, kind: "trigger", action: "issue.alert", says: "Error spike · checkout API", payload: '{ "events": 412, "window": "5m" }', ms: 0 },
      { sys: S.github, kind: "check", action: "commits.list", says: "3 deploys in the window", payload: '{ "suspect": "a91f3c2", "author": "payments" }', ms: 330 },
      { sys: S.agent, kind: "ai", action: "summarize(incident)", says: "Likely: null tax region", payload: '{ "confidence": "medium", "evidence": 3 }', ms: 1100 },
      { sys: S.linear, kind: "action", action: "issueCreate", says: "Issue PAY-219 · urgent", payload: '{ "team": "Payments", "priority": "urgent" }', ms: 260 },
      { sys: S.pagerduty, kind: "action", action: "incidents.create", says: "On-call paged", payload: '{ "service": "checkout", "severity": "high" }', ms: 210 },
      { sys: S.slack, kind: "action", action: "chat.postMessage", says: "#incidents · summary posted", payload: '{ "channel": "#incidents", "links": 3 }', ms: 150 },
    ],
  },
  {
    id: "signed-to-kickoff",
    team: "Operations",
    title: "Signed to kickoff",
    summary: "A signed contract sets up the project, the shared folder, the welcome email and the kickoff call.",
    person: "The account lead reviews the welcome before it sends.",
    outcome: "Customer onboarded the hour they signed",
    department: "Operations",
    industries: ["Professional services", "B2B SaaS"],
    objective: "Onboard customers faster",
    challenge: "Handoffs between teams get dropped",
    steps: [
      { sys: S.esign, kind: "trigger", action: "envelope.completed", says: "Contract signed", payload: '{ "customer": "Bellweir Logistics", "plan": "Annual" }', ms: 0 },
      { sys: S.hubspot, kind: "action", action: "deals.update", says: "Deal → Closed won", payload: '{ "stage": "closed_won" }', ms: 220 },
      { sys: S.asana, kind: "action", action: "projects.fromTemplate", says: "Onboarding project created", payload: '{ "template": "Onboarding", "tasks": 18 }', ms: 480 },
      { sys: S.drive, kind: "action", action: "files.create(folder)", says: "Shared folder set up", payload: '{ "folder": "Bellweir Logistics / Onboarding" }', ms: 300 },
      { sys: S.gmail, kind: "human", action: "draft.review", says: "Welcome approved by lead", payload: '{ "approver": "account lead" }', ms: 0 },
      { sys: S.calendar, kind: "action", action: "events.insert", says: "Kickoff booked", payload: '{ "attendees": 5, "length": 45 }', ms: 260 },
    ],
  },
  {
    id: "nightly-reconciliation",
    team: "Data",
    title: "Nightly reconciliation",
    summary: "Orders and payouts are compared every night, and anything that doesn’t tie out is explained and flagged.",
    person: "Finance resolves every exception; nothing is auto-corrected.",
    outcome: "Books tie out, or someone knows why",
    department: "Data",
    industries: ["Ecommerce", "B2B SaaS"],
    objective: "Close the books",
    challenge: "Month-end takes days of spreadsheet work",
    steps: [
      { sys: S.postgres, kind: "trigger", action: "cron 02:00", says: "Nightly job started", payload: '{ "orders": 1873, "date": "yesterday" }', ms: 0 },
      { sys: S.stripe, kind: "check", action: "payouts.list", says: "Payouts fetched", payload: '{ "payouts": 3, "currency": "usd" }', ms: 540 },
      { sys: S.snowflake, kind: "action", action: "MERGE reconciliation", says: "1,871 of 1,873 matched", payload: '{ "matched": 1871, "unmatched": 2 }', ms: 1900 },
      { sys: S.agent, kind: "ai", action: "explain(exceptions)", says: "2 partial refunds, timing", payload: '{ "cause": "refund timing", "items": 2 }', ms: 820 },
      { sys: S.slack, kind: "action", action: "chat.postMessage", says: "#finance · report posted", payload: '{ "channel": "#finance", "exceptions": 2 }', ms: 170 },
    ],
  },
  {
    id: "brief-to-publish",
    team: "Marketing",
    title: "Brief to published",
    summary: "An approved brief becomes a draft in your voice, a review with unsourced claims flagged, and a scheduled send.",
    person: "The marketing lead edits and approves every piece. Any claim the draft can’t source is flagged for them, not published.",
    outcome: "Drafted, approved and scheduled",
    department: "Marketing",
    industries: ["B2B SaaS", "Professional services", "Ecommerce"],
    objective: "Publish on schedule",
    challenge: "Content keeps slipping past its date",
    steps: [
      { sys: S.notion, kind: "trigger", action: "page.updated(status=Ready)", says: "Brief marked ready", payload: '{ "brief": "Spring buyer guide", "channel": "newsletter" }', ms: 0 },
      { sys: S.agent, kind: "ai", action: "draft(brief, voice)", says: "Draft written · 820 words", payload: '{ "sections": 4, "claims_to_source": 2 }', ms: 3600 },
      { sys: S.notion, kind: "action", action: "pages.create(draft)", says: "Draft in review · 2 claims flagged", payload: '{ "page": "Draft · How to pick your first workflow" }', ms: 310 },
      { sys: S.slack, kind: "human", action: "approval.request", says: "Approved by marketing lead", payload: '{ "approver": "marketing lead", "edits": 2 }', ms: 0 },
      { sys: S.mailchimp, kind: "action", action: "campaigns.schedule", says: "Newsletter scheduled Tue 9:00", payload: '{ "campaign": "Spring buyer guide", "send_at": "Tue 09:00" }', ms: 280 },
      { sys: S.sheets, kind: "action", action: "values.update", says: "Content calendar updated", payload: '{ "sheet": "Content calendar", "status": "Scheduled" }', ms: 170 },
    ],
  },
  {
    id: "campaign-report",
    team: "Marketing",
    title: "Weekly campaign report",
    summary: "Email results and channel spend pulled together every Monday, summarized, with next week’s test put to a person.",
    person: "The marketing lead decides what to test and where budget moves. The agent only summarizes and suggests.",
    outcome: "Numbers in one place, next step decided",
    department: "Marketing",
    industries: ["Ecommerce", "B2B SaaS"],
    objective: "See what’s working",
    challenge: "Campaign numbers take a day to pull together",
    steps: [
      { sys: S.mailchimp, kind: "trigger", action: "cron Mon 08:00 · reports.list", says: "Last week’s sends pulled", payload: '{ "campaigns": 3, "window": "7d" }', ms: 0 },
      { sys: S.sheets, kind: "check", action: "values.get(spend)", says: "Spend and leads by channel", payload: '{ "sheet": "Channel spend", "rows": 3 }', ms: 260 },
      { sys: S.agent, kind: "ai", action: "summarize(week)", says: "Summary · 2 suggestions", payload: '{ "suggestions": 2, "length": "short" }', ms: 1700 },
      { sys: S.slack, kind: "human", action: "approval.request", says: "Next test approved by marketing lead", payload: '{ "approver": "marketing lead" }', ms: 0 },
      { sys: S.notion, kind: "action", action: "pages.create", says: "Report archived", payload: '{ "database": "Campaign reports", "week": 14 }', ms: 230 },
    ],
  },
  {
    id: "inquiry-to-showing",
    team: "Real estate",
    title: "Inquiry to showing",
    summary: "A listing inquiry is answered while the buyer is still looking, qualified, and turned into a booked showing.",
    person: "The listing agent confirms every showing and answers any question about price or offers personally.",
    outcome: "Answered, qualified and booked",
    department: "Sales",
    industries: ["Real estate"],
    objective: "Never miss a lead",
    challenge: "Leads wait hours for a reply",
    steps: [
      { sys: S.gmail, kind: "trigger", action: "message.received", says: "Inquiry · 14 Alder Lane", payload: '{ "listing": "14 Alder Lane", "source": "listing portal" }', ms: 0 },
      { sys: S.agent, kind: "ai", action: "qualify(inquiry)", says: "Pre-approved · wants to view", payload: '{ "intent": "showing", "timeline": "this week" }', ms: 690 },
      { sys: S.hubspot, kind: "action", action: "contacts.upsert", says: "Buyer added · listing linked", payload: '{ "contact": 90417, "listing": "14 Alder Lane" }', ms: 240 },
      { sys: S.gmail, kind: "action", action: "messages.send", says: "Reply sent with showing times", payload: '{ "to": "buyer", "template": "showing-times" }', ms: 300 },
      { sys: S.calendly, kind: "action", action: "invitee.created", says: "Showing booked Fri 10:00", payload: '{ "event": "Showing", "length": 30 }', ms: 220 },
      { sys: S.slack, kind: "human", action: "approval.request", says: "Confirmed by listing agent", payload: '{ "approver": "listing agent" }', ms: 0 },
    ],
  },
  {
    id: "weekly-leadership-brief",
    team: "Executive ops",
    title: "Monday leadership brief",
    summary: "Pipeline, cash and support pulled into one page every Monday, written up, and checked by a person before it goes out.",
    person: "The chief of staff reads, edits and sends the brief. The agent drafts it and never sends it on its own.",
    outcome: "One reviewed page in every leader’s inbox",
    department: "Executive ops",
    industries: ["B2B SaaS", "Professional services", "Ecommerce"],
    objective: "Keep leadership informed",
    challenge: "Leadership numbers live in five different tools",
    steps: [
      { sys: S.hubspot, kind: "trigger", action: "cron Mon 07:00 · deals.search", says: "Pipeline pulled", payload: '{ "open_deals": 38, "window": "7d" }', ms: 0 },
      { sys: S.quickbooks, kind: "check", action: "reports.cashFlow", says: "Cash and receivables pulled", payload: '{ "report": "cash_flow", "aging": true }', ms: 620 },
      { sys: S.zendesk, kind: "check", action: "tickets.metrics", says: "Support week pulled", payload: '{ "tickets": 214, "window": "7d" }', ms: 480 },
      { sys: S.agent, kind: "ai", action: "compile(brief)", says: "Brief drafted · 3 items flagged", payload: '{ "length": "1 page", "flags": 3 }', ms: 2600 },
      { sys: S.gmail, kind: "human", action: "draft.review", says: "Edited and sent by chief of staff", payload: '{ "approver": "chief of staff", "edits": 3 }', ms: 0 },
      { sys: S.notion, kind: "action", action: "pages.create", says: "Archived to Leadership briefs", payload: '{ "database": "Leadership briefs", "week": 14 }', ms: 240 },
    ],
  },
  {
    id: "return-to-refund",
    team: "Customer ops",
    title: "Return to refund",
    summary: "A return request is checked against the order and your policy, approved where needed, refunded and answered.",
    person: "Refunds over a set amount, and anything outside policy, wait for a support lead.",
    outcome: "Checked, refunded and answered",
    department: "Customer ops",
    industries: ["Ecommerce"],
    objective: "Respond faster",
    challenge: "Customers wait too long for answers",
    steps: [
      { sys: S.zendesk, kind: "trigger", action: "ticket.created", says: "Return request · wrong size", payload: '{ "ticket": 5604, "intent": "return" }', ms: 0 },
      { sys: S.shopify, kind: "check", action: "orders.get(#1187)", says: "Order found · delivered 6 days ago", payload: '{ "order": 1187, "fulfillment": "delivered" }', ms: 260 },
      { sys: S.agent, kind: "ai", action: "check(return, policy)", says: "Eligible · inside the return window", payload: '{ "eligible": true, "days_left": 24 }', ms: 740 },
      { sys: S.slack, kind: "human", action: "approval.request", says: "Refund approved by support lead", payload: '{ "approver": "support lead", "amount": 128.0 }', ms: 0 },
      { sys: S.stripe, kind: "action", action: "refunds.create", says: "Refund issued · $128.00", payload: '{ "refund": "re_…7c1", "amount": 128.0 }', ms: 330 },
      { sys: S.zendesk, kind: "action", action: "ticket.update", says: "Reply sent · solved", payload: '{ "status": "solved", "tag": "refunded" }', ms: 220 },
    ],
  },
  {
    id: "proposal-with-approval",
    team: "Sales",
    title: "Proposal with approval",
    summary: "A deal reaching proposal gets a draft built from the discovery notes and your price book, approved and sent.",
    person: "Discounts beyond the rep’s limit wait for a sales lead, and the rep reviews and sends every proposal themselves.",
    outcome: "Priced, approved and sent",
    department: "Sales",
    industries: ["Professional services", "B2B SaaS"],
    objective: "Send proposals faster",
    challenge: "Proposals take days to go out",
    steps: [
      { sys: S.hubspot, kind: "trigger", action: "deal.propertyChange(stage)", says: "Deal moved to Proposal", payload: '{ "deal": "Torvelle Works", "stage": "proposal" }', ms: 0 },
      { sys: S.agent, kind: "ai", action: "draft(proposal, notes)", says: "Scope and phases drafted", payload: '{ "phases": 3, "weeks": 8 }', ms: 2900 },
      { sys: S.sheets, kind: "check", action: "price_book.lookup", says: "Priced from the price book", payload: '{ "lines": 4, "discount_requested": true }', ms: 280 },
      { sys: S.slack, kind: "human", action: "approval.request", says: "Discount approved by sales lead", payload: '{ "approver": "sales lead", "discount": 2000 }', ms: 0 },
      { sys: S.drive, kind: "action", action: "files.create(pdf)", says: "Proposal saved to the deal folder", payload: '{ "file": "Torvelle Works proposal.pdf" }', ms: 410 },
      { sys: S.gmail, kind: "human", action: "draft.review", says: "Reviewed and sent by the rep", payload: '{ "approver": "account executive" }', ms: 0 },
    ],
  },
  {
    id: "overdue-invoice-follow-up",
    team: "Finance",
    title: "Overdue invoice follow-up",
    summary: "Overdue invoices get a reminder that fits the customer and how late it is, and anything firmer waits for finance.",
    person: "Nothing beyond a polite reminder goes out without the finance lead. Calls, holds and payment plans are theirs to decide.",
    outcome: "Reminded, escalated with approval, logged",
    department: "Finance",
    industries: ["Professional services", "B2B SaaS", "Home services"],
    objective: "Get paid on time",
    challenge: "Chasing late invoices eats our week",
    steps: [
      { sys: S.quickbooks, kind: "trigger", action: "cron 08:00 · invoices.overdue", says: "3 invoices overdue", payload: '{ "overdue": 3, "total": 18400.0 }', ms: 0 },
      { sys: S.hubspot, kind: "check", action: "companies.get", says: "Account history pulled", payload: '{ "companies": 3, "open_tickets": 1 }', ms: 350 },
      { sys: S.agent, kind: "ai", action: "draft(reminders)", says: "2 reminders, 1 escalation", payload: '{ "reminders": 2, "escalations": 1 }', ms: 1400 },
      { sys: S.gmail, kind: "action", action: "messages.send", says: "Friendly reminders sent", payload: '{ "sent": 2, "template": "reminder" }', ms: 310 },
      { sys: S.slack, kind: "human", action: "approval.request", says: "Escalation approved by finance lead", payload: '{ "approver": "finance lead", "next": "call" }', ms: 0 },
      { sys: S.sheets, kind: "action", action: "values.append", says: "Logged to collections", payload: '{ "sheet": "Collections log", "rows": 3 }', ms: 180 },
    ],
  },
  {
    id: "missed-call-to-booking",
    team: "Home services",
    title: "Missed call to booked visit",
    summary: "A missed call gets a text back right away, the job is triaged, and a visit lands on the schedule.",
    person: "Anything urgent or unusual goes straight to the office to call back, and the model never quotes prices.",
    outcome: "Texted back, triaged and booked",
    department: "Customer ops",
    industries: ["Home services"],
    objective: "Never miss a lead",
    challenge: "Leads wait hours for a reply",
    steps: [
      { sys: S.twilio, kind: "trigger", action: "call.completed(no-answer)", says: "Missed call · texted back", payload: '{ "from": "(555) 014-2290", "reply": "sms" }', ms: 0 },
      { sys: S.agent, kind: "ai", action: "triage(job)", says: "Slow leak · book this week", payload: '{ "job": "leak", "urgency": "this week" }', ms: 620 },
      { sys: S.calendar, kind: "action", action: "events.insert", says: "Visit booked Thu 9:00", payload: '{ "tech": "Route 2", "length": 60 }', ms: 290 },
      { sys: S.hubspot, kind: "action", action: "contacts.upsert", says: "Customer and job saved", payload: '{ "contact": 90533, "job": "leak under sink" }', ms: 230 },
      { sys: S.twilio, kind: "action", action: "messages.create", says: "Confirmation texted", payload: '{ "to": "(555) 014-2290", "template": "visit-booked" }', ms: 160 },
    ],
  },
];

/** The flows the home page plays, in order. */
export const HOME_FLOWS = ["order-to-books", "lead-to-meeting", "ticket-to-resolution", "invoice-to-bill", "incident-to-fix"];

/** The systems a flow runs across, in order of first use. The agent is ours, not part of the stack. */
export function stackOf(flow: Flow): FlowSystem[] {
  const out: FlowSystem[] = [];
  for (const { sys } of flow.steps) if (sys.mono !== "AI" && !out.some((x) => x.name === sys.name)) out.push(sys);
  return out;
}
