/**
 * The commercial architecture: three pillars, each with its own character.
 *
 *   BUILD     — structural. Software that holds the work together.
 *   AUTOMATE  — kinetic. Agents and workflows that do the work.
 *   GROW      — compounding. Customers come in, and come back.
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
      "The web apps, portals, APIs and data your team and customers use every day. They are fast, accessible and easy to change, so the systems on top of them have something solid to stand on.",
    character: "Structural, exact, quiet. Blueprint lines and hard edges.",
    light: "cobalt",
    capabilities: [
      { name: "Web applications", detail: "SaaS products, client portals and internal tools on React and Next.js." },
      { name: "Front-end engineering", detail: "Interfaces with performance budgets, design systems and accessibility checked in CI." },
      { name: "Back-end and APIs", detail: "Typed APIs, background jobs, queues and the integrations between your systems." },
      { name: "Data foundations", detail: "Schemas, pipelines and the warehouse tables agents and reports read from." },
      { name: "Marketing sites", detail: "Fast, structured sites that search engines and answer engines can read." },
      { name: "Operate", detail: "Monitoring, error tracking and releases after launch." },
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
      { name: "Human in the loop", detail: "Approval steps where a person decides, with the model’s reasoning attached." },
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
    promise: "Marketing that finds customers and brings them back.",
    plain:
      "Search, paid media, conversion and lifecycle work that brings the right people in and keeps the ones you have. Measured in your own analytics, connected to the systems you built.",
    character: "Compounding, open, measured. Curves that keep rising.",
    light: "cyan",
    capabilities: [
      { name: "SEO and answer engines", detail: "Technical SEO, content architecture and direct answers for search engines and AI assistants." },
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
      "Ad spend goes out and we can’t say what came back.",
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
  /** What each kind of work includes: one sentence, in reading order. */
  covers: { title: string; text: string }[];
  /** How the work is held together: the last word under what it covers. */
  footing: string;
  /** Map, prototype, evaluate, launch, operate, as this pillar runs them: what happens, and what you hold at the end. */
  process: { title: string; hold: string; detail: string }[];
  /** When to choose each service, keyed by its href. */
  serviceNotes: Record<string, string>;
  /** Where we would start with each buyer question, in the same order. */
  questionAnswers: string[];
  /** How this pillar works with the other two. A pillar's name in braces is its link. */
  together: string;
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
    covers: [
      { title: "Web applications", text: "SaaS products, client portals and internal tools on React and Next.js, starting with the few jobs people come to do, with roles and audit history designed in." },
      { title: "Front-end engineering", text: "Interfaces on one design system shared by product and marketing, with a performance budget, accessibility checks in CI, and keyboard and screen reader testing." },
      { title: "Back-end and APIs", text: "Typed APIs, integrations and background jobs, each endpoint with a contract and a test, on queues that retry, so a failing vendor delays a job instead of losing it." },
      { title: "Data foundations", text: "Schemas, pipelines and warehouse tables named for the business, with the source of truth written down, so agents and dashboards read the same rows." },
      { title: "Marketing sites", text: "Fast sites whose content is structured data, so every page can be checked for substance, linked correctly and read by search engines and answer engines." },
      { title: "Operate", text: "Monitoring, error alerts that reach a person, a release log you can read, and a short written note on what changed and what we would do next." },
    ],
    footing: "We work in TypeScript, React and Next.js, with data models your team can read. Every release can be rolled back, and the software is still easy to change a year later.",
    process: [
      { title: "Map", hold: "A written scope, with the risky parts named", detail: "We walk through the work with the people who do it, list every system it touches and agree on what done means." },
      { title: "Prototype", hold: "A working slice of the riskiest flow", detail: "It runs on real data where we can get it, and it is allowed to be wrong while being wrong is still cheap." },
      { title: "Evaluate", hold: "Findings from real users, an accessibility audit and load tests", detail: "We also check the data model against the questions the business will ask of it." },
      { title: "Launch", hold: "A staged release, and a rollback plan written before it", detail: "New work goes out behind feature flags, with redirects and monitoring already in place." },
      { title: "Operate", hold: "Planned releases, and a backlog ranked with you", detail: "Dependencies stay current. The code and the accounts sit in your organization from the first commit." },
    ],
    serviceNotes: {
      "/services/web-app-development": "When the product is the software: a SaaS app, a portal or an internal tool with real users and roles.",
      "/services/frontend-development": "When the back end works but the interface is slow, inconsistent or hard to change.",
      "/services/backend-development": "When systems need to talk to each other reliably, or data has to move without someone copying it.",
      "/services/web-design": "When the marketing site needs a new structure and a design that can carry it.",
    },
    questionAnswers: [
      "We’d start with the three things customers log in to do and the system of record behind each one. Login, roles and an audit trail ship with the first release.",
      "We’d map who edits each sheet and why, then replace the riskiest one first with a small tool on a real database. The rest follow once the pattern has proved itself.",
      "We’d measure before rewriting anything. A performance budget, a component library and a cleaner content model often fix more than a new framework would.",
    ],
    together: "{Automate} calls the APIs and tables that Build leaves behind, and {Grow} sends visitors to its pages. An agent is only as reliable as the systems it calls, and a campaign is only as good as the page it lands on. Sometimes the right first project is here even when the goal is automation.",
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
        a: "Usually TypeScript, React and Next.js on the front end, Node on the back end and Postgres for data. We use what you already run when it is sound, and we say so plainly when it isn’t.",
      },
      {
        q: "Do we own the code?",
        a: "Yes, under the agreement we sign: US copyright law generally needs that assignment in writing. The repository, the cloud accounts and the domain sit in your organization from the first commit. We work in them as collaborators, so ending the engagement never requires a migration.",
      },
      {
        q: "Can you work alongside our engineering team?",
        a: "Yes, and it is often the best arrangement. We can own a defined part of the system, pair with your engineers on it, or set up the patterns and hand them over with documentation and code review.",
      },
      {
        q: "How long does a Build project take?",
        a: "It depends on the scope. A focused slice, such as one portal flow or one internal tool, is smaller than a full product, which ships in releases so something real is in users’ hands early. We size it after the mapping step, not before.",
      },
      {
        q: "What happens after launch?",
        a: "Either we operate it with you, covering releases, monitoring and updates, or we hand over with documentation, a recorded walkthrough and a period of support. Which one is agreed before work starts.",
      },
    ],
  },

  automate: {
    metaTitle: "Automate: AI Agents and Workflow Automation",
    metaDescription:
      "AI agents and workflow automation that take repetitive work off your team, with human approval for anything that matters and a log of every step they take.",
    covers: [
      { title: "AI agents", text: "Agents that get the fewest tools that do the job, each with narrow permissions, and that know when to stop and hand over to a person." },
      { title: "Workflow automation", text: "Flows across the tools you already pay for: in n8n or Make when your team will edit them, in custom code when volume, cost or logic outgrows those." },
      { title: "Retrieval and LLM features", text: "Answers grounded in your own documents, with citations a reader can open, and a plain refusal when the sources don’t support one." },
      { title: "Human in the loop", text: "Approval steps in Slack, email or the tool itself, each with the proposed action, the evidence behind it and a quick way to change it." },
      { title: "Evaluation", text: "Real, anonymized cases with the right outcome written down, run before launch and again on every prompt or model change." },
      { title: "Observability", text: "A record of every run, with its inputs, tool calls, cost, result and approver, so a failure can be replayed and fixed at its cause." },
    ],
    footing: "We use a model only where judgment on unstructured input is needed, such as reading a request, classifying it or drafting a reply. Everything else is ordinary code or a workflow tool, because rules are cheaper, faster and easier to test than prompts.",
    process: [
      { title: "Map", hold: "A ranked list: what to automate, what to leave alone and where a person stays", detail: "We sit with the people doing the work and time each step." },
      { title: "Prototype", hold: "One flow, end to end, on a copy of real data", detail: "It runs in the open, so your team can see every decision the model makes and argue with it." },
      { title: "Evaluate", hold: "A quality bar, agreed in writing", detail: "The flow runs against the test set and the edge cases your team supplies. Nothing goes live until it clears the bar." },
      { title: "Launch", hold: "The flow at work, with a person approving", detail: "First it only proposes and a person acts. Then it acts once approved. Approvals stay wherever the stakes require them." },
      { title: "Operate", hold: "A log of every run, and the next flow once the first has earned trust", detail: "We watch failures, cost per run and the cases handed to people, and retune when your tools or policies change." },
    ],
    serviceNotes: {
      "/services/ai-automation": "When the goal is to take a whole category of work off the team and the mix of rules and models is still open.",
      "/services/ai-agent-development": "When a task needs judgment across several tools, such as triage, research or account updates, and a fixed flow won’t do.",
      "/services/workflow-automation": "When the steps are known and the problem is people carrying data between systems by hand.",
      "/services/custom-ai-development": "When you want a language model feature inside your own product or internal tools, grounded in your data.",
    },
    questionAnswers: [
      "We’d find the system that should be the source of truth, then build one flow that writes from it to the other three, with a log of every write. Most of this is plain integration; a model, if any, reads the messy input.",
      "We’d look for a task with clear inputs, a clear output and a person who checks it today. That is where an agent saves time early, and where its mistakes are caught before anyone outside sees them.",
      "We’d have a model read and sort every request as it arrives, draft the routine replies for approval, and route the rest to the right person with a summary attached. Nothing waits for someone to open the inbox.",
    ],
    together: "An agent that calls a documented API can be tested; one that scrapes a screen can’t. Where that foundation is missing we often have {Build} lay a thin, typed layer first. {Grow} gets leads that are answered promptly and events that land in the CRM the same way every time.",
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
    covers: [
      { title: "SEO and answer engines", text: "Technical SEO, pages organized around the questions buyers ask, direct answers that search engines and AI assistants can cite, and structured data where it can earn a rich result." },
      { title: "Paid media", text: "Search and social campaigns that start from what a customer is worth, with outcomes from the CRM flowing back so bidding learns from closed deals." },
      { title: "Conversion", text: "Tests of pages, forms and offers against your own numbers, starting where visitors leave and running long enough to mean something." },
      { title: "Lifecycle automation", text: "Onboarding, nurture and win-back sequences that start from events your product or CRM already records, such as a sign-up or a stalled deal." },
      { title: "Analytics", text: "One written measurement plan for events and attribution, and short dashboards built for the decisions people make each week." },
      { title: "Local presence", text: "Consistent listings, a steady routine for asking for and answering reviews, and location pages with real substance for each place you serve." },
    ],
    footing: "Every number we report comes from your own analytics and your own CRM, with the tracking documented so anyone can audit it. If we can’t measure a channel well enough to judge it, we say so before spending on it.",
    process: [
      { title: "Map", hold: "A short list of where demand leaks, and what would stop it", detail: "We audit tracking, search visibility, ad accounts and the path from first visit to customer." },
      { title: "Prototype", hold: "One small bet you can measure", detail: "A page rebuilt around one query, a campaign with clean conversion tracking, or a single lifecycle sequence." },
      { title: "Evaluate", hold: "Results, read against a baseline taken before the work", detail: "In your analytics, over a period long enough to separate signal from noise. Bets that don’t hold up are stopped." },
      { title: "Launch", hold: "A content calendar, campaign structure or sequence library", detail: "What worked becomes a program your team can see and edit." },
      { title: "Operate", hold: "A steady rhythm of reporting, tests and new content", detail: "Spend and effort move toward what the data supports." },
    ],
    serviceNotes: {
      "/services/seo": "When buyers know your name but can’t find you by what you sell, in search results or in AI answers.",
      "/services/paid-media": "When you need demand now and want spend you can trace through to revenue.",
      "/services/cro": "When traffic arrives but too little of it turns into leads or sales.",
      "/services/marketing-automation": "When leads and customers need timely follow-up that nobody has time to send by hand.",
      "/services/marketing-analytics": "When the numbers disagree with each other and nobody trusts the dashboard.",
      "/services/local-seo": "When customers find you by searching nearby and then visit a physical location.",
    },
    questionAnswers: [
      "We’d map the questions buyers ask before they know your name, check which ones you can credibly answer, and build those pages first, along with the technical fixes that let them be found.",
      "We’d fix measurement before touching bids: conversion tracking tied to the CRM, a value for each type of lead, and a report finance would sign off. Then we’d decide what to scale and what to switch off.",
      "We’d route every lead the moment it arrives, send a useful reply right away and put a named person on the follow-up, with a sequence that continues if they go quiet. This is where Grow leans on Automate.",
    ],
    together: "More visitors are only good news if pages load fast and forms never lose a submission, so we check what {Build} has laid down before we turn up the traffic. {Automate} handles the follow-up: every lead routed on arrival, every event recorded the same way, which is what makes attribution possible.",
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
        a: "Technical fixes can show up once the pages are crawled again, while new content usually takes longer to earn its place. We set expectations per query after the audit and report progress against the baseline, not against a promise.",
      },
      {
        q: "Do you manage ad budgets directly?",
        a: "We run campaigns in accounts you own, so the history and the billing stay with you. Spend is set from what a customer is worth to you and reviewed against results in your own analytics.",
      },
      {
        q: "Can you work with our existing marketing team?",
        a: "Yes. Often we take the technical and measurement side, such as tracking, structured data, landing pages and lifecycle wiring, while your team keeps the brand voice and the channels it knows best.",
      },
      {
        q: "How do you report results?",
        a: "In your analytics and your CRM, not in a deck of screenshots. Every metric has a written definition, and we show the trend against the baseline taken before we started, including what didn’t work.",
      },
      {
        q: "Do you write content for AI search?",
        a: "We write for people with real questions, structured so search engines and AI assistants can read and cite it: direct answers, clear headings and honest sourcing. Schema markup helps a page qualify for rich results, but Google says its AI answers don’t require it. There is no separate trick.",
      },
    ],
  },
};
