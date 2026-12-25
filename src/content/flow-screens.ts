/*
 * What each step of an example flow looks like inside the tool it touches:
 * simplified recreations of familiar interfaces, filled with example data.
 * They are drawings, not screenshots, and are labeled as illustrative
 * wherever they render. One entry per step, in step order.
 */

type Tone = "ok" | "warn" | "bad" | "info" | "muted";

export type Screen =
  | {
      t: "order";
      id: string;
      customer: string;
      items: [string, number, string][];
      total: string;
      badges: [string, Tone][];
      /** Heading over the line items (default: "Unfulfilled (n)"). */
      itemsLabel?: string;
      /** The arrival toast; false for an order that is looked up, not placed. */
      toast?: string | false;
      /** The second panel's last row (default: fraud analysis). */
      side?: [string, string];
    }
  | { t: "payment"; amount: string; customer: string; method: string; risk: string; events: string[]; label?: string; riskLabel?: string }
  | { t: "agent"; task: string; input: string; out: [string, string][]; verdict: string; tone: Tone }
  | { t: "receipt"; doc: string; party: string; lines: [string, string][]; total: string; badge: string }
  /** `time` is when the message was written (default: "2:03 PM"). */
  | { t: "email"; folder: string; from: string; to: string; subject: string; body: string[]; attach?: string; attachNote?: string; sent?: boolean; time?: string }
  /** `time` is when the bot posted (default: "2:02 PM"); `before` when the earlier message in the channel was (default: "1:48 PM"). */
  | { t: "chat"; channel: string; text: string; fields?: [string, string][]; actions?: string[]; approved?: string; time?: string; before?: string }
  | { t: "form"; title: string; answers: [string, string][] }
  | {
      t: "crm";
      kind: "Contact" | "Deal" | "Company";
      name: string;
      sub: string;
      props: [string, string][];
      stage?: string[];
      at?: number;
      /** Who an "Unassigned" owner becomes (default: "AE · West"). */
      assign?: string;
      toast?: string;
      /** When the activity in the feed happened (default: "Today 2:02 PM"). */
      when?: string;
    }
  /** `today` is the day the current-time line is drawn in, `now` how many hours past 9 AM it sits (default: Wednesday 16, a little after 10). */
  | { t: "calendar"; day: string; title: string; time: string; who: string[]; today?: string; now?: number }
  | { t: "ticket"; id: string; subject: string; requester: string; message: string; draft?: string; tags: string[]; solved?: boolean }
  /** `space` is the Notion teamspace the page sits in (default: "Support handbook"). */
  | { t: "doc"; icon: string; title: string; blocks: string[]; hl: number[]; note?: string; space?: string }
  | { t: "table"; app: "airtable" | "sheets" | "snowflake"; title: string; cols: string[]; rows: string[][]; hl: number; sql?: string }
  | { t: "chart"; issue: string; where: string; events: string; series: number[] }
  | { t: "commits"; repo: string; items: [string, string, string, boolean?][] }
  | { t: "issue"; key: string; title: string; status: string; priority: string; team: string; labels: string[]; body: string }
  | { t: "incident"; title: string; service: string; urgency: string; oncall: string; steps: [string, string][] }
  | { t: "tasks"; project: string; sections: [string, [string, string, string][]][] }
  | { t: "files"; path: string[]; files: [string, string][] }
  | { t: "esign"; doc: string; signers: [string, string][] }
  | { t: "terminal"; prompt: string; lines: string[] }
  /** A dashboard: headline tiles, a short list, and what the agent flags from it. */
  | { t: "metrics"; title: string; period: string; tiles: [string, string, string][]; rows: [string, string, Tone][]; flag: string }
  /** An email campaign being checked and scheduled. */
  | { t: "campaign"; name: string; checks: [string, string][]; when: string }
  /** A text conversation: earlier messages, the reply being written, and the answer that comes back. */
  | { t: "sms"; contact: string; number: string; event?: string; thread: ["them" | "us", string][]; reply: string; answer?: string };

