import { SCREENS, type Screen } from "./flow-screens";
import type { FlowSystem } from "./flows";

/*
 * The tools each team job works in, as the homepage's team surface shows
 * them: the agent's queue on one side, and on the other the systems it is
 * acting in at that moment, one app window at a time with the rest of the
 * stack in tabs beside it. Every record is an example (fictional companies
 * and people), drawn with the same app screens as the automation flows.
 */

export type Desk = {
  sys: FlowSystem;
  screen: Screen;
  doing: string;
  done: string;
};

const HUBSPOT: FlowSystem = { name: "HubSpot", logo: "hubspot" };
const GMAIL: FlowSystem = { name: "Gmail", logo: "gmail" };
const CAL: FlowSystem = { name: "Google Calendar", logo: "googlecalendar" };
const SLACK: FlowSystem = { name: "Slack" };
const NOTION: FlowSystem = { name: "Notion", logo: "notion" };
const ZENDESK: FlowSystem = { name: "Zendesk", logo: "zendesk" };
const SHOPIFY: FlowSystem = { name: "Shopify", logo: "shopify" };
const STRIPE: FlowSystem = { name: "Stripe", logo: "stripe" };
const QBO: FlowSystem = { name: "QuickBooks", logo: "quickbooks" };
const AIRTABLE: FlowSystem = { name: "Airtable", logo: "airtable" };
const SHEETS: FlowSystem = { name: "Google Sheets", logo: "googlesheets" };
const DRIVE: FlowSystem = { name: "Google Drive", logo: "googledrive" };
const TWILIO: FlowSystem = { name: "Twilio", mono: "Tw" };
const PG: FlowSystem = { name: "PostgreSQL", logo: "postgresql" };
const TERM: FlowSystem = { name: "Terminal", mono: ">_" };
const SNOW: FlowSystem = { name: "Snowflake", logo: "snowflake" };
const GITHUB: FlowSystem = { name: "GitHub", logo: "github" };
const LINEAR: FlowSystem = { name: "Linear", logo: "linear" };

const at = (flow: string, i: number) => SCREENS[flow][i];

