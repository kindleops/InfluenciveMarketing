/**
 * The commercial architecture: three pillars, each with its own character.
 *
 *   BUILD     — structural. Software that holds the work together.
 *   AUTOMATE  — kinetic. Agents and workflows that do the work.
 *   GROW      — compounding. Demand that finds the system and stays.
 *
 * The homepage, the /build /automate /grow pages, the services hub and the
 * intake all read from here, so a pillar means the same thing everywhere.
 * Nothing here is a claim about past clients or results.
 */

export type PillarId = "build" | "automate" | "grow";

export type Pillar = {
  id: PillarId;
  /** The word, set in capitals in the motif. */
  name: string;
  /** Position on the ascent: 0 is the foundation. */
  step: 0 | 1 | 2;
  /** One line, the promise. */
  promise: string;
  /** Two sentences in plain language for a non-technical reader. */
  plain: string;
  /** Character: what this pillar feels like, used by the art direction. */
  character: string;
  /** Light temperature — see data-light in styles/lighting.css. */
  light: "cobalt" | "violet" | "cyan";
  capabilities: { name: string; detail: string }[];
  /** Service slugs under /services that belong to this pillar. */
  services: { label: string; href: string }[];
  /** Questions this pillar answers, in a buyer's words. */
  questions: string[];
};

export const PILLARS: Pillar[] = [
  {
    id: "build",
    name: "Build",
    step: 0,
    promise: "Software that holds the work together.",
    plain:
      "The web apps, portals, APIs and data your team and customers use every day. Built to be fast, accessible and easy to change, so the systems on top of them have something solid to stand on.",
    character: "Structural, exact, quiet. Blueprint lines and hard edges.",
    light: "cobalt",
    capabilities: [
      { name: "Web applications", detail: "SaaS products, client portals and internal tools on React and Next.js." },
      { name: "Front-end engineering", detail: "Interfaces with performance budgets, design systems and accessibility checked in CI." },
      { name: "Back-end and APIs", detail: "Typed APIs, background jobs, queues and the integrations between your systems." },
      { name: "Data foundations", detail: "Schemas, pipelines and the warehouse tables agents and reports read from." },
      { name: "Marketing sites", detail: "Fast, structured sites that search engines and answer engines can read." },
      { name: "Operate", detail: "Monitoring, error tracking, releases and a named team after launch." },
    ],
    services: [
      { label: "Web app development", href: "/services/web-app-development" },
      { label: "Front-end development", href: "/services/frontend-development" },
      { label: "Back-end & APIs", href: "/services/backend-development" },
      { label: "Web design", href: "/services/web-design" },
    ],
    questions: [
      "We need a portal our customers can log into.",
      "Our internal tools are spreadsheets held together by habit.",
      "The site is slow and nobody wants to touch the code.",
    ],
  },
  {
    id: "automate",
    name: "Automate",
    step: 1,
    promise: "AI that does the work, and stops when it should.",
    plain:
      "Agents and workflows that take repetitive work off your team: reading inbound requests, updating systems, drafting replies, reconciling numbers. A person approves anything that matters, and every step is logged.",
    character: "Kinetic, precise, accountable. Signals moving between tools.",
    light: "violet",
    capabilities: [
      { name: "AI agents", detail: "Agents that call a small set of well-defined tools, with permissions, approvals and evaluations." },
      { name: "Workflow automation", detail: "Flows across the tools you already pay for, in n8n, Make or custom code." },
      { name: "Retrieval and LLM features", detail: "Answers grounded in your own documents, with citations and refusal when unsure." },
      { name: "Human in the loop", detail: "Approval steps where a person decides, with the model's reasoning attached." },
      { name: "Evaluation", detail: "Test sets of realistic cases run before launch and on every change." },
      { name: "Observability", detail: "A record of every run: inputs, tool calls, cost, outcome and who approved it." },
    ],
    services: [
      { label: "AI automation", href: "/services/ai-automation" },
      { label: "AI agent development", href: "/services/ai-agent-development" },
      { label: "Workflow automation", href: "/services/workflow-automation" },
      { label: "Custom AI & LLM apps", href: "/services/custom-ai-development" },
    ],
    questions: [
      "Our team re-types the same information into four systems.",
      "We want AI in the business but not a chatbot nobody uses.",
      "Every request waits in an inbox until someone has time.",
    ],
  },
  {
    id: "grow",
    name: "Grow",
    step: 2,
    promise: "Demand that finds the system, and stays.",
    plain:
      "Search, paid media, conversion and lifecycle work that brings the right people in and keeps the ones you have. Measured in your own analytics, connected to the systems you built.",
    character: "Compounding, open, measured. Curves that keep rising.",
    light: "cyan",
    capabilities: [
      { name: "SEO and answer engines", detail: "Technical SEO, content architecture and structured data for search and AI answers." },
      { name: "Paid media", detail: "Search and social campaigns with tracking you can audit." },
      { name: "Conversion", detail: "Testing pages, forms and offers against your own numbers." },
      { name: "Lifecycle automation", detail: "Onboarding, nurture and win-back sequences triggered by real behavior." },
      { name: "Analytics", detail: "Event tracking, attribution and dashboards people actually open." },
      { name: "Local presence", detail: "Listings, reviews and location pages for businesses with a physical footprint." },
    ],
    services: [
      { label: "SEO", href: "/services/seo" },
      { label: "Paid media", href: "/services/paid-media" },
      { label: "Conversion optimization", href: "/services/cro" },
      { label: "Marketing automation", href: "/services/marketing-automation" },
      { label: "Marketing analytics", href: "/services/marketing-analytics" },
      { label: "Local SEO", href: "/services/local-seo" },
    ],
    questions: [
      "We rank for our name and nothing else.",
      "Ad spend goes out and we can't say what came back.",
      "Leads arrive and nobody follows up for days.",
    ],
  },
];