export const SCREENS: Record<string, Screen[]> = {
  "order-to-books": [
    {
      t: "order",
      id: "#1042",
      customer: "Odile Fenner · returning customer",
      items: [
        ["Linen duvet cover · Queen", 1, "$540.00"],
        ["Sateen sheet set · Queen", 1, "$420.00"],
        ["Pillowcase pair", 2, "$280.00"],
      ],
      total: "$1,240.00",
      badges: [
        ["Paid", "muted"],
        ["Unfulfilled", "warn"],
      ],
    },
    { t: "payment", amount: "$1,240.00", customer: "Odile Fenner", method: "Visa •••• 4242", risk: "Normal", events: ["Payment authorized", "Payment captured", "Payout scheduled"] },
    { t: "agent", task: "Score order risk", input: "Order #1042 · $1,240 · 3 items · returning customer", out: [["risk", "0.08"], ["signals", "repeat buyer, AVS match"], ["action", "ship"]], verdict: "Low risk · release to fulfillment", tone: "ok" },
    {
      t: "receipt",
      doc: "Sales Receipt SR-2291",
      party: "Odile Fenner",
      lines: [
        ["Linen duvet cover", "$540.00"],
        ["Sateen sheet set", "$420.00"],
        ["Pillowcase pair × 2", "$280.00"],
      ],
      total: "$1,240.00",
      badge: "Deposited to Undeposited Funds",
    },
    { t: "email", folder: "Sent", from: "Quillfern Home", to: "odile@…", subject: "Your order #1042 is confirmed", body: ["Hi Odile, thanks for your order.", "We’re packing it now and will send tracking as soon as it ships."], sent: true },
    { t: "chat", channel: "orders", text: "High-value order #1042 · $1,240.00 · low risk, released to fulfillment", fields: [["Customer", "Odile Fenner"], ["Items", "3"]] },
  ],
  "lead-to-meeting": [
    { t: "form", title: "Book a demo", answers: [["Company", "Bellweir Logistics"], ["Team size", "50–200"], ["What are you hoping to automate?", "Support triage and order follow-ups"], ["Work email", "dana@bellweir.example"]] },
    { t: "crm", kind: "Contact", name: "Dana Ortiz", sub: "Head of Operations · Bellweir Logistics", props: [["Lifecycle stage", "Lead"], ["Source", "Demo form"], ["Company size", "50–200"], ["Owner", "Unassigned"]], assign: "Jonah Pryce", when: "Today 9:12 AM" },
    { t: "agent", task: "Qualify inbound lead", input: "Bellweir Logistics · 50–200 · ops lead · support + order automation", out: [["fit", "strong"], ["segment", "mid-market"], ["route", "Jonah Pryce"]], verdict: "Qualified · book discovery with Jonah", tone: "ok" },
    { t: "calendar", day: "Fri 18", title: "Bellweir Logistics · Discovery", time: "10:30 – 11:00", who: ["Dana Ortiz", "Jonah Pryce"], today: "Thu 17", now: 0.2 },
    { t: "chat", channel: "sales-west", text: "New qualified demo: Bellweir Logistics booked Fri 10:30. Brief attached.", fields: [["Fit", "Strong"], ["Segment", "Mid-market"]], time: "9:13 AM", before: "8:47 AM" },
    { t: "crm", kind: "Deal", name: "Bellweir Logistics · Automation", sub: "Pipeline: New business", props: [["Owner", "Jonah Pryce"], ["Close date", "Next quarter"]], stage: ["Discovery", "Demo", "Proposal", "Closed won"], at: 0, when: "Today 9:13 AM" },
  ],
  "ticket-to-resolution": [
    { t: "ticket", id: "#5521", subject: "Where is my order?", requester: "Sam Patel", message: "My order was due Monday and the tracking hasn’t moved in three days.", tags: ["email", "new"] },
    { t: "agent", task: "Classify ticket", input: "“due Monday … tracking hasn’t moved in three days”", out: [["intent", "late_delivery"], ["urgency", "medium"], ["sentiment", "frustrated"]], verdict: "Shipping · route to tier 1 with draft", tone: "info" },
    { t: "doc", icon: "📦", title: "Shipping policy", blocks: ["Orders ship within two business days.", "If tracking has not updated for 72 hours, offer a free reship or a full refund.", "Refunds over $200 need a lead’s approval."], hl: [1] },
    { t: "ticket", id: "#5521", subject: "Where is my order?", requester: "Sam Patel", message: "My order was due Monday and the tracking hasn’t moved in three days.", draft: "Sorry about the wait, Sam. Your tracking hasn’t updated in over 72 hours, so we’ll reship today at no cost and send the new tracking number.", tags: ["shipping", "ai-draft"] },
    { t: "chat", channel: "support-approvals", text: "Draft reply for #5521 (reship, policy §2). Approve?", actions: ["Approve", "Edit"], approved: "Approved by support lead" },
    { t: "ticket", id: "#5521", subject: "Where is my order?", requester: "Sam Patel", message: "My order was due Monday and the tracking hasn’t moved in three days.", draft: "Sorry about the wait, Sam. Your tracking hasn’t updated in over 72 hours, so we’ll reship today at no cost and send the new tracking number.", tags: ["shipping", "solved"], solved: true },
  ],
  "invoice-to-bill": [
    { t: "email", folder: "Inbox", from: "Kettleby Supply · Billing", to: "ap@quillfern…", subject: "Invoice INV-7710", body: ["Please find attached invoice INV-7710 for PO-4417.", "Payment terms: Net 30."], attach: "INV-7710.pdf" },
    { t: "agent", task: "Extract invoice", input: "INV-7710.pdf · 1 page", out: [["vendor", "Kettleby Supply"], ["po", "PO-4417"], ["amount", "$3,180.00"], ["lines", "4"]], verdict: "Extracted · confidence high on all fields", tone: "ok" },
    {
      t: "table",
      app: "airtable",
      title: "Purchase orders",
      cols: ["PO", "Vendor", "Amount", "Status"],
      rows: [
        ["PO-4415", "Mallowpine Co.", "$1,920.00", "Received"],
        ["PO-4416", "Corvanne", "$640.00", "Open"],
        ["PO-4417", "Kettleby Supply", "$3,180.00", "Matched"],
        ["PO-4418", "Torvelle Works", "$2,205.00", "Open"],
      ],
      hl: 2,
    },
    { t: "receipt", doc: "Bill B-1188", party: "Kettleby Supply", lines: [["Packaging · cartons", "$1,420.00"], ["Labels", "$360.00"], ["Pallet wrap", "$900.00"], ["Freight", "$500.00"]], total: "$3,180.00", badge: "Due in 30 days" },
    {
      t: "table",
      app: "sheets",
      title: "AP register",
      cols: ["Date", "Vendor", "Bill", "Amount"],
      rows: [
        ["Oct 20", "Mallowpine Co.", "B-1186", "$1,920.00"],
        ["Oct 21", "Corvanne", "B-1187", "$640.00"],
        ["Oct 22", "Kettleby Supply", "B-1188", "$3,180.00"],
      ],
      hl: 2,
    },
  ],
  "incident-to-fix": [
    { t: "chart", issue: "TypeError: Cannot read properties of null (reading 'region')", where: "checkout-api · /v1/tax/quote", events: "412 events in 5 min", series: [2, 3, 2, 4, 3, 2, 3, 5, 4, 3, 18, 46, 71, 88, 92] },
    {
      t: "commits",
      repo: "quillfern/checkout-api",
      items: [
        ["a91f3c2", "tax: read region from address object", "payments", true],
        ["7c10e88", "chore: bump dependencies", "platform"],
        ["e02b9d1", "copy: update checkout labels", "web"],
      ],
    },
    { t: "agent", task: "Summarize incident", input: "Sentry issue + 3 deploys in window", out: [["likely cause", "a91f3c2 · null region"], ["blast radius", "checkout tax quotes"], ["suggest", "revert or guard null"]], verdict: "Likely cause found · medium confidence", tone: "warn" },
    { t: "issue", key: "PAY-219", title: "Tax quote fails when address has no region", status: "Todo", priority: "Urgent", team: "Payments", labels: ["incident", "checkout"], body: "Spike began 3 minutes after a91f3c2. Null region on international addresses." },
    { t: "incident", title: "Checkout errors above threshold", service: "checkout-api", urgency: "High", oncall: "Payments on-call", steps: [["Triggered", "14:02"], ["Notified on-call", "14:02"], ["Acknowledged", "—"]] },
    { t: "chat", channel: "incidents", text: "Checkout tax quotes failing since 14:02. Likely a91f3c2. Issue PAY-219, on-call paged.", fields: [["Severity", "High"], ["Issue", "PAY-219"]] },
  ],
  "signed-to-kickoff": [
    { t: "esign", doc: "Bellweir Logistics · Master Services Agreement", signers: [["Dana Ortiz · Bellweir Logistics", "Signed"], ["Account lead", "Signed"]] },
    { t: "crm", kind: "Deal", name: "Bellweir Logistics · Automation", sub: "Pipeline: New business", props: [["Owner", "Jonah Pryce"], ["Contract", "Annual"]], stage: ["Discovery", "Demo", "Proposal", "Closed won"], at: 3 },
    {
      t: "tasks",
      project: "Bellweir Logistics · Onboarding",
      sections: [
        ["Week 1", [["Kickoff call", "Account lead", "Mon"], ["Access to systems", "Bellweir Logistics IT", "Tue"], ["Map first process", "Automation lead", "Wed"]]],
        ["Week 2", [["Prototype on real data", "Engineering", "Fri"]]],
      ],
    },
    { t: "files", path: ["Shared drives", "Clients", "Bellweir Logistics"], files: [["Onboarding", "folder"], ["Master Services Agreement.pdf", "pdf"], ["Process map", "doc"], ["Access checklist", "sheet"]] },
    { t: "email", folder: "Drafts", from: "Account lead", to: "dana@bellweir…", subject: "Welcome aboard, Bellweir Logistics", body: ["Hi Dana, welcome aboard.", "Your onboarding folder and kickoff invite are on the way. Here’s what the first two weeks look like."] },
    { t: "calendar", day: "Mon 21", title: "Bellweir Logistics · Kickoff", time: "11:00 – 11:45", who: ["Dana Ortiz", "Account lead", "+3"] },
  ],
  "nightly-reconciliation": [
    { t: "terminal", prompt: "recon=#", lines: ["SELECT count(*) FROM orders WHERE paid_at::date = current_date - 1;", " count ", "-------", "  1873", "(1 row)"] },
    { t: "payment", amount: "$148,920.40", customer: "3 payouts", method: "Bank account •••• 6789", risk: "—", events: ["Payout created", "Payout in transit", "Payout paid"] },
    {
      t: "table",
      app: "snowflake",
      title: "RECON.DAILY_MATCH",
      sql: "MERGE INTO recon.daily_match USING …",
      cols: ["STATUS", "ROWS"],
      rows: [
        ["MATCHED", "1,871"],
        ["UNMATCHED", "2"],
      ],
      hl: 1,
    },
    { t: "agent", task: "Explain exceptions", input: "2 unmatched rows · orders vs payouts", out: [["cause", "partial refunds"], ["timing", "refunds after cutoff"], ["action", "none · will clear tomorrow"]], verdict: "Explained · no money missing", tone: "ok" },
    { t: "chat", channel: "finance", text: "Nightly reconciliation: 1,871 of 1,873 matched. 2 partial refunds after cutoff; will clear tomorrow.", fields: [["Exceptions", "2"], ["Action", "None"]] },
  ],
  "brief-to-publish": [
    {
      t: "doc",
      icon: "📝",
      title: "Brief · Spring buyer guide", space: "Marketing",
      blocks: [
        "Audience: operations leads at companies of 20 to 200 people.",
        "Goal: help them choose a first workflow to automate.",
        "Key message: start with one process you can measure.",
        "Channel: newsletter first, then the blog. Due Tuesday.",
      ],
      hl: [2],
      note: "Read by agent · the brief is the source for the draft",
    },
    { t: "agent", task: "Draft from brief", input: "Spring buyer guide · newsletter · house voice", out: [["headline", "How to pick your first workflow"], ["sections", "4"], ["words", "820"], ["claims to source", "2"]], verdict: "Draft ready · 2 claims need a source", tone: "warn" },
    {
      t: "doc",
      icon: "✍️",
      title: "Draft · How to pick your first workflow", space: "Marketing",
      blocks: [
        "Start with the process you can measure, not the one that annoys you most.",
        "[Source needed] Status reporting takes up most of a manager’s Monday.",
        "[Source needed] Most teams automate approvals first.",
        "Write down who approves what before anything is automated.",
      ],
      hl: [1, 2],
      note: "Flagged by agent · each needs a source before it can publish",
    },
    { t: "chat", channel: "content-review", text: "Draft ready for review: “How to pick your first workflow”. 2 claims flagged for a source.", fields: [["Words", "820"], ["Send", "Tue 9:00"]], actions: ["Approve", "Request changes"], approved: "Approved by marketing lead · 1 claim cut, 1 sourced" },
    {
      t: "campaign",
      name: "Spring buyer guide",
      checks: [
        ["To", "Newsletter · all subscribers"],
        ["From", "Quillfern team"],
        ["Subject", "How to pick your first workflow"],
        ["Content", "Approved draft · 820 words"],
      ],
      when: "Tue 9:00 AM",
    },
    {
      t: "table",
      app: "sheets",
      title: "Content calendar",
      cols: ["Date", "Piece", "Channel", "Status"],
      rows: [
        ["Mar 4", "Pricing explainer", "Blog", "Published"],
        ["Mar 11", "Customer FAQ", "Newsletter", "Published"],
        ["Mar 18", "Spring buyer guide", "Newsletter", "Scheduled"],
      ],
      hl: 2,
    },
  ],
  "campaign-report": [
    {
      t: "metrics",
      title: "Email performance",
      period: "Last 7 days",
      tiles: [
        ["Sent", "3 campaigns", "18,400 recipients"],
        ["Opens", "7,210", "unique"],
        ["Clicks", "912", "unique"],
      ],
      rows: [
        ["Spring buyer guide", "Most clicks", "ok"],
        ["Product update", "Low opens", "warn"],
        ["Webinar invite", "Typical", "muted"],
      ],
      flag: "For the report: question subject lines opened better",
    },
    {
      t: "table",
      app: "sheets",
      title: "Channel spend · week 14",
      cols: ["Channel", "Spend", "Leads", "Cost / lead"],
      rows: [
        ["Search", "$2,400", "48", "$50"],
        ["Social", "$1,800", "22", "$82"],
        ["Email", "$300", "31", "$10"],
      ],
      hl: 1,
    },
    { t: "agent", task: "Summarize campaign week", input: "3 email campaigns + spend by channel", out: [["best", "Spring buyer guide · most clicks"], ["watch", "social cost per lead rising"], ["suggest", "test question subject lines"]], verdict: "Summary ready · 2 suggestions for review", tone: "info" },
    { t: "chat", channel: "marketing", text: "Weekly campaign summary is ready. Suggested test for next week: question-style subject lines. Go ahead?", fields: [["Leads", "101"], ["Spend", "$4,500"]], actions: ["Approve test", "Skip"], approved: "Approved by marketing lead" },
    {
      t: "doc",
      icon: "📊",
      title: "Campaign reports · Week 14", space: "Marketing",
      blocks: ["Email: 3 campaigns, 912 clicks. Spring buyer guide led.", "Spend: $4,500 for 101 leads. Social cost per lead rose to $82.", "Next test: question-style subject lines, approved by the marketing lead.", "Owner: lifecycle marketer."],
      hl: [2],
      note: "Archived · shared in #marketing",
    },
  ],
  "inquiry-to-showing": [
    { t: "email", folder: "Inbox", from: "Listing portal", to: "listings@tamsford…", subject: "New inquiry: 14 Alder Lane", body: ["Jamie Reyes is interested in 14 Alder Lane.", "“Is this still available? We’re pre-approved and could view it this week.”"] },
    { t: "agent", task: "Qualify buyer inquiry", input: "14 Alder Lane · “pre-approved … view it this week”", out: [["intent", "book a showing"], ["financing", "pre-approved (stated)"], ["timeline", "this week"]], verdict: "Qualified · offer showing times", tone: "ok" },
    { t: "crm", kind: "Contact", name: "Jamie Reyes", sub: "Buyer · 14 Alder Lane", props: [["Lifecycle stage", "Lead"], ["Source", "Listing portal"], ["Financing", "Pre-approved (stated)"], ["Owner", "Unassigned"]], assign: "Listing agent", toast: "Contact created" },
    { t: "email", folder: "Sent", from: "Tamsford Realty", to: "jamie@…", subject: "Re: 14 Alder Lane", body: ["Hi Jamie, yes, it’s still available.", "Pick a time that suits you and the listing agent will meet you there."], sent: true },
    { t: "calendar", day: "Fri 18", title: "Showing · 14 Alder Lane", time: "10:00 – 10:30", who: ["Jamie Reyes", "Listing agent"] },
    { t: "chat", channel: "showings", text: "Showing booked: 14 Alder Lane, Fri 10:00 with Jamie Reyes (pre-approved, stated). Confirm?", fields: [["Buyer", "Jamie Reyes"], ["Listing", "14 Alder Lane"]], actions: ["Confirm", "Reschedule"], approved: "Confirmed by listing agent" },
  ],
  "weekly-leadership-brief": [
    {
      t: "metrics",
      title: "Deals pipeline",
      period: "Last 7 days",
      tiles: [
        ["Open pipeline", "$412k", "38 deals"],
        ["New this week", "9", "$64k"],
        ["Closing this month", "6", "$118k"],
      ],
      rows: [
        ["Bellweir Logistics · Automation", "Proposal", "info"],
        ["Mallowpine Co. · Renewal", "No activity 3 wks", "warn"],
      ],
      flag: "For the brief: Mallowpine renewal has no owner activity",
    },
    {
      t: "metrics",
      title: "Cash and receivables",
      period: "As of today",
      tiles: [
        ["Cash on hand", "$286k", "4 accounts"],
        ["Receivables", "$92k", "14 invoices"],
        ["Overdue", "$18k", "3 invoices"],
      ],
      rows: [
        ["Corvanne · INV-3302", "41 days", "bad"],
        ["Torvelle Works · INV-3307", "12 days", "warn"],
      ],
      flag: "For the brief: one invoice past 40 days",
    },
    {
      t: "metrics",
      title: "Support this week",
      period: "Mon – Sun",
      tiles: [
        ["Tickets", "214", "18 fewer than last week"],
        ["First reply", "1h 40m", "median"],
        ["Satisfaction", "4.6 / 5", "62 ratings"],
      ],
      rows: [
        ["Shipping delays", "Top topic", "info"],
        ["Refund requests", "Rising", "warn"],
      ],
      flag: "For the brief: refund requests rising, mostly shipping",
    },
    { t: "agent", task: "Compile leadership brief", input: "Pipeline + cash + support · week 14", out: [["headline", "Steady week, one renewal at risk"], ["flags", "3"], ["length", "1 page"]], verdict: "Draft ready · waiting for chief of staff", tone: "info" },
    {
      t: "email",
      folder: "Drafts",
      from: "Chief of staff",
      to: "leadership@quillfern…",
      subject: "Monday brief · week 14",
      body: ["Steady week. Pipeline is $412k across 38 deals; the Mallowpine renewal needs an owner.", "Cash is healthy, with one invoice past 40 days. Refund requests are rising, mostly shipping delays."],
    },
    {
      t: "doc",
      icon: "🗂️",
      title: "Leadership briefs · Week 14", space: "Leadership",
      blocks: ["Pipeline: $412k open across 38 deals. Mallowpine renewal at risk.", "Cash: $286k on hand. One invoice past 40 days.", "Support: 214 tickets. Refund requests rising, mostly shipping.", "Owners: renewal to AE West, invoice to the finance lead."],
      hl: [3],
      note: "Archived · linked from the sent brief",
    },
  ],
  "return-to-refund": [
    { t: "ticket", id: "#5604", subject: "Return: wrong size", requester: "Riley Chen", message: "The boots I ordered run small. Can I return them for a refund?", tags: ["email", "new"] },
    {
      t: "order",
      id: "#1187",
      customer: "Riley Chen · 3 orders",
      items: [["Leather ankle boots · size 8", 1, "$128.00"]],
      total: "$128.00",
      badges: [
        ["Paid", "muted"],
        ["Fulfilled", "ok"],
      ],
      itemsLabel: "Fulfilled (1)",
      toast: false,
      side: ["Delivery", "Delivered 6 days ago"],
    },
    { t: "agent", task: "Check return against policy", input: "Order #1187 · delivered 6 days ago · unworn, wrong size", out: [["eligible", "yes"], ["window", "30 days · 24 left"], ["refund", "$128.00 to original card"]], verdict: "Eligible · over $100, needs approval", tone: "info" },
    { t: "chat", channel: "support-approvals", text: "Refund for order #1187 · $128.00 (wrong size, inside policy). Approve?", fields: [["Customer", "Riley Chen"], ["Amount", "$128.00"]], actions: ["Approve", "Decline"], approved: "Approved by support lead" },
    { t: "payment", label: "Refund", amount: "$128.00", customer: "Riley Chen", method: "Visa •••• 1881", riskLabel: "Reason", risk: "Wrong size · inside policy", events: ["Refund requested", "Refund succeeded", "Receipt emailed"] },
    {
      t: "ticket",
      id: "#5604",
      subject: "Return: wrong size",
      requester: "Riley Chen",
      message: "The boots I ordered run small. Can I return them for a refund?",
      draft: "Sorry they didn’t fit, Riley. We’ve refunded $128.00 to your Visa ending 1881, and a prepaid return label is attached.",
      tags: ["returns", "solved"],
      solved: true,
    },
  ],
  "proposal-with-approval": [
    { t: "crm", kind: "Deal", name: "Torvelle Works · Ops automation", sub: "Pipeline: New business", props: [["Owner", "AE · East"], ["Amount", "$22,000"], ["Next step", "Send proposal"], ["Close date", "This quarter"]], stage: ["Discovery", "Demo", "Proposal", "Closed won"], at: 2 },
    { t: "agent", task: "Draft proposal", input: "Discovery notes · 3 calls · Torvelle Works", out: [["scope", "intake, scheduling, invoicing"], ["phases", "3"], ["timeline", "8 weeks"], ["discount", "requested · above rep limit"]], verdict: "Draft ready · discount needs approval", tone: "warn" },
    {
      t: "table",
      app: "sheets",
      title: "Price book · Torvelle Works",
      cols: ["Item", "Unit", "Price", "Line"],
      rows: [
        ["Discovery and mapping", "fixed", "$4,000", "$4,000"],
        ["Workflow build", "per flow", "$5,000", "$15,000"],
        ["Support, 3 months", "monthly", "$1,000", "$3,000"],
        ["Discount (requested)", "—", "—", "−$2,000"],
      ],
      hl: 3,
    },
    { t: "chat", channel: "deal-desk", text: "Torvelle Works proposal: $22,000 with a $2,000 discount, above the rep’s limit. Approve?", fields: [["Deal", "Torvelle Works"], ["Net", "$20,000"]], actions: ["Approve", "Counter"], approved: "Approved by sales lead" },
    { t: "files", path: ["Shared drives", "Deals", "Torvelle Works"], files: [["Torvelle Works proposal.pdf", "pdf"], ["Discovery notes", "doc"], ["Pricing", "sheet"], ["Call notes", "folder"]] },
    {
      t: "email",
      folder: "Drafts",
      from: "AE · East",
      to: "hollis@torvelle…",
      subject: "Your proposal: operations automation",
      body: ["Hi Hollis, thanks for the time this week.", "Attached is the proposal we discussed: three phases over eight weeks, $20,000 in total."],
      attach: "Torvelle Works proposal.pdf",
      attachNote: "attached",
    },
  ],
  "overdue-invoice-follow-up": [
    {
      t: "metrics",
      title: "Overdue invoices",
      period: "Today",
      tiles: [
        ["Overdue", "$18,400", "3 invoices"],
        ["Oldest", "41 days", "Corvanne"],
        ["Due this week", "$9,200", "4 invoices"],
      ],
      rows: [
        ["Corvanne · INV-3302 · $11,200", "41 days", "bad"],
        ["Torvelle Works · INV-3307 · $4,800", "12 days", "warn"],
        ["Mallowpine Co. · INV-3311 · $2,400", "5 days", "warn"],
      ],
      flag: "3 invoices queued for follow-up",
    },
    { t: "crm", kind: "Company", name: "Corvanne", sub: "Customer · annual contract", props: [["Account owner", "AE · West"], ["Paid on time", "9 of last 10"], ["Open tickets", "1 · billing question"], ["Last contact", "12 days ago"]], toast: "Account history loaded" },
    { t: "agent", task: "Draft collection reminders", input: "3 overdue · 5, 12 and 41 days · account history", out: [["Mallowpine Co.", "friendly reminder"], ["Torvelle Works", "firmer reminder"], ["Corvanne", "escalate · open billing question"]], verdict: "2 reminders ready · 1 escalation needs approval", tone: "warn" },
    {
      t: "email",
      folder: "Sent",
      from: "Quillfern Accounts",
      to: "ap@torvelle…",
      subject: "INV-3307 is 12 days past due",
      body: ["Hi, a quick reminder that INV-3307 for $4,800 was due on the 1st.", "If it’s already on its way, thank you. If something is holding it up, just reply and we’ll sort it out."],
      attach: "INV-3307.pdf",
      attachNote: "attached",
      sent: true,
    },
    { t: "chat", channel: "finance", text: "Corvanne INV-3302 · $11,200 · 41 days, with an open billing question. Escalate to a call with the account owner?", fields: [["Invoice", "INV-3302"], ["Age", "41 days"]], actions: ["Approve call", "Hold"], approved: "Approved by finance lead · call with account owner" },
    {
      t: "table",
      app: "sheets",
      title: "Collections log",
      cols: ["Date", "Customer", "Invoice", "Action"],
      rows: [
        ["Apr 8", "Mallowpine Co.", "INV-3311", "Reminder sent"],
        ["Apr 8", "Torvelle Works", "INV-3307", "Reminder sent"],
        ["Apr 8", "Corvanne", "INV-3302", "Call · approved"],
      ],
      hl: 2,
    },
  ],
  "missed-call-to-booking": [
    { t: "sms", contact: "New caller", number: "(555) 014-2290", event: "Missed call · 8:12 AM", thread: [], reply: "Sorry we missed your call! This is Oxbury Plumbing. What can we help with?", answer: "Kitchen sink is leaking underneath. Not flooding, just a slow drip." },
    { t: "agent", task: "Triage service request", input: "“leaking underneath … not flooding, just a slow drip”", out: [["job", "leak under kitchen sink"], ["urgency", "this week"], ["skill", "general plumbing"]], verdict: "Not an emergency · offer the next open visit", tone: "info" },
    { t: "calendar", day: "Thu 17", title: "Visit · leak under sink", time: "9:00 – 10:00", who: ["Casey Albright", "Tech · Route 2"] },
    { t: "crm", kind: "Contact", name: "Casey Albright", sub: "Homeowner · 22 Birch St", props: [["Lifecycle stage", "Customer"], ["Source", "Missed call · text"], ["Job", "Leak under kitchen sink"], ["Owner", "Unassigned"]], assign: "Tech · Route 2" },
    {
      t: "sms",
      contact: "Casey Albright",
      number: "(555) 014-2290",
      thread: [
        ["them", "Kitchen sink is leaking underneath. Not flooding, just a slow drip."],
        ["us", "Thanks! What’s your name and address?"],
        ["them", "Casey Albright, 22 Birch St."],
      ],
      reply: "You’re booked for Thu 9:00 – 10:00 at 22 Birch St. Reply C to confirm or R to reschedule.",
      answer: "C",
    },
  ],
};