export const DESKS: Record<string, Desk[]> = {
  "Inbound qualification": [
    {
      sys: HUBSPOT,
      screen: at("lead-to-meeting", 1),
      doing: "Enriching contact",
      done: "Contact enriched",
    },
    {
      sys: GMAIL,
      screen: {
        t: "email",
        folder: "Drafts",
        from: "Jonah Pryce",
        to: "dana@bellweir…",
        subject: "Re: Demo request",
        body: [
          "Hi Dana, thanks for reaching out.",
          "Teams your size usually start with support triage. Does Friday at 10:30 work for a 30-minute call?",
        ],
        time: "9:12 AM",
      },
      doing: "Writing the reply",
      done: "Reply sent",
    },
    {
      sys: CAL,
      screen: at("lead-to-meeting", 3),
      doing: "Booking the slot",
      done: "Fri 10:30 booked",
    },
    {
      sys: SLACK,
      screen: {
        t: "chat",
        channel: "sales-approvals",
        text: "Dellwyn Dental Group asks for a discount outside the rules. Offer the annual terms instead?",
        fields: [
          ["Rep", "Jonah Pryce"],
          ["Fit", "Strong"],
        ],
        actions: ["Approve", "Edit"],
        approved: "Approved by Jonah",
        time: "9:20 AM",
        before: "8:47 AM",
      },
      doing: "Asking a rep",
      done: "Approved",
    },
  ],
  "Research briefs": [
    {
      sys: NOTION,
      screen: {
        t: "doc",
        icon: "📄",
        title: "Brief · Brindlecove Health",
        space: "Sales",
        blocks: [
          "Opened 3 clinics in 2026; a new COO started in March.",
          "Hiring front-desk staff at every location.",
          "Likely pain: intake and scheduling across sites.",
        ],
        hl: [2],
        note: "6 sources linked",
      },
      doing: "Writing the brief",
      done: "Brief written",
    },
    {
      sys: HUBSPOT,
      screen: {
        t: "crm",
        kind: "Company",
        name: "Brindlecove Health",
        sub: "Prospect · Healthcare",
        props: [
          ["Locations", "3 clinics"],
          ["Next meeting", "Fri 9:00"],
          ["Owner", "AE · East"],
          ["Brief", "Attached"],
        ],
        toast: "Brief attached to the company",
      },
      doing: "Attaching the brief",
      done: "Record updated",
    },
    {
      sys: CAL,
      screen: {
        t: "calendar",
        day: "Fri 18",
        title: "Brindlecove Health · Intro",
        time: "9:00 – 9:30",
        who: ["AE · East", "COO · Brindlecove"],
        today: "Thu 17",
        now: 0.4,
      },
      doing: "Adding prep notes",
      done: "Brief on the invite",
    },
  ],
  "Follow-up drafting": [
    {
      sys: SLACK,
      screen: {
        t: "chat",
        channel: "sales-west",
        text: "Recap for Tolliver Cafe Group is drafted. It sends when you approve it.",
        fields: [
          ["Next steps", "3"],
          ["Pilot", "Q1"],
        ],
        actions: ["Approve", "Edit"],
        approved: "Approved by the rep",
      },
      doing: "Waiting on the rep",
      done: "Approved by the rep",
    },
    {
      sys: GMAIL,
      screen: {
        t: "email",
        folder: "Drafts",
        from: "Jonah Pryce",
        to: "marisol@tolliver…",
        subject: "Recap: discovery call and next steps",
        body: [
          "Hi Marisol, thanks for the time today.",
          "Next steps: two sample tickets from your team, a security review, and a pilot plan for Q1.",
        ],
      },
      doing: "Sending the recap",
      done: "Recap sent",
    },
    {
      sys: HUBSPOT,
      screen: {
        t: "crm",
        kind: "Deal",
        name: "Tolliver Cafe Group · Automation",
        sub: "Pipeline: New business",
        props: [
          ["Owner", "Jonah Pryce"],
          ["Next step", "Pilot plan in Q1"],
        ],
        stage: ["Discovery", "Demo", "Proposal", "Closed won"],
        at: 1,
      },
      doing: "Moving the deal",
      done: "Stage: Demo",
    },
  ],

  "Triage and routing": [
    {
      sys: ZENDESK,
      screen: at("ticket-to-resolution", 0),
      doing: "Reading the ticket",
      done: "Tagged: shipping",
    },
    {
      sys: ZENDESK,
      screen: {
        t: "ticket",
        id: "#5522",
        subject: "Charged twice",
        requester: "Renata Solis",
        message: "I see two charges for the same order, four minutes apart.",
        tags: ["billing", "urgent"],
      },
      doing: "Setting priority",
      done: "Billing · urgent",
    },
    {
      sys: SLACK,
      screen: {
        t: "chat",
        channel: "support",
        text: "Ticket #5523 · SSO login failing (Okta error 400). Routed to tier 2 with the reason attached.",
        fields: [
          ["Priority", "High"],
          ["Queue", "Tier 2"],
        ],
      },
      doing: "Posting to #support",
      done: "Tier 2 told",
    },
  ],
  "Grounded answers": [
    {
      sys: NOTION,
      screen: at("ticket-to-resolution", 2),
      doing: "Finding the policy",
      done: "Policy §2 cited",
    },
    {
      sys: ZENDESK,
      screen: at("ticket-to-resolution", 3),
      doing: "Drafting the reply",
      done: "Reply drafted",
    },
    {
      sys: SLACK,
      screen: at("ticket-to-resolution", 4),
      doing: "Asking a lead",
      done: "Approved",
    },
  ],
  "Account context": [
    {
      sys: ZENDESK,
      screen: at("return-to-refund", 0),
      doing: "Reading the ticket",
      done: "Ticket read",
    },
    {
      sys: SHOPIFY,
      screen: at("return-to-refund", 1),
      doing: "Loading orders",
      done: "Order #1187 found",
    },
    {
      sys: STRIPE,
      screen: {
        t: "payment",
        label: "Subscription",
        amount: "$147.00",
        customer: "Riley Chen · Pro plan",
        method: "Visa •••• 1881",
        riskLabel: "Plan",
        risk: "Pro · 3 seats since 2024",
        events: ["Invoice paid", "Subscription renewed", "Receipt emailed"],
      },
      doing: "Reading billing",
      done: "Plan on the card",
    },
  ],

  "Document intake": [
    {
      sys: GMAIL,
      screen: {
        t: "email",
        folder: "Inbox",
        from: "Torvelle Works LLC",
        to: "vendors@quillfern…",
        subject: "W-9 for vendor setup",
        body: [
          "Hi, attached is our W-9 as requested.",
          "Remit-to address is on page 1.",
        ],
        attach: "W-9_Torvelle.pdf",
      },
      doing: "Reading the PDF",
      done: "Fields extracted",
    },
    {
      sys: AIRTABLE,
      screen: {
        t: "table",
        app: "airtable",
        title: "Vendors",
        cols: ["Vendor", "EIN", "Tax class", "Status"],
        rows: [
          ["Kettleby Supply", "••-•••4417", "C corp", "Active"],
          ["Torvelle Works LLC", "••-•••2290", "LLC", "Created"],
          ["Mallowpine Co.", "••-•••8812", "S corp", "Active"],
        ],
        hl: 1,
      },
      doing: "Creating the vendor",
      done: "Vendor created",
    },
    {
      sys: DRIVE,
      screen: {
        t: "files",
        path: ["Shared drives", "Vendors", "Torvelle Works"],
        files: [
          ["W-9_Torvelle.pdf", "pdf"],
          ["Vendor setup", "doc"],
          ["Bank details check", "sheet"],
        ],
      },
      doing: "Filing the original",
      done: "Filed",
    },
  ],
  "Scheduling and dispatch": [
    {
      sys: TWILIO,
      screen: {
        t: "sms",
        contact: "Customer · Austin",
        number: "(555) 014-3381",
        thread: [["them", "AC stopped blowing cold this morning."]],
        reply:
          "Luis can be there today between 1 and 3 PM. Reply YES to confirm.",
        answer: "YES",
      },
      doing: "Texting the customer",
      done: "Confirmed by text",
    },
    {
      sys: CAL,
      screen: {
        t: "calendar",
        day: "Wed 16",
        title: "HVAC repair · Austin",
        time: "1:00 – 3:00",
        who: ["Luis R.", "Customer"],
      },
      doing: "Booking the tech",
      done: "Luis R. booked",
    },
    {
      sys: SLACK,
      screen: {
        t: "chat",
        channel: "dispatch",
        text: "Install in Round Rock, Thu morning: Dee and Sam would go into overtime. Approve?",
        fields: [
          ["Crew", "Dee + Sam"],
          ["Truck", "4"],
        ],
        actions: ["Approve", "Reassign"],
        approved: "Approved by dispatch",
      },
      doing: "Asking dispatch",
      done: "Approved",
    },
  ],
  Reconciliation: [
    {
      sys: PG,
      screen: at("nightly-reconciliation", 0),
      doing: "Counting orders",
      done: "1,873 orders",
    },
    {
      sys: SNOW,
      screen: at("nightly-reconciliation", 2),
      doing: "Matching rows",
      done: "2 unmatched",
    },
    {
      sys: SLACK,
      screen: at("nightly-reconciliation", 4),
      doing: "Posting the summary",
      done: "Explained",
    },
  ],

  "Invoice matching": [
    {
      sys: GMAIL,
      screen: at("invoice-to-bill", 0),
      doing: "Reading the invoice",
      done: "INV-7710 read",
    },
    {
      sys: AIRTABLE,
      screen: at("invoice-to-bill", 2),
      doing: "Matching the PO",
      done: "PO-4417 matched",
    },
    {
      sys: QBO,
      screen: at("invoice-to-bill", 3),
      doing: "Booking the bill",
      done: "Bill B-1188 booked",
    },
    {
      sys: SLACK,
      screen: {
        t: "chat",
        channel: "ap-approvals",
        text: "INV-2209 from Mallowpine Co. is $40 over PO-4415 for freight. Approve the variance?",
        fields: [
          ["Invoice", "$1,960.00"],
          ["PO", "$1,920.00"],
        ],
        actions: ["Approve", "Hold"],
        approved: "Approved by AP lead",
      },
      doing: "Asking AP",
      done: "Variance approved",
    },
  ],
  "Collections nudges": [
    {
      sys: QBO,
      screen: at("overdue-invoice-follow-up", 0),
      doing: "Reading receivables",
      done: "3 overdue",
    },
    {
      sys: GMAIL,
      screen: at("overdue-invoice-follow-up", 3),
      doing: "Sending a reminder",
      done: "Reminder sent",
    },
    {
      sys: SLACK,
      screen: at("overdue-invoice-follow-up", 4),
      doing: "Asking finance",
      done: "Call approved",
    },
  ],
  "Close prep": [
    {
      sys: QBO,
      screen: at("weekly-leadership-brief", 1),
      doing: "Pulling balances",
      done: "Balances pulled",
    },
    {
      sys: SHEETS,
      screen: {
        t: "table",
        app: "sheets",
        title: "Close checklist · November",
        cols: ["Task", "Owner", "Status"],
        rows: [
          ["Bank rec · operating", "Agent", "Done"],
          ["Bank rec · card", "Controller", "Off $112.40"],
          ["Accruals", "Agent", "Done"],
          ["Prepaids", "Agent", "Ready"],
        ],
        hl: 1,
      },
      doing: "Updating the checklist",
      done: "9 of 11 done",
    },
    {
      sys: QBO,
      screen: {
        t: "receipt",
        doc: "Journal entry JE-0412",
        party: "Card processing fees",
        lines: [
          ["Merchant fees", "$112.40"],
          ["Card clearing", "($112.40)"],
        ],
        total: "$0.00",
        badge: "Draft · controller posts",
      },
      doing: "Drafting the entry",
      done: "Entry drafted",
    },
  ],

  "Contract review": [
    {
      sys: GMAIL,
      screen: {
        t: "email",
        folder: "Inbox",
        from: "Bellweir Logistics · Legal",
        to: "legal@quillfern…",
        subject: "MSA on our paper",
        body: [
          "Hi, attached is our standard MSA for your review.",
          "Happy to discuss any changes on a call.",
        ],
        attach: "Bellweir_MSA_v3.pdf",
      },
      doing: "Reading the draft",
      done: "18 pages read",
    },
    {
      sys: NOTION,
      screen: {
        t: "doc",
        icon: "⚖️",
        title: "Contract playbook · MSA",
        space: "Legal",
        blocks: [
          "Liability cap: twelve months of fees, never unlimited.",
          "Auto-renewal: allowed with 60 days' notice.",
          "Venue: our home state or a neutral one.",
        ],
        hl: [0],
        note: "3 deviations found",
      },
      doing: "Checking the playbook",
      done: "3 deviations",
    },
    {
      sys: DRIVE,
      screen: {
        t: "files",
        path: ["Shared drives", "Legal", "Bellweir Logistics"],
        files: [
          ["Bellweir_MSA_v3.pdf", "pdf"],
          ["MSA redline · for counsel", "doc"],
          ["Deviation summary", "sheet"],
        ],
      },
      doing: "Saving the redline",
      done: "Redline for counsel",
    },
  ],
  "Policy questions": [
    {
      sys: NOTION,
      screen: {
        t: "doc",
        icon: "📘",
        title: "Expense policy",
        space: "People & policies",
        blocks: [
          "4.1 Travel is booked through the travel desk.",
          "4.2 Home-office equipment up to $150 a year, with a receipt.",
          "4.3 Anything else needs a manager's approval.",
        ],
        hl: [1],
      },
      doing: "Finding the section",
      done: "§4.2 cited",
    },
    {
      sys: SLACK,
      screen: {
        t: "chat",
        channel: "ask-hr",
        text: "Jordan asked: can I expense a laptop stand? Yes, up to $150 a year with a receipt (Expense policy §4.2).",
        fields: [["Source", "Expense policy §4.2"]],
      },
      doing: "Answering in thread",
      done: "Answered",
    },
    {
      sys: SLACK,
      screen: {
        t: "chat",
        channel: "ask-legal",
        text: "Ana asked whether a customer's logo can go in a sales deck. Not covered by policy, so it goes to counsel.",
        actions: ["Take it", "Reassign"],
        approved: "Counsel answered in thread",
      },
      doing: "Escalating",
      done: "Counsel answered",
    },
  ],
  "Evidence collection": [
    {
      sys: DRIVE,
      screen: {
        t: "files",
        path: ["Shared drives", "Audit", "SOC 2 · Q4"],
        files: [
          ["CC6.1 · Access reviews", "folder"],
          ["CC7.2 · Incident log", "folder"],
          ["Manifest", "sheet"],
        ],
      },
      doing: "Building the folder",
      done: "Folder built",
    },
    {
      sys: LINEAR,
      screen: {
        t: "issue",
        key: "SEC-88",
        title: "Q4 access review · export evidence",
        status: "Done",
        priority: "Medium",
        team: "Security",
        labels: ["soc2", "evidence"],
        body: "Exports from Okta, GitHub and AWS attached; reviewer sign-off recorded.",
      },
      doing: "Linking the tickets",
      done: "2 tickets linked",
    },
    {
      sys: SLACK,
      screen: {
        t: "chat",
        channel: "compliance",
        text: "Evidence for CC6.1 is ready to share with the auditor. Approve sharing?",
        fields: [
          ["Files", "3 exports"],
          ["Tickets", "2"],
        ],
        actions: ["Approve", "Hold"],
        approved: "Approved by compliance",
      },
      doing: "Asking compliance",
      done: "Sharing approved",
    },
  ],

  "Internal tools": [
    {
      sys: PG,
      screen: {
        t: "terminal",
        prompt: "admin=#",
        lines: [
          "SELECT id, amount, status FROM refund_requests WHERE id IN (318, 319);",
          " id  | amount | status",
          "-----+--------+----------------",
          " 318 |  84.00 | within_policy",
          " 319 | 620.00 | needs_approval",
        ],
      },
      doing: "Loading requests",
      done: "2 requests loaded",
    },
    {
      sys: SLACK,
      screen: {
        t: "chat",
        channel: "refund-approvals",
        text: "Refund request #319 for $620.00 is over the $500 limit. Approve?",
        fields: [
          ["Order", "#1204"],
          ["Limit", "$500.00"],
        ],
        actions: ["Approve", "Decline"],
        approved: "Approved by support manager",
      },
      doing: "Asking a manager",
      done: "Approved",
    },
    {
      sys: STRIPE,
      screen: {
        t: "payment",
        label: "Refund",
        amount: "$620.00",
        customer: "Request #319",
        method: "Mastercard •••• 5521",
        riskLabel: "Approver",
        risk: "Support manager",
        events: ["Refund requested", "Refund succeeded", "Audit entry written"],
      },
      doing: "Refunding",
      done: "Refunded, logged",
    },
  ],
  "AI features in your product": [
    {
      sys: GITHUB,
      screen: {
        t: "commits",
        repo: "quillfern/app",
        items: [
          [
            "c41e9a0",
            "summaries: tighten the prompt for long threads",
            "ai",
            true,
          ],
          ["9b27d13", "search: add the hybrid retriever", "ai"],
          ["5e80f4c", "assistant: register the order lookup tool", "ai"],
        ],
      },
      doing: "Reading the PR",
      done: "PR #412 read",
    },
    {
      sys: TERM,
      screen: {
        t: "terminal",
        prompt: "$",
        lines: [
          "npm run eval -- summaries",
          "240 cases · 236 passed · 4 to review",
          "report: evals/summaries-v2.html",
        ],
      },
      doing: "Running evals",
      done: "236 of 240 pass",
    },
    {
      sys: LINEAR,
      screen: {
        t: "issue",
        key: "AI-412",
        title: "Summaries v2 · review 4 eval failures",
        status: "In review",
        priority: "High",
        team: "AI",
        labels: ["evals", "flagged"],
        body: "Four long-thread cases lose the last decision. Rollout stays at the team flag until the lead approves.",
      },
      doing: "Filing the review",
      done: "Lead assigned",
    },
  ],
  "Integration layer": [
    {
      sys: SHOPIFY,
      screen: at("order-to-books", 0),
      doing: "Receiving orders/create",
      done: "Delivered to 3",
    },
    {
      sys: TERM,
      screen: {
        t: "terminal",
        prompt: "$",
        lines: [
          "tail -f webhooks.log",
          "orders/create   #1042    200  180 ms  → erp, crm, sheets",
          "invoice.paid    in_8812  retry 2 of 5 · ERP timeout",
          "contact.update  409      schema mismatch · paused",
        ],
      },
      doing: "Watching deliveries",
      done: "1 paused",
    },
    {
      sys: SLACK,
      screen: {
        t: "chat",
        channel: "integrations",
        text: "contact.update from HubSpot is paused: a field was removed upstream. Map it and replay 14 events?",
        fields: [
          ["Owner", "Integrations"],
          ["Held", "14 events"],
        ],
        actions: ["Map and replay", "Hold"],
        approved: "Mapped by the owner · 14 events replayed",
      },
      doing: "Telling the owner",
      done: "Replayed",
    },
  ],
};