export const pillar = (id: PillarId) => PILLARS.find((p) => p.id === id)!;

/* ---- Pillar pages: /build, /automate, /grow ------------------------------
 *
 * The long-form copy for each pillar's own page. Kept apart from `Pillar` so
 * the homepage's fields stay small and stable; the page reads both. Every
 * line describes how the work is done, never a past client or a result.
 */

export type PillarPageCopy = {
  /** ≤ 60 characters; the brand is appended by the root template. */
  metaTitle: string;
  /** 110–165 characters. */
  metaDescription: string;
  /** The chip above the hero title. */
  eyebrow: string;
  /** Why this pillar exists, in plain language. */
  why: { title: [string, string]; body: string[] };
  /** A second sentence for each capability, keyed by its name. */
  capabilityNotes: Record<string, string>;
  /** Map, prototype, evaluate, launch, operate — as this pillar runs them. */
  process: { title: string; detail: string }[];
  /** When to choose each service, keyed by its href. */
  serviceNotes: Record<string, string>;
  /** Where we would start with each buyer question, in the same order. */
  questionAnswers: string[];
  /** How this pillar relates to each of the other two. */
  connects: Partial<Record<PillarId, string>>;
  /** Further reading on the site. Links to unpublished pages are dropped. */
  links: { label: string; href: string }[];
  /** Answer slugs under /answers. Unpublished answers are dropped. */
  answers: string[];
  faqs: { q: string; a: string }[];
};

