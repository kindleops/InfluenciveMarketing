import type { ChapterSet } from "./types";

/*
 * Batch c: B2B SaaS and healthcare. Each page's visuals are set in its demo
 * business (Trundlewick, Quelby, Lanyx, Kerfield, Stackmoor, Tallyroot,
 * Gantrywise, Larkmoor Pediatrics, Kellingrove Sleep Medicine, Bexmoor
 * Urgent Care, Ashcombe Health, Brayholt Orthopedics), all fictional; people
 * are roles, figures are examples.
 */
export const chaptersC: ChapterSet = {
  "content-marketing/b2b-saas": [
    {
      kicker: "The committee",
      title: "Each reader on the buying committee asks something else",
      body: [
        "A warehouse system is never chosen by one person. The 3PL's controller wants to know how storage and kitting get billed, the operations manager wants cycle counts that don't stop picking, and IT wants to know what the security review will ask.",
        "A broad article about the category answers none of them, and AI summaries absorb it anyway. Content earns its place by explaining the work better than the buyer's own team could, with real screens and worked examples.",
      ],
      visual: {
        type: "thread",
        channel: "Shared channel · a 3PL's evaluation",
        items: [
          { from: "Controller", text: "Before the demo: how would they bill a client for storage by the pallet versus by the bin?", tag: "Billing", when: "Mon" },
          { from: "Operations manager", text: "Can we run cycle counts on second shift without freezing the pick faces?", tag: "Operations", when: "Tue" },
          { from: "IT reviewer", text: "We need their SOC 2 report and the SSO setup before this goes further.", tag: "Security", when: "Tue" },
          { from: "Sales engineer", text: "Sent the storage billing guide and the security explainer. Both ungated.", tag: "Answered", tone: "good", when: "Wed" },
        ],
      },
    },
    {
      kicker: "From the experts",
      title: "Discovery calls and support tickets set the calendar",
      body: [
        "What a 3PL needs to read is already known inside the company, by product managers, solutions engineers and customer success, rather than by a freelance writer working from search volumes.",
        "So the program runs on short interviews, call recordings and tickets. A question asked on discovery calls becomes an article, an objection that stalls deals becomes a comparison page, and the spreadsheet customers rebuild every month becomes a free template that leads into the product.",
      ],
      visual: {
        type: "annotate",
        doc: "Discovery call notes · 3PL, 40 clients",
        meta: "Read by content",
        excerpt: [
          { kind: "h", runs: ["Billing and inventory questions"] },
          {
            kind: "p",
            runs: ["The controller asked ", { hi: "how storage is billed when a client's pallets sit half empty", n: 1 }, ", the third prospect this month to ask."],
          },
          {
            kind: "p",
            runs: ["They stalled on ", { hi: "whether switching means relabeling every location", n: 2 }, "; their current vendor told them it does."],
          },
          {
            kind: "p",
            runs: ["The ops manager mentioned ", { hi: "a spreadsheet they rebuild each month to bill kitting", n: 3 }, "."],
          },
        ],
        notes: [
          { n: 1, who: "Content lead", text: "Third time this month. Briefed as a guide with the sales engineer." },
          { n: 2, who: "Solutions engineer", text: "An objection page: what a migration changes, and what it leaves alone." },
          { n: 3, who: "Customer success", text: "Make it a free kitting billing template." },
        ],
      },
    },
    {
      kicker: "The quiet path",
      title: "Influence that a last-click report never sees",
      body: [
        "A controller reads three guides over a month, forwards one to the operations manager, and books a demo from a branded search. Last-click analytics credits the search, and the content looks idle.",
        "The honest measures follow the path instead: pipeline from opportunities whose contacts read a guide before the first call, a free-text “How did you hear about us?” field on the demo form, and how often reps send a piece inside an open deal.",
      ],
      visual: {
        type: "journey",
        actor: "A 3PL's controller",
        span: "Over about a month",
        steps: [
          { label: "Finds a billing guide", line: "From a search about pallet versus bin storage pricing.", tag: "Organic" },
          { label: "Reads two more", line: "The kitting template, then the dock scheduling comparison.", tag: "Research" },
          { label: "Forwards one", line: "Sends the guide to the operations manager with a note.", tag: "Shared" },
          { label: "Searches the brand", line: "Types “Trundlewick demo” two weeks later.", tag: "Branded" },
          { label: "Books a demo", line: "Form answer: “Your storage billing guide.”", tag: "Self-reported" },
        ],
      },
    },
  ],

  "cro/b2b-saas": [
    {
      kicker: "After the website",
      title: "Judging a pricing test by the workspaces that pay",
      body: [
        "On a help desk product the conversion that matters comes later: a trial turns into a paying workspace two to four weeks on, or a demo becomes a qualified opportunity.",
        "A test judged on sign-ups rewards changes that bring in people who never pay. So the variant travels with the user from the first form to the billing system and the CRM, and every path into the product is checked to make sure it carries the tag.",
      ],
      visual: {
        type: "ledger",
        title: "Variant check · no-card trial test",
        columns: ["Experiment tool", "Billing system"],
        rows: [
          { item: "Variant B · email sign-ups", left: "1,204 users", right: "1,204 workspaces" },
          { item: "Variant B · Google sign-in", left: "318 users", right: "318 workspaces" },
          {
            item: "Variant B · SSO sign-ups",
            left: "41 users",
            right: "No variant tag",
            flag: "The SSO path dropped the tag. Fixed before the readout.",
          },
          { item: "Variant A · every path", left: "1,477 users", right: "1,477 workspaces" },
          { item: "Holdout · page unchanged", left: "602 users", right: "602 workspaces" },
        ],
        result: "4 paths matched · 1 fixed before the readout",
      },
    },
    {
      kicker: "Fewer, larger tests",
      title: "Thin traffic on a pricing page needs bigger questions",
      body: [
        "A few thousand visitors a month cannot settle a button color. They can settle what the page asks of a buyer: a card at sign-up or none, a trial or a demo for larger teams, annual prices shown first.",
        "Between those tests sits research: session recordings, what sales hears about price on calls, and what cancelling customers say they expected. That is where the next test comes from.",
      ],
      visual: {
        type: "annotate",
        doc: "Pricing research · week three",
        meta: "Next test proposal",
        excerpt: [
          { kind: "h", runs: ["Teams of 20 agents or more"] },
          {
            kind: "p",
            runs: ["Recordings show ", { hi: "larger teams scrolling past the plans to look for SSO", n: 1 }, " before they leave."],
          },
          {
            kind: "p",
            runs: ["On calls, ", { hi: "buyers ask whether the per-agent price covers light agents", n: 2 }, ", and the page doesn't say."],
          },
          {
            kind: "p",
            runs: ["Cancellation notes: ", { hi: "expected the trial to include the shared inbox", n: 3 }, "."],
          },
        ],
        notes: [
          { n: 1, who: "Product designer", text: "Test a demo path for larger teams beside the trial." },
          { n: 2, who: "Sales lead", text: "Answer it in the plan table. It comes up on most pricing calls." },
          { n: 3, who: "Support lead", text: "Show the trial's limits on the page, not after sign-up." },
        ],
      },
    },
    {
      kicker: "The hard questions",
      title: "Security answers on the page keep large accounts moving",
      body: [
        "Larger buyers stall on questions the site could answer. Procurement and security teams want the SOC 2 report, data residency, single sign-on and a sample contract before a trial is allowed to matter.",
        "Hidden behind “Contact us”, each one becomes a slow email thread. A trust center that releases the report after a click-through NDA, with a route to sales that books a call on the spot, keeps the account moving.",
      ],
      visual: {
        type: "route",
        title: "Pricing page · teams of 20 agents or more",
        labels: ["Asks for", "Answered by", "Result"],
        sources: ["SOC 2 report", "SSO and SCIM", "Data residency", "Sample contract"],
        decision: { label: "Trust center", line: "Click-through NDA, no email thread" },
        outcomes: [
          { label: "Report released", line: "Downloaded the same day", tone: "good", tag: "Instant" },
          { label: "Call booked", line: "Picked from sales' calendar on the page", tone: "good", tag: "Booked" },
          { label: "Custom terms", line: "Sent to legal with the account's notes", tone: "hold", tag: "In review" },
        ],
      },
    },
  ],

  "email-marketing/b2b-saas": [
    {
      kicker: "Not a timer",
      title: "The day-three email for someone who finished on day one",
      body: [
        "A trial is a race for attention. An engineer signs up, looks around, and either reaches the moment the product proves itself, a first flag evaluated in a real service, or drifts away.",
        "A timed drip sends the same day-three message to the engineer who connected the SDK on day one and to the one who never logged in. Onboarding that branches on product events sends each the one step they're missing, and stops at conversion.",
      ],
      visual: {
        type: "compare",
        artifact: "Day-three email · SDK already connected",
        before: {
          label: "Timer drip",
          title: "Have you connected the SDK yet?",
          runs: [{ del: "Connect the SDK to start using flags. It only takes a few minutes!" }],
        },
        after: {
          label: "From product events",
          title: "Your first flag is live in staging",
          runs: ["Next: ", { ins: "roll it out to your own team before customers see it" }, ". ", { ins: "Two commands, in Go, the language you picked." }],
        },
        note: "Sent once the flag is evaluated; stops when the workspace pays.",
      },
    },
    {
      kicker: "The plumbing",
      title: "Product events reaching email with the CRM's own IDs",
      body: [
        "Branching depends on plumbing. Events have to reach the email platform reliably, through an SDK, a customer data platform or the warehouse, carrying the same user and account identifiers the CRM uses.",
        "Account context matters in B2B: whether a teammate already connected the SDK, which plan the workspace is on, and whether a salesperson owns the account and should send the next message personally.",
      ],
      visual: {
        type: "layers",
        title: "Where a product event travels",
        layers: [
          { name: "Product", line: "flag_evaluated fires with user and workspace IDs", tag: "Event" },
          { name: "Data platform", line: "Same IDs as the CRM; teammates rolled up to the account", tag: "Identity" },
          { name: "Warehouse", line: "Plan, seats and SDK languages joined every hour", tag: "Context" },
          { name: "Email platform", line: "Branches on the account, not only the person", tag: "Branching" },
          { name: "CRM", line: "An account owner set means the rep writes instead", tag: "Handoff" },
          { name: "Suppression", line: "Onboarding stops the moment the workspace pays", tag: "Stop" },
        ],
      },
    },
    {
      kicker: "Stricter than assumed",
      title: "Opt-outs, consent and the bulk-sender rules",
      body: [
        "CAN-SPAM covers business email too: commercial messages need a working opt-out and a postal address, and opt-outs are honored within ten business days. EU and UK rules generally need prior consent for marketing to individuals, and a pre-ticked box is not consent.",
        "Setup steps and security notices are treated differently from newsletters. Gmail and Yahoo now expect bulk senders to authenticate with SPF, DKIM and DMARC and to offer one-click unsubscribe.",
      ],
      visual: {
        type: "rulebook",
        title: "Pre-send review · product newsletter",
        source: "CAN-SPAM, EU and UK consent rules, and Gmail and Yahoo sender rules",
        rules: [
          { rule: "Working opt-out, honored in ten business days", detail: "Unsubscribes reach every list within the hour.", stamp: "passes" },
          { rule: "Release notes inside a security notice", detail: "Split out: the notice goes alone, the news goes later.", stamp: "fixed" },
          { rule: "EU sign-ups with a pre-ticked box", detail: "Not consent. They get account messages only.", stamp: "not-allowed" },
          { rule: "One-click unsubscribe on marketing mail", detail: "The newsletter waits until the header is live.", stamp: "held" },
        ],
      },
    },
  ],

  "marketing-automation/b2b-saas": [
    {
      kicker: "Two-part score",
      title: "Fit and usage, scored apart, both required",
      body: [
        "Scoring built for gated downloads and webinar sign-ups fills a sales queue with students and competitors. In a product-led motion the stronger signals come from inside the trial: a fleet team invited its mechanics, connected telematics or hit the plan's vehicle limit.",
        "Those mean something only next to fit: fleet size, industry and the role of the person acting. So the score has two halves, and a handoff needs both.",
      ],
      visual: {
        type: "compare",
        artifact: "Sales queue · top lead on Monday",
        before: {
          label: "Activity points",
          runs: ["Score 85: ", { del: "two webinar registrations, six email opens and a pricing page visit" }, ". No company match."],
        },
        after: {
          label: "Fit and usage apart",
          runs: ["Fit 30, usage 50: ", { ins: "a maintenance lead at a 90-truck utility contractor" }, ", ", { ins: "whose mechanics closed their first work orders" }, "."],
        },
        note: "Both halves clear before a rep sees the lead.",
      },
    },
    {
      kicker: "Owner first",
      title: "Routing that checks the account before the round robin",
      body: [
        "Most handoffs fail at routing. A lead from a company with an open opportunity belongs to that deal's owner, not the next rep in rotation, and a sign-up from a personal address has to be matched to its company before it is scored.",
        "Territory, segment and existing accounts decide the owner. The rep's task then says which signals fired, which pages were read and whether a security review has been asked for.",
      ],
      visual: {
        type: "route",
        title: "New trial · who gets it",
        labels: ["Arrives as", "Checked against", "Goes to"],
        sources: ["Work email sign-up", "Gmail sign-up", "Demo request"],
        decision: { label: "Account match", line: "Company, open deals, territory" },
        outcomes: [
          { label: "Open deal's owner", line: "Added to that opportunity, not a new one", tone: "good", tag: "Matched" },
          { label: "Territory rep", line: "By region and fleet size", tone: "good", tag: "Assigned" },
          { label: "Enrichment queue", line: "Personal address, company not found yet", tone: "hold", tag: "Held" },
        ],
      },
    },
    {
      kicker: "A trusted CRM",
      title: "Automations reviewed before they write to the CRM",
      body: [
        "Product data reaches HubSpot or Salesforce through a sync or the warehouse, and every new workflow can create duplicates, overwrite fields sales maintains or move lifecycle stages nobody meant to move.",
        "Rules go live after sales operations reviews them. AI enrichment and summaries are checked before they write to a record, and rejected handoffs come back with a reason, so the model gets sharper instead of louder.",
      ],
      visual: {
        type: "thread",
        channel: "#revops-changes",
        items: [
          { from: "Account executive", text: "Rejected: 12 vans, below the fleet size we sell to.", tag: "Rejected", tone: "stop", when: "9:04 AM" },
          { from: "Sales operations", text: "Reason logged. The fleet-size rule goes to Friday's model review.", tag: "Logged", tone: "info", when: "9:20 AM" },
          { from: "Marketing operations", text: "Paused a workflow that reset lifecycle stages on renewal accounts.", tag: "Paused", tone: "hold", when: "10:12 AM" },
          { from: "Sales operations", text: "AI summary said “comparing vendors”, and no event supports it. Not written.", tag: "Blocked", tone: "stop", when: "11:30 AM" },
        ],
      },
    },
  ],

  "paid-media/b2b-saas": [
    {
      kicker: "What bidding learns",
      title: "Teaching ad platforms which clicks became deals",
      body: [
        "Ad platforms optimize toward whatever conversion they're given. Fed raw form fills, they get very good at finding students, competitors, vendors and job seekers.",
        "Importing qualified-pipeline stages from HubSpot or Salesforce into Google Ads, LinkedIn and Meta as offline conversions points the bidding at the kind of accounts that buy. It works only if the click ID is captured when the form is submitted, so each deal can be matched to the ad that started it.",
      ],
      visual: {
        type: "ledger",
        title: "Offline conversion import · this week",
        columns: ["CRM stage", "Ad platform"],
        rows: [
          { item: "Building supplies · 9 DCs", left: "Sales-qualified", right: "Matched, imported" },
          { item: "Cold-chain carrier", left: "Closed-won", right: "Matched, imported" },
          { item: "Furniture importer", left: "Opportunity", right: "Matched, imported" },
          {
            item: "Demo form on mobile",
            left: "Sales-qualified",
            right: "No click ID",
            flag: "The hidden field was missing on mobile. Fixed on the form.",
          },
          { item: "Student, form fill", left: "Disqualified", right: "Not sent" },
        ],
        result: "4 handled as planned · 1 missing its click ID",
      },
    },
    {
      kicker: "Create and capture",
      title: "LinkedIn creates demand that search later collects",
      body: [
        "Each channel plays a different part. LinkedIn is expensive per click but targets by job title, company and uploaded account lists, which suits account-based programs. Search collects demand that already exists, including category and competitor terms. Meta and YouTube reach broad audiences cheaply.",
        "Planning the mix means deciding which channels create demand and which capture it, and never grading the first kind on last-click results.",
      ],
      visual: {
        type: "journey",
        actor: "A VP of logistics at a target account",
        span: "Over one quarter",
        steps: [
          { label: "Sees a LinkedIn ad", line: "A carrier billing checklist, aimed at the account list.", tag: "Create" },
          { label: "Watches a short video", line: "A two-minute explainer of an invoice audit, on YouTube.", tag: "Create" },
          { label: "Searches the category", line: "“freight audit software,” three weeks later.", tag: "Capture" },
          { label: "Compares the options", line: "Lands on the alternatives page from a competitor search.", tag: "Capture" },
          { label: "Books a demo", line: "Form answer: “Saw your posts on LinkedIn.”", tag: "Self-reported" },
        ],
      },
    },
    {
      kicker: "Offer by stage",
      title: "Cold audiences get a checklist, not a demo",
      body: [
        "Serving “book a demo” to people who have never heard of the product burns budget and teaches the algorithm little.",
        "Offers follow the buying stage. A demo or trial goes to high-intent searches and target accounts already engaging. Evaluators get an interactive product tour or a tool. Audiences meeting the brand for the first time get something useful and ungated, such as a checklist for spotting carrier billing errors.",
      ],
      visual: {
        type: "compare",
        artifact: "LinkedIn ad · cold logistics audience",
        before: {
          title: "See Stackmoor in action",
          runs: [{ del: "Book a 30-minute demo with our freight audit team." }],
        },
        after: {
          title: "Seven carrier billing errors to check",
          runs: [{ ins: "A one-page checklist for your next carrier invoice" }, ", ", { ins: "with no form to fill in" }, "."],
        },
        note: "Demo ads stay on high-intent search and engaged target accounts.",
      },
    },
  ],

  "seo/b2b-saas": [
    {
      kicker: "The wide field",
      title: "How-to articles that hand readers to the product",
      body: [
        "Most software categories have a narrow band of searches that convert, such as category, alternatives and integration queries, and a much wider field of how-to searches. The narrow band is hard to win. The wide field ranks more easily.",
        "It pays off only when each article hands the reader to the product at the moment the problem feels expensive: a tutorial built around the real workflow, with real screens, not a call to contact sales.",
      ],
      visual: {
        type: "compare",
        artifact: "Guide: three-way match · closing section",
        before: {
          runs: ["That's how a three-way match works. ", { del: "Want to learn more? Contact our sales team." }],
        },
        after: {
          runs: [
            "Here is the same match in Tallyroot: ",
            { ins: "the purchase order, receipt and bill side by side" },
            ", ",
            { ins: "with a price mismatch held before approval" },
            ". ",
            { ins: "Try it on a sample bill." },
          ],
        },
        note: "Screens checked by the product team at each release.",
      },
    },
    {
      kicker: "Into the CRM",
      title: "Landing pages tied to the opportunities they start",
      body: [
        "A product-led company can watch organic visitors sign up and activate within the same week. A sales-led company waits months between a first organic visit and a signed contract.",
        "So each landing page has to be connected to opportunities in HubSpot or Salesforce, with the first page seen stored on the contact. Without that join, organic looks like a content budget with no return and is first to be cut at planning time.",
      ],
      visual: {
        type: "ledger",
        title: "Organic landing pages · Q1 check",
        columns: ["Analytics", "CRM"],
        rows: [
          { item: "/integrations/netsuite", left: "41 demo requests", right: "41 contacts" },
          { item: "/compare/alternatives", left: "28 demo requests", right: "28 contacts" },
          {
            item: "/integrations/quickbooks",
            left: "19 demo requests",
            right: "14 contacts",
            flag: "Five forms lost the first-page field. Fixed on the form.",
          },
          { item: "/guides/three-way-match", left: "12 trials", right: "12 contacts" },
          { item: "/pricing", left: "9 demo requests", right: "9 contacts" },
        ],
        result: "4 pages matched · 1 field gap fixed",
      },
    },
    {
      kicker: "Fair comparisons",
      title: "Comparison pages that admit where others fit better",
      body: [
        "Comparison and alternatives pages sit closest to a purchase, and buyers search for them whether a vendor publishes one or not.",
        "They persuade only when they're accurate. A finance team that has used the other tool will spot a page that pretends it has no strengths. So every claim about a competitor is checked against something public and dated, and the page says plainly which teams the other product suits better.",
      ],
      visual: {
        type: "rulebook",
        title: "Comparison page review · alternatives",
        source: "competitors' public docs and pricing pages",
        rules: [
          { rule: "Competitor pricing quoted", detail: "Linked to their public pricing page, and dated.", stamp: "fixed" },
          { rule: "“The only tool that syncs both ways”", detail: "Two others do. The claim is gone.", stamp: "not-allowed" },
          { rule: "Where the other tool fits better", detail: "Single-entity firms with no purchase orders.", stamp: "passes" },
          { rule: "Screens of the other product", detail: "Waiting on a current trial account.", stamp: "held" },
        ],
      },
    },
  ],

  "web-design/b2b-saas": [
    {
      kicker: "Three visitors",
      title: "One site, three roles, three different first questions",
      body: [
        "Software is abstract, so the website ends up giving the first demo. Within a few screens a visitor tries to work out what the product does, who it's for and whether it fits their stack.",
        "Each role arrives with something else. The champion wants use cases, the technical evaluator wants security, the API and docs, and the budget holder wants pricing and a clear way to talk to someone. Navigation follows those questions, not the org chart.",
      ],
      visual: {
        type: "route",
        title: "Navigation · who goes where",
        labels: ["Arrives as", "Navigation", "Lands on"],
        sources: ["Data team lead", "Platform engineer", "Finance director"],
        decision: { label: "Menus by role and use case", line: "Agreed in the messaging work" },
        outcomes: [
          { label: "Use-case pages", line: "Pipelines for finance, RevOps and product", tone: "good", tag: "Champion" },
          { label: "Security and API docs", line: "SOC 2, SSO and connector limits", tone: "good", tag: "Evaluator" },
          { label: "Pricing and sales", line: "Usage tiers and a direct line to talk", tone: "good", tag: "Budget" },
        ],
      },
    },
    {
      kicker: "Legible, current",
      title: "Product screens shown simply, and never out of date",
      body: [
        "Real interface views do more than abstract illustration, simplified where that helps and never faked. But a screenshot set goes stale after every release.",
        "So the messaging is agreed first, in the buyer's words rather than internal feature names, and the product is shown through component-based illustrations or a managed screenshot set refreshed with each release. Interactive tours and integration listings carry the rest of the first demo.",
      ],
      visual: {
        type: "annotate",
        doc: "Homepage copy review · Gantrywise",
        meta: "Messaging, round two",
        excerpt: [
          { kind: "h", runs: ["Move data into your warehouse, tested on every load"] },
          { kind: "p", runs: ["Replaces ", { hi: "“Powered by GantryCore sync”", n: 1 }, ", a name only the team uses."] },
          { kind: "p", runs: ["Hero image: ", { hi: "the load history screen, simplified to three rows", n: 2 }, ", rebuilt from components."] },
          { kind: "p", runs: ["Below it, ", { hi: "a four-step tour of a failed load and its fix", n: 3 }, "."] },
        ],
        notes: [
          { n: 1, who: "Product marketing", text: "Buyers search for pipelines, not our engine's name." },
          { n: 2, who: "Designer", text: "Built from the product's components, so it updates with releases." },
          { n: 3, who: "Sales engineer", text: "That moment wins demos. Show it first." },
        ],
      },
    },
    {
      kicker: "The page system",
      title: "Components marketing can publish without an engineering ticket",
      body: [
        "SaaS positioning shifts often: a new segment, a new tier, a second product. A site of bespoke pages hard-coded by the app team turns each shift into a sprint ticket.",
        "The answer is a component system inside the CMS, so marketing can assemble feature, comparison and campaign pages itself, kept apart from the application's release process, on a framework that renders on the server and passes Core Web Vitals.",
      ],
      visual: {
        type: "layers",
        title: "Where each piece of the site lives",
        layers: [
          { name: "Design tokens", line: "Shared with the product, so both look like one company", tag: "Shared" },
          { name: "Components", line: "Hero, tour, pricing table, security notes, FAQ", tag: "Library" },
          { name: "Templates", line: "Feature, integration, comparison and campaign pages", tag: "Marketing" },
          { name: "CMS", line: "Marketing edits and publishes; no app release needed", tag: "No ticket" },
          { name: "Framework", line: "Server-rendered pages with clean markup for search", tag: "Server" },
          { name: "Release checks", line: "Core Web Vitals measured on every publish", tag: "Vitals" },
        ],
      },
    },
  ],

  "ai-agent-development/healthcare": [
    {
      kicker: "Not routine",
      title: "Red flags go to people, never to the model",
      body: [
        "A caller to a medical office may be describing a symptom that matters: chest pain, trouble breathing, thoughts of self-harm, a reaction to a new medication. The agent's first job is to notice that a call is not routine.",
        "Those calls get a fixed instruction to seek emergency care, or a warm transfer to clinical staff, with no triage by the model. Any clinical question goes to a nurse or provider. The agent schedules, routes and records; it does not advise.",
      ],
      visual: {
        type: "route",
        title: "Main line · how a call is sorted",
        labels: ["Caller says", "Checked for", "Goes to"],
        sources: ["Needs a sick visit", "Refill or records", "Hard to breathe", "Dosing question"],
        decision: { label: "Red-flag phrases", line: "Set by the medical director" },
        outcomes: [
          { label: "Booked or filed", line: "Visits scheduled; refills to the nurse queue", tone: "good", tag: "Handled" },
          { label: "Nurse line", line: "Warm transfer with a summary", tone: "hold", tag: "Transferred" },
          { label: "Emergency instruction", line: "A fixed script to call 911 now", tone: "stop", tag: "Fixed script" },
        ],
      },
    },
    {
      kicker: "Every hop",
      title: "A business associate agreement for each piece of the call",
      body: [
        "Every part of the system touches protected health information: the voice platform, transcription, the model provider, the logs and the link into the practice system. Each vendor needs a business associate agreement covering the specific product in use.",
        "The agent reaches only the data a task needs, verifies the caller with the practice's own steps before discussing care, and keeps recordings under the practice's retention policy and the consent rules where callers are.",
      ],
      visual: {
        type: "layers",
        title: "Where the call's data goes",
        layers: [
          { name: "Caller check", line: "The practice's verification fields before any detail", tag: "Verified" },
          { name: "Voice platform", line: "Runs the call; no access to the chart", tag: "BAA signed" },
          { name: "Transcription", line: "Text of the call, under its own agreement", tag: "BAA signed" },
          { name: "Model provider", line: "Sees the transcript only, never the full chart", tag: "BAA signed" },
          { name: "Practice system", line: "Reads open slots; writes requests staff confirm", tag: "Scoped" },
          { name: "Logs and recordings", line: "Kept and deleted on the practice's schedule", tag: "Retention" },
        ],
      },
    },
    {
      kicker: "Said up front",
      title: "Callers hear it's automated, and how to reach staff",
      body: [
        "Callers should hear in the greeting that they are speaking with an automated assistant, and how to reach a person. A human name and a scripted pause to sound natural erode trust once callers notice.",
        "Some states have begun requiring specific disclosures when generative AI is used in patient communications, and the rules are still developing, so the wording is built in from the first greeting and checked with the practice's compliance lead.",
      ],
      visual: {
        type: "rulebook",
        title: "Greeting review · Larkmoor main line",
        source: "practice policy and state disclosure rules",
        rules: [
          { rule: "Introduces itself as automated", detail: "In the first sentence, before any question.", stamp: "passes" },
          { rule: "A human first name for the agent", detail: "Dropped. It is the practice's automated assistant.", stamp: "not-allowed" },
          { rule: "Emergency line before the menu", detail: "Moved up: hang up and call 911 if it's an emergency.", stamp: "fixed" },
          { rule: "“Say front desk” at any point", detail: "Reaches a person during office hours.", stamp: "passes" },
          { rule: "State AI disclosure wording", detail: "The compliance lead is confirming current rules.", stamp: "held" },
        ],
      },
    },
  ],

  "content-marketing/healthcare": [
    {
      kicker: "Already asked",
      title: "The front desk hears next month's articles every day",
      body: [
        "The questions are already in the building. Front desk staff hear the same ones daily: whether a home sleep test is covered, what happens if CPAP doesn't work, whether a referral is needed first.",
        "Each is a page patients search for, and the practice's answer beats a generic article because it reflects its own process, its insurers and how referrals really arrive. Calls, portal messages and intake forms are logged without patient details and ranked by how close each question sits to booking.",
      ],
      visual: {
        type: "thread",
        channel: "Question log · front desk and portal",
        items: [
          { from: "Front desk", text: "Do I need a referral from my doctor before booking?", tag: "Asked daily", when: "Mon" },
          { from: "Patient portal", text: "Can the sleep study be done at home instead of overnight?", tag: "Near booking", tone: "good", when: "Mon" },
          { from: "New-patient form", text: "My partner says I stop breathing at night. Is that urgent?", tag: "Clinician reply", tone: "hold", when: "Tue" },
          { from: "Content lead", text: "Logged without names. The referral question is briefed for the sleep physician.", tag: "Briefed", tone: "good", when: "Wed" },
        ],
      },
    },
    {
      kicker: "Held to evidence",
      title: "Every claim checked by a clinician and dated",
      body: [
        "Accuracy carries more weight in medicine. Google's search quality rater guidelines treat health as a topic where poor information can cause real harm, so a page shows who wrote it, which clinician reviewed it, when, and what sources support it.",
        "The FTC expects health claims to rest on competent and reliable scientific evidence. Words like “cure” and “permanent” rarely survive review, and every page carries a date for its next one.",
      ],
      visual: {
        type: "rulebook",
        title: "Clinical review · insomnia and CBT-I",
        source: "the FTC Act, Google's rater guidelines and the clinic's review policy",
        rules: [
          { rule: "“Fixes insomnia for good”", detail: "Not true for every patient. Now: what CBT-I involves.", stamp: "not-allowed" },
          { rule: "Reviewer's role and credentials", detail: "Sleep psychologist, with the review date.", stamp: "passes" },
          { rule: "Sources for each treatment claim", detail: "Linked under the article after review.", stamp: "fixed" },
          { rule: "Patient quote in the sidebar", detail: "Waiting on a signed HIPAA authorization.", stamp: "held" },
          { rule: "Next review date", detail: "Set six months out and shown on the page.", stamp: "passes" },
        ],
      },
    },
    {
      kicker: "Privacy first",
      title: "Stories with signed authorization, analytics without health details",
      body: [
        "A patient's story, photo or quote used in marketing needs a signed HIPAA authorization, not a verbal yes in the exam room.",
        "Analytics needs the same care. Pixels that tell ad platforms what a visitor read about a condition have drawn HHS guidance, FTC enforcement and class actions, and laws such as Washington's My Health My Data Act add rules of their own. A court narrowed part of the HHS guidance in 2024; the cautious design stays: no ad pixels on condition pages or appointment requests.",
      ],
      visual: {
        type: "annotate",
        doc: "Patient story · a first month on CPAP",
        meta: "Before publishing",
        excerpt: [
          { kind: "h", runs: ["A first month on CPAP, in the patient's words"] },
          {
            kind: "p",
            runs: ["Told ", { hi: "in the patient's own words", n: 1 }, ", with ", { hi: "a signed authorization for marketing use kept with the piece", n: 2 }, "."],
          },
          {
            kind: "p",
            runs: ["The page loads ", { hi: "analytics with no ad pixels and no health details in events", n: 3 }, "."],
          },
        ],
        notes: [
          { n: 1, who: "Sleep physician", text: "One patient's experience; nothing presented as typical." },
          { n: 2, who: "Privacy officer", text: "Authorization on file, and it covers this use." },
          { n: 3, who: "Web lead", text: "Tag check run on the page before it goes live." },
        ],
      },
    },
  ],

  "paid-media/healthcare": [
    {
      kicker: "Health is sensitive",
      title: "What Google and Meta let a clinic's ads do",
      body: [
        "Both major platforms treat health as sensitive. Google's personalized advertising policy bars targeting or remarketing based on health conditions, and some services, addiction treatment among them, need LegitScript certification before ads run. Meta forbids ads that assert or imply the viewer has a condition.",
        "Since early 2025 Meta has also stopped many health advertisers from optimizing toward leads and purchases. What remains is search intent, location, schedule and honest creative, which for most clinics is plenty.",
      ],
      visual: {
        type: "rulebook",
        title: "Policy check · winter campaigns",
        source: "Google and Meta healthcare ad policies",
        rules: [
          { rule: "Remarketing list from the flu page", detail: "Built on a health interest. Deleted, not tuned.", stamp: "not-allowed" },
          { rule: "“Still coughing? We can help.”", detail: "Implied the viewer is ill. Now: what the clinic treats.", stamp: "fixed" },
          { rule: "Meta campaign optimized for leads", detail: "Paused while the account's eligibility is checked.", stamp: "held" },
          { rule: "Search ads for sports physicals", detail: "No certification needed; health policies still apply.", stamp: "passes" },
        ],
      },
    },
    {
      kicker: "Measured, not exposed",
      title: "A check-in conversion that carries no reason for visit",
      body: [
        "Measurement is designed before campaigns launch. HHS warned providers that pixels on scheduling pages and portals can send protected health information to ad platforms, and although a court vacated part of that guidance in 2024, what a patient types into a check-in form is still protected.",
        "The working answer is a server-side event: a check-in happened, tied to the ad click, with no visit reason, through vendors that sign a business associate agreement where one is required.",
      ],
      visual: {
        type: "ledger",
        title: "Conversion fields · online check-in",
        columns: ["Check-in system", "Sent to Google Ads"],
        rows: [
          { item: "Click ID", left: "Captured", right: "Sent" },
          { item: "Clinic and time", left: "North clinic, 6:40 PM", right: "North clinic, 6:40 PM" },
          { item: "Reason for visit", left: "Recorded", right: "Never sent" },
          { item: "Name and insurance", left: "Recorded", right: "Never sent" },
          {
            item: "Patient email, hashed",
            left: "Recorded",
            right: "Was in the event",
            flag: "Removed before launch. The privacy officer signed off.",
          },
        ],
        result: "4 fields as designed · 1 removed before launch",
      },
    },
    {
      kicker: "By service line",
      title: "Each clinic's radius, budget and goal set apart",
      body: [
        "Clinics value a click differently. An urgent care network wants patients tonight at the clinic with the shortest wait; an orthopedic group wants consultations that turn into surgery weeks later.",
        "So campaigns are split by service line and by clinic, each with its own location assets and radius. Budgets follow capacity, and every campaign's goal is the visit it exists to produce: a check-in tonight, an employer's drug screen, a sports physical before the season.",
      ],
      visual: {
        type: "map",
        area: "North clinic · its own ad radius",
        center: { label: "North clinic", x: 44, y: 46 },
        radius: 27,
        pins: [
          { label: "Office parks", line: "Occupational health, weekdays", x: 26, y: 24 },
          { label: "High school fields", line: "Sports physicals, before the season", x: 63, y: 26 },
          { label: "New subdivisions", line: "Urgent care near me, evenings", x: 34, y: 76 },
          { label: "South clinic's area", line: "Left to its own campaign", x: 88, y: 82, outside: true },
        ],
      },
    },
  ],

  "seo/healthcare": [
    {
      kicker: "Two searches",
      title: "Understanding a symptom, then finding someone nearby",
      body: [
        "Patients search in two modes: trying to understand what's wrong, and trying to find someone close by who treats it. A single search can show both, a condition page beside a clinic listing.",
        "Google's search quality guidelines group health with finance and safety as topics where poor information causes real harm, and weigh demonstrated expertise heavily. So condition pages are written or reviewed by named clinicians, with credentials and a date of last review on the page.",
      ],
      visual: {
        type: "query",
        surface: "search",
        query: "sprained ankle when to see a doctor",
        cards: [
          {
            title: "Sprained ankle: care at home and when to come in",
            text: "Reviewed by the medical director, family medicine. Last reviewed in March.",
            source: "ashcombehealth.example",
            own: true,
          },
          { title: "Ankle sprains: symptoms and treatment", text: "A national health publisher's overview.", source: "healthpublisher.example" },
          { title: "Ashcombe Health · Clintonville urgent care", text: "X-ray on site. Open until 9 PM.", source: "Map listing", own: true },
        ],
      },
    },
    {
      kicker: "Listings kept true",
      title: "Every location's listings matched to the practice's records",
      body: [
        "Most searches that fill appointment books are local: an urgent care nearby, a pediatric walk-in, a physician's name. They're won with substantial location and provider pages, a well-kept Google Business Profile for each site, consistent directory listings and reviews.",
        "Practices change. Offices move, groups merge and providers leave, and a listing left stale sends patients to the wrong door. Each location is checked against the practice's own records on a schedule.",
      ],
      visual: {
        type: "ledger",
        title: "Listings check · Westerville clinic",
        columns: ["Practice record", "Listings"],
        rows: [
          { item: "Weekday hours", left: "8 AM to 8 PM", right: "8 AM to 8 PM" },
          { item: "Phone number", left: "Main line", right: "Main line" },
          { item: "Primary category", left: "Urgent care", right: "Urgent care" },
          {
            item: "Family physician",
            left: "Left in June",
            right: "Still listed",
            flag: "Update sent. Bookings point to the clinic meanwhile.",
          },
          { item: "Languages spoken", left: "English, Spanish", right: "English, Spanish" },
        ],
        result: "4 matched · 1 provider update in progress",
      },
    },
    {
      kicker: "Tags with care",
      title: "Tracking designed with the privacy team before launch",
      body: [
        "HIPAA limits what health information can flow to analytics and ad platforms. A standard marketing tag on an appointment form or condition page can send what regulators may treat as protected, which makes it a compliance question first and a measurement question second.",
        "So every pixel and tag on booking, condition and portal pages is audited, anything that could send health data to a third party is removed or reconfigured, and the setup is reviewed with the privacy officer.",
      ],
      visual: {
        type: "layers",
        title: "Where each tag is allowed",
        layers: [
          { name: "Location pages", line: "Analytics page views; calls counted by clinic", tag: "Measured" },
          { name: "Provider pages", line: "Page views only, no ad pixels", tag: "Limited" },
          { name: "Condition pages", line: "No advertising tags at all", tag: "No pixels" },
          { name: "Appointment form", line: "A count of requests, nothing that was typed", tag: "Count only" },
          { name: "Patient portal", line: "No marketing tags behind the login", tag: "None" },
        ],
      },
    },
  ],

  "web-design/healthcare": [
    {
      kicker: "The directory",
      title: "Provider profiles that change when the record does",
      body: [
        "The provider directory is the center of a medical group's site and the hardest part to keep true. Physicians join and leave, close their panels, add a clinic day at a second office or stop taking a plan.",
        "Built from the records the group already keeps for credentialing and scheduling, each profile shows board certification, conditions treated, locations and days, plans accepted and new-patient status. A person approves any change that adds or removes a physician.",
      ],
      visual: {
        type: "thread",
        channel: "Provider record changes · Brayholt",
        items: [
          { from: "Credentialing coordinator", text: "Hand surgeon stops taking one regional plan at month end.", tag: "Scheduled", when: "8:02 AM" },
          { from: "Scheduling lead", text: "Foot and ankle surgeon adds Monday clinics at the Greer office.", tag: "Synced", tone: "good", when: "9:15 AM" },
          { from: "Practice administrator", text: "New spine physician starts in March. Profile drafted from the record.", tag: "Needs approval", tone: "hold", when: "10:40 AM" },
          { from: "Practice administrator", text: "Approved. The profile goes live on the start date.", tag: "Approved", tone: "good", when: "11:05 AM" },
        ],
      },
    },
    {
      kicker: "Access for everyone",
      title: "Accessible forms, and help in a patient's language",
      body: [
        "HHS's Section 504 rule makes WCAG 2.1 AA the standard for the websites and apps of providers that receive HHS funding, Medicaid included. HHS moved the compliance dates back in 2026, which buys time, not an exemption.",
        "The Section 1557 rule asks covered providers to post a notice that free language assistance is available, in English and the fifteen languages most spoken in their state. Patient PDFs give way to accessible pages and forms, tested by hand rather than covered by an overlay.",
      ],
      visual: {
        type: "compare",
        artifact: "New-patient intake · knee or shoulder",
        before: {
          label: "Before · scanned PDF",
          runs: ["Download the nine-page packet. ", { del: "Print it, fill it in by hand and bring it to your first visit." }],
        },
        after: {
          label: "After · web form",
          runs: [
            { ins: "Short sections with labeled fields" },
            ", ",
            { ins: "errors announced to screen readers" },
            " and ",
            { ins: "a link to finish later" },
            ". Sent only to the practice's patient system.",
          ],
        },
        note: "Tested by keyboard and screen reader; no tracking tags on the form.",
      },
    },
    {
      kicker: "Book or request",
      title: "Book online, or request when a referral comes first",
      body: [
        "Patients can book the visit types they're free to choose, such as a new sports injury or a follow-up. Visits that need a referral, imaging or prior authorization start as a request the scheduling team completes, and the site says what's needed first.",
        "Scheduling, forms and portal links are mapped with the privacy officer: every script listed with what it collects and where it sends it, and no ad pixels or session recording on any of them.",
      ],
      visual: {
        type: "route",
        title: "Visit types · book or request",
        labels: ["Visit type", "Checked against", "Patient sees"],
        sources: ["New sports injury", "Follow-up visit", "Spine surgery consult", "Second opinion"],
        decision: { label: "Referral rules", line: "Set by the scheduling team" },
        outcomes: [
          { label: "Book now", line: "Open slots, straight into the clinic day", tone: "good", tag: "Booked" },
          { label: "Request", line: "Referral, records or imaging first", tone: "hold", tag: "Request" },
          { label: "Ad tags", line: "None on scheduling or forms", tone: "stop", tag: "None" },
        ],
      },
    },
  ],
};