export const PILLAR_PAGES: Record<PillarId, PillarPageCopy> = {
  build: {
    metaTitle: "Build: Web Apps, APIs and Data Foundations",
    metaDescription:
      "Web apps, client portals, APIs and data foundations built to be fast, accessible and easy to change, so the automation and growth on top have solid ground.",
    eyebrow: "Pillar 01 · The foundation",
    why: {
      title: ["Everything else", "stands on this."],
      body: [
        "Most companies don't have a software problem they can name. They have a portal customers can't use, an internal tool that is really a spreadsheet, a site nobody wants to touch, and an export someone runs by hand every Monday. Build is where we fix the ground those things sit on.",
        "We work in TypeScript, React and Next.js, with typed APIs and data models your team can read. Accessibility is checked in continuous integration, performance has a budget, and every release can be rolled back. None of that is visible on launch day. All of it decides whether the software is still easy to change a year later.",
        "Build comes first in the ascent because an agent is only as reliable as the systems it calls, and a campaign is only as good as the page and the data it lands on. Sometimes the right first project is here even when the goal is automation.",
      ],
    },
    capabilityNotes: {
      "Web applications":
        "We start from the few jobs users come to do and build those well before adding screens. Authentication, roles and audit history are designed in, not bolted on.",
      "Front-end engineering":
        "Components live in one design system shared by product and marketing, so a change to a button is made once. Keyboard use and screen readers are tested, not assumed.",
      "Back-end and APIs":
        "Every endpoint has a contract and a test. Slow work moves to queues with retries, so a failing third party delays a job instead of losing it.",
      "Data foundations":
        "Tables are named for the business, not for the tool that wrote them, and we document which numbers are the source of truth. Agents and dashboards read the same rows.",
      "Marketing sites":
        "Content is structured data rather than pasted HTML, so pages can be checked for substance, linked correctly and read by crawlers and language models alike.",
      Operate:
        "After launch you get error alerts that reach a person, a release log you can read, and a short monthly note on what changed and what we would do next.",
    },
    process: [
      { title: "Map", detail: "We walk through the work the software must support with the people who do it, list every system it touches and agree what done means. You get a written scope with the risky parts named." },
      { title: "Prototype", detail: "A working slice of the riskiest flow, on real data where we can get it. It exists to be wrong cheaply, before the expensive decisions are made." },
      { title: "Evaluate", detail: "Sessions with real users, an accessibility audit, load tests on the endpoints that matter and a review of the data model against the questions the business will ask of it." },
      { title: "Launch", detail: "A staged release behind feature flags, with redirects, monitoring and a rollback plan written before go-live rather than during it." },
      { title: "Operate", detail: "Releases on a predictable cadence, dependency updates and a backlog ranked with you. The code and the accounts are yours from the first commit." },
    ],
    serviceNotes: {
      "/services/web-app-development": "When the product is the software: a SaaS app, a portal or an internal tool with real users and roles.",
      "/services/frontend-development": "When the back end works but the interface is slow, inconsistent or hard to change.",
      "/services/backend-development": "When systems need to talk to each other reliably, or data has to move without someone copying it.",
      "/services/web-design": "When the marketing site needs a new structure and a design that can carry it.",
    },
    questionAnswers: [
      "We'd start with the three things customers log in to do and the system of record behind each one. Login, roles and an audit trail ship with the first release, not the third.",
      "We'd map who edits each sheet and why, then replace the riskiest one first with a small tool on a real database. The rest follow once the pattern has proved itself.",
      "We'd measure before rewriting anything. A performance budget, a component library and a cleaner content model often fix more than a new framework would.",
    ],
    connects: {
      automate:
        "Build gives Automate something to stand on. Agents call APIs, read tables and write back to systems of record. When those are typed, documented and permissioned, an automation can be tested and trusted. When they aren't, the first job of any agent is working around them.",
      grow:
        "Grow brings demand that Build has to hold. Search traffic lands on pages that must load fast and read clearly, campaigns need forms that never drop a lead, and analytics needs events the software actually emits. A growth plan that outruns its foundation pays for visitors the site can't serve.",
    },
    links: [
      { label: "How this website was built", href: "/work/this-website" },
      { label: "The Product Surface, a concept", href: "/work/the-product-surface" },
      { label: "Capabilities", href: "/capabilities" },
      { label: "How we work", href: "/approach" },
    ],
    answers: [
      "how-much-does-it-cost-to-build-a-web-app",
      "how-much-does-it-cost-to-build-a-saas-product",
      "next-js-vs-react",
      "front-end-vs-back-end-development",
      "what-is-backend-development",
      "what-is-an-mvp",
    ],
    faqs: [
      {
        q: "What stack do you build on?",
        a: "Usually TypeScript, React and Next.js on the front end, Node on the back end and Postgres for data. We use what you already run when it is sound, and we say so plainly when it isn't.",
      },
      {
        q: "Do we own the code?",
        a: "Yes. The repository, the cloud accounts and the domain sit in your organization from the first commit. We work in them as collaborators, so ending the engagement never requires a migration.",
      },
      {
        q: "Can you work alongside our engineering team?",
        a: "Yes, and it is often the best arrangement. We can own a defined part of the system, pair with your engineers on it, or set up the patterns and hand them over with documentation and code review.",
      },
      {
        q: "How long does a Build project take?",
        a: "A focused slice, such as one portal flow or one internal tool, is usually a matter of weeks. A full product takes longer and ships in releases, so something real is in users' hands early. We size it after the mapping step, not before.",
      },
      {
        q: "What happens after launch?",
        a: "Either we operate it with you on a monthly arrangement covering releases, monitoring and updates, or we hand over with documentation, a recorded walkthrough and a period of support. Which one is agreed before work starts.",
      },
    ],
  },

  automate: {
    metaTitle: "Automate: AI Agents and Workflow Automation",
    metaDescription:
      "AI agents and workflow automation that take repetitive work off your team, with human approval for anything that matters and a log of every step they take.",
    eyebrow: "Pillar 02 · The motion",
    why: {
      title: ["Work that moves", "without being pushed."],
      body: [
        "In most companies the expensive part of a process isn't the decision. It's the copying: a request arrives by email, someone retypes it into the CRM, opens a ticket, updates a sheet and replies by hand. Automate is where that motion becomes software.",
        "We use a model only where judgment on unstructured input is needed, such as reading a request, classifying it or drafting a reply. Everything else is ordinary code or a workflow tool, because rules are cheaper, faster and easier to test than prompts.",
        "Every automation we ship has an owner on your team, a point where a person approves anything with real consequences, and a log you can read after the fact. If it can't explain what it did, it isn't finished.",
      ],
    },
    capabilityNotes: {
      "AI agents":
        "An agent gets the fewest tools that do the job, each with narrow permissions. It knows when to stop and hand over, and that hand-off is tested as carefully as the happy path.",
      "Workflow automation":
        "We pick the tool by who will maintain it: n8n or Make when your team will edit the flows, custom code when volume, cost or logic outgrows them.",
      "Retrieval and LLM features":
        "Documents are indexed with their source, and answers carry citations a reader can open. When the sources don't support an answer, the system says so instead of guessing.",
      "Human in the loop":
        "Approvals arrive where people already work, in Slack, email or the tool itself, with the proposed action, the evidence behind it and a quick way to change it.",
      Evaluation:
        "Before launch we assemble real, anonymized cases with the right outcome written down. Every prompt or model change runs against them, so quality is a test result rather than a feeling.",
      Observability:
        "Runs are stored with their inputs, tool calls, cost and result. When something goes wrong you can replay the run, see the step that failed and fix the cause.",
    },
    process: [
      { title: "Map", detail: "We sit with the people doing the work and time each step. The output is a ranked list of what to automate, what to leave alone and where a person must stay in the loop." },
      { title: "Prototype", detail: "One flow, end to end, on a copy of real data. It runs in the open so your team can see every decision the model makes and argue with it." },
      { title: "Evaluate", detail: "The prototype runs against the test set and against edge cases your team supplies. We agree a quality bar in writing, and nothing goes live until it clears that bar." },
      { title: "Launch", detail: "First in shadow mode, where it proposes and a person acts. Then with approvals on. Then with approvals kept only where the stakes require them." },
      { title: "Operate", detail: "We watch failures, cost per run and the cases handed to people, retune when your tools or policies change, and add the next flow once the first has earned trust." },
    ],
    serviceNotes: {
      "/services/ai-automation": "When the goal is to take a whole category of work off the team and the mix of rules and models is still open.",
      "/services/ai-agent-development": "When a task needs judgment across several tools, such as triage, research or account updates, and a fixed flow won't do.",
      "/services/workflow-automation": "When the steps are known and the problem is people carrying data between systems by hand.",
      "/services/custom-ai-development": "When you want a language model feature inside your own product or internal tools, grounded in your data.",
    },
    questionAnswers: [
      "We'd find the system that should be the source of truth, then build one flow that writes from it to the other three, with a log of every write. Most of this is plain integration; a model, if any, reads the messy input.",
      "We'd look for a task with clear inputs, a clear output and a person who checks it today. That is where an agent saves time from the first week, and where its mistakes are caught before anyone outside sees them.",
      "We'd have a model read and sort every request as it arrives, draft the routine replies for approval, and route the rest to a named owner with a summary attached. Nothing waits for someone to open the inbox.",
    ],
    connects: {
      build:
        "Automate stands on what Build provides. An agent that calls a documented API with scoped credentials can be tested; one that scrapes a screen or edits a shared spreadsheet can't. Where that foundation is missing, we often build a thin, typed layer first so the automation has something dependable to call.",
      grow:
        "Automate feeds Grow clean data and speed. When every lead is enriched, routed and answered within minutes, and every event lands in the CRM the same way, growth work can measure what happened instead of guessing. Follow-up speed is often where a campaign is won or lost.",
    },
    links: [
      { label: "Watch example automations run", href: "/automations" },
      { label: "AI agent development", href: "/services/ai-agent-development" },
      { label: "The Operating Layer, a concept", href: "/work/the-operating-layer" },
      { label: "How we work", href: "/approach" },
    ],
    answers: [
      "what-is-an-ai-agent",
      "ai-agent-vs-chatbot",
      "how-much-does-ai-automation-cost",
      "how-much-does-it-cost-to-build-an-ai-agent",
      "n8n-vs-zapier-vs-make",
      "what-is-rag-in-ai",
    ],
    faqs: [
      {
        q: "Will an AI agent make decisions without us?",
        a: "Only the ones you agree it should. We set approval rules per action: an agent might file a ticket on its own but need a person to issue a refund. Those rules live in configuration you can read and change.",
      },
      {
        q: "Which AI models do you use?",
        a: "Whichever passes your test set at a cost you accept. We design so the model can be swapped without rewriting the automation around it, because the best option changes faster than most systems do.",
      },
      {
        q: "What happens when the model gets something wrong?",
        a: "It is caught by a check, an approval step or the evaluation set, and the case is logged. We review those cases, adjust the prompt, the tools or the rules, and rerun the full test set before the fix ships.",
      },
      {
        q: "Do we need clean data before we start?",
        a: "Not perfectly clean, but we do need to know where the truth lives. Part of mapping is finding which system is authoritative for each field. Sometimes the first deliverable is fixing that, which pays off for every automation after it.",
      },
      {
        q: "Should we use n8n, Make or custom code?",
        a: "It depends on who maintains it and how often it runs. Visual tools suit flows your team will edit themselves; custom code suits high volume, complex logic or strict cost control. We often mix them and write down why.",
      },
    ],
  },

  grow: {
    metaTitle: "Grow: SEO, Paid Media, Conversion and Lifecycle",
    metaDescription:
      "SEO, paid media, conversion and lifecycle work connected to the systems you built, measured in your own analytics so you can see what each channel returned.",
    eyebrow: "Pillar 03 · The return",
    why: {
      title: ["Demand that", "compounds."],
      body: [
        "Growth work fails quietly when it is disconnected from everything else. Traffic lands on a page that wasn't built for it, leads sit in a form tool nobody checks, and the reporting can't say which channel paid for itself. Grow is where we connect demand to the system that has to serve it.",
        "We favor channels that compound: content and structured data that keep being found, lifecycle sequences that keep working after launch, and conversion fixes that raise the yield of every visitor who comes after. Paid media earns its place by being measured honestly against the rest.",
        "Every number we report comes from your own analytics and your own CRM, with the tracking documented so anyone can audit it. If we can't measure a channel well enough to judge it, we say so before spending on it.",
      ],
    },
    capabilityNotes: {
      "SEO and answer engines":
        "We build topic architecture around the questions buyers actually ask, with pages that answer them directly and markup that search engines and AI assistants can read and cite.",
      "Paid media":
        "Campaigns start from what a customer is worth, not from a budget someone picked. Outcomes flow back from the CRM, so bidding learns from closed deals rather than form fills.",
      Conversion:
        "We look at where visitors leave before proposing a test, and run tests long enough to mean something. Small, unglamorous fixes to forms and load times often beat a redesign.",
      "Lifecycle automation":
        "Sequences start from events your product or CRM already records, such as a sign-up, a stalled deal or a lapsed customer, so each message matches what the person just did.",
      Analytics:
        "One measurement plan, written down: which events exist, what each one means and where it is stored. Dashboards are built for the decisions people make each week, then kept short.",
      "Local presence":
        "Consistent listings, a steady routine for asking for and answering reviews, and location pages with real substance for each place you actually serve.",
    },
    process: [
      { title: "Map", detail: "We audit tracking, search visibility, ad accounts and the path from first visit to customer. The output is a short list of where demand is leaking and what it would take to stop it." },
      { title: "Prototype", detail: "A small, measurable bet where a change will count for the most: a page rebuilt around one query, a campaign with clean conversion tracking, or a single lifecycle sequence." },
      { title: "Evaluate", detail: "Results are read in your analytics against a baseline taken before the work, over a period long enough to separate signal from noise. Bets that don't hold up are stopped." },
      { title: "Launch", detail: "What worked is scaled into a program, with a content calendar, campaign structure or sequence library your team can see and edit." },
      { title: "Operate", detail: "A monthly rhythm of reporting, tests and new content, with spend and effort moved toward what the data supports and away from what it doesn't." },
    ],
    serviceNotes: {
      "/services/seo": "When you should be found for what you sell, not only for your name, and that now includes AI answers.",
      "/services/paid-media": "When you need demand now and want spend you can trace through to revenue.",
      "/services/cro": "When traffic arrives but too little of it turns into leads or sales.",
      "/services/marketing-automation": "When leads and customers need timely follow-up that nobody has time to send by hand.",
      "/services/marketing-analytics": "When the numbers disagree with each other and nobody trusts the dashboard.",
      "/services/local-seo": "When customers find you by searching nearby and then visit a physical location.",
    },
    questionAnswers: [
      "We'd map the questions buyers ask before they know your name, check which ones you can credibly answer, and build those pages first, along with the technical fixes that let them be found.",
      "We'd fix measurement before touching bids: conversion tracking tied to the CRM, a value for each type of lead, and a report finance would sign off. Then we'd decide what to scale and what to switch off.",
      "We'd route every lead the moment it arrives, send a useful reply straight away and put a named person on the follow-up, with a sequence that continues if they go quiet. This is where Grow leans on Automate.",
    ],
    connects: {
      build:
        "Grow brings demand that Build must hold. More visitors are only good news if pages load fast, forms never lose a submission and the site's structure gives search engines something to understand. We check the foundation before we turn up the traffic.",
      automate:
        "Grow runs on what Automate provides. Fast follow-up, clean CRM records and events that land the same way every time are what make attribution possible and lifecycle work timely. Without them, growth reporting turns into guesswork.",
    },
    links: [
      { label: "The Growth Engine, a concept", href: "/work/the-growth-engine" },
      { label: "How this website structures content for search", href: "/work/this-website" },
      { label: "Industries we work in", href: "/industries" },
      { label: "How we work", href: "/approach" },
    ],
    answers: [
      "how-to-rank-in-ai-overviews",
      "what-is-generative-engine-optimization",
      "how-to-measure-marketing-roi",
      "what-is-lifecycle-marketing",
      "why-is-my-website-not-converting",
      "is-google-ads-worth-it",
    ],
    faqs: [
      {
        q: "How long before SEO shows results?",
        a: "Technical fixes can show up within weeks of being crawled, while new content usually takes months to earn its place. We set expectations per query after the audit and report progress against the baseline, not against a promise.",
      },
      {
        q: "Do you manage ad budgets directly?",
        a: "We run campaigns in accounts you own, so the history and the billing stay with you. Spend is set from what a customer is worth to you and reviewed monthly against results in your own analytics.",
      },
      {
        q: "Can you work with our existing marketing team?",
        a: "Yes. Often we take the technical and measurement side, such as tracking, structured data, landing pages and lifecycle wiring, while your team keeps the brand voice and the channels it knows best.",
      },
      {
        q: "How do you report results?",
        a: "In your analytics and your CRM, not in a deck of screenshots. Every metric has a written definition, and we show the trend against the baseline taken before we started, including what didn't work.",
      },
      {
        q: "Do you write content for AI search?",
        a: "We write for people with real questions, structured so search engines and AI assistants can read and cite it: direct answers, clear headings, schema markup and honest sourcing. There is no separate trick for AI answers.",
      },
    ],
  },
};
