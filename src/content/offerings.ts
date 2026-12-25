import type { PillarId } from "./pillars";
import type { DemoId } from "../components/demo/registry";

/**
 * Commercial offerings above the individual services: business systems
 * (what a buyer is trying to fix) and managed services (what keeps it
 * working afterwards). Both are compositions of services the site already
 * describes, so nothing here is a new, unproven capability under a new name.
 *
 * `readiness` is honest about delivery:
 *   available            delivered today with the current team and stack.
 *   by_arrangement       delivered after a scoped pilot or with a named
 *                        dependency in place (stated in `dependsOn`).
 *   in_development       not sold yet; shown only where it explains a path.
 *
 * No prices live here. Pricing follows the approved commercial policies in
 * the workspace catalog (`policy` names the method, never an amount).
 */
export type Readiness = "available" | "by_arrangement" | "in_development";

export type BusinessSystem = {
  slug: string;
  pillar: PillarId;
  name: string;
  /** The buyer's problem, in their words. */
  problem: string;
  /** What exists afterwards. */
  outcome: string;
  /** The parts, in build order. */
  parts: { name: string; detail: string }[];
  /** Service pages that deliver it (slugs). */
  services: string[];
  /** Demonstrations that show the work. */
  demos: DemoId[];
  /** Who it is for, and the signals that qualify a lead for it. */
  qualify: string[];
  readiness: Readiness;
  dependsOn?: string;
  /** Pricing method key from the workspace catalog. */
  policy: "fixed_price" | "milestone_billing" | "monthly_retainer" | "managed_automation" | "maintenance" | "seo" | "consulting" | "enterprise";
  /** The managed services that usually follow. */
  followOn: string[];
};

export type ManagedService = {
  slug: string;
  pillar: PillarId;
  name: string;
  summary: string;
  includes: string[];
  cadence: string;
  /** What is watched, and how a problem reaches a person. */
  watch: string;
  services: string[];
  readiness: Readiness;
  dependsOn?: string;
  policy: BusinessSystem["policy"];
};

export const SYSTEMS: BusinessSystem[] = [
  {
    slug: "customer-acquisition",
    pillar: "grow",
    name: "Customer acquisition system",
    problem: "Leads arrive in bursts from channels nobody can compare, and the good ones go cold before anyone replies.",
    outcome: "Every channel tracked to qualified pipeline, landing pages that are tested rather than guessed, and a reply within minutes, with a person deciding what is sent.",
    parts: [
      { name: "Measurement", detail: "Conversion events defined first, server-side and consented, so every channel is judged on qualified leads." },
      { name: "Demand", detail: "Search, paid and content channels built around the questions buyers actually ask." },
      { name: "Conversion", detail: "Landing pages and forms tested with experiments sized before launch." },
      { name: "Follow-up", detail: "Scoring, routing and sequences that stop the moment someone replies." },
    ],
    services: ["seo", "paid-media", "cro", "marketing-automation", "marketing-analytics"],
    demos: ["paid", "cro", "leadengine", "seo"],
    qualify: ["An offer that already sells", "Volume worth measuring (a channel or two running)", "Someone who will answer leads quickly"],
    readiness: "available",
    policy: "monthly_retainer",
    followOn: ["paid-media-management", "seo-program", "conversion-program"],
  },
  {
    slug: "ai-workforce",
    pillar: "automate",
    name: "AI agents for research, drafting and triage",
    problem: "Skilled people spend their days on research, drafting and triage that follows rules they could write down.",
    outcome: "Agents take the work your team could write rules for. A person approves anything that leaves the company, and every step is logged.",
    parts: [
      { name: "Work design", detail: "Which tasks agents take, which stay with people, and where approval gates sit." },
      { name: "Agents and tools", detail: "Scoped tool access, structured outputs and a policy layer that blocks what is not allowed." },
      { name: "Evaluation", detail: "A fixed set of test cases with known answers, run before and after every change." },
      { name: "Operations", detail: "Budgets, monitoring and an audit trail for every run." },
    ],
    services: ["ai-agent-development", "custom-ai-development", "ai-automation"],
    demos: ["agents", "customai", "integrations"],
    qualify: ["Repeatable knowledge work with clear rules", "Systems with APIs or exports", "A named owner who reviews agent output"],
    readiness: "available",
    policy: "milestone_billing",
    followOn: ["ai-operations", "managed-agents"],
  },
  {
    slug: "business-operating-system",
    pillar: "build",
    name: "Custom business operating system",
    problem: "The business runs on spreadsheets, inboxes and a CRM that only half fits, and every new hire learns the workarounds.",
    outcome: "One application shaped to how the business actually works: the records, the workflow, the permissions and the reporting in one place.",
    parts: [
      { name: "Process map", detail: "How work really moves, and the data each step needs." },
      { name: "Data model", detail: "Records, relationships and permissions, enforced by the database." },
      { name: "Application", detail: "The screens people use every day, built for speed on real data." },
      { name: "Integrations", detail: "Accounting, email, calendars and the tools that stay." },
    ],
    services: ["web-app-development", "backend-development", "frontend-development", "workflow-automation"],
    demos: ["fullstack", "backend", "frontend"],
    qualify: ["A process the team repeats daily", "Software that no longer fits", "Willingness to map the work before building"],
    readiness: "available",
    policy: "milestone_billing",
    followOn: ["application-care", "edge-operations"],
  },
  {
    slug: "ai-receptionist",
    pillar: "automate",
    name: "AI receptionists and sales agents",
    problem: "Enquiries arrive out of hours or faster than anyone can answer them, and a slow reply loses the job.",
    outcome: "An assistant on the website, email and messaging that answers from your own information, qualifies, books into real availability where approved, and hands over to a person with the full context.",
    parts: [
      { name: "Knowledge", detail: "Answers drawn only from approved material, with a refusal when it does not know." },
      { name: "Qualification", detail: "The questions a good receptionist asks, recorded as a structured brief." },
      { name: "Handover", detail: "Booking or a human reply, with nothing sent or promised outside set limits." },
      { name: "Supervision", detail: "Transcripts, flagged conversations and a daily spend cap." },
    ],
    services: ["ai-agent-development", "custom-ai-development", "marketing-automation"],
    demos: ["customai", "leadengine"],
    qualify: ["Steady inbound volume", "Clear rules for what may be promised", "A calendar or booking system to connect"],
    readiness: "by_arrangement",
    dependsOn: "Website, email and messaging channels are delivered today; voice calls and outbound messaging start only after a scoped pilot with an approved communications policy.",
    policy: "milestone_billing",
    followOn: ["managed-agents", "ai-operations"],
  },
  {
    slug: "process-automation",
    pillar: "automate",
    name: "Business process automation",
    problem: "Orders, invoices and onboarding are re-keyed between systems, and errors surface weeks later.",
    outcome: "The handoffs between systems run on their own, recover from failure, and tell a named owner when something needs them.",
    parts: [
      { name: "Map", detail: "Each handoff, its data and who owns it." },
      { name: "Build", detail: "Workflows with validation, retries, idempotency and a dead-letter queue." },
      { name: "Observe", detail: "A run log per workflow and alerts that reach a person." },
    ],
    services: ["workflow-automation", "ai-automation"],
    demos: ["workflow", "integrations"],
    qualify: ["Two or more systems people copy between", "Volume measured in dozens of items a day or more"],
    readiness: "available",
    policy: "fixed_price",
    followOn: ["automation-operations"],
  },
  {
    slug: "search-visibility",
    pillar: "grow",
    name: "Organic and AI search visibility",
    problem: "Buyers search, and ask AI assistants, for exactly what you sell, and find someone else.",
    outcome: "A site that search engines and AI assistants can read and cite: technically sound, structured, and answering the questions buyers ask, location by location where it matters.",
    parts: [
      { name: "Technical", detail: "Crawlability, coverage, speed and structured data." },
      { name: "Answers", detail: "Content organized around real questions, with entities stated consistently." },
      { name: "Local", detail: "Listings, reviews and location pages for every place you serve." },
      { name: "Measurement", detail: "Search Console, AI-answer monitoring and leads, read monthly." },
    ],
    services: ["seo", "local-seo", "content-marketing"],
    demos: ["seo", "aeo", "localseo"],
    qualify: ["A site you control", "Patience for a program measured in months"],
    readiness: "available",
    policy: "seo",
    followOn: ["seo-program", "ai-visibility-monitoring", "local-listings"],
  },
  {
    slug: "software-product",
    pillar: "build",
    name: "Software product development",
    problem: "There is a validated idea and a market waiting, but no product team to build it properly.",
    outcome: "A product designed, built and shipped to real users, on infrastructure that will carry it past the first release.",
    parts: [
      { name: "Design", detail: "Research, flows and a tested prototype before code." },
      { name: "Build", detail: "Front end, back end and data model, with tests and previews from day one." },
      { name: "Release", detail: "Edge deployment, feature flags, monitoring and a rollback that works." },
    ],
    services: ["web-app-development", "web-design", "frontend-development", "backend-development", "branding"],
    demos: ["design", "frontend", "cloud"],
    qualify: ["Evidence of demand", "A decision-maker available weekly", "A first-release scope that fits a phase"],
    readiness: "available",
    policy: "milestone_billing",
    followOn: ["application-care", "edge-operations"],
  },
  {
    slug: "revenue-infrastructure",
    pillar: "grow",
    name: "Revenue growth infrastructure",
    problem: "Marketing, sales and customer messages run in separate tools, so nobody can say what drives revenue.",
    outcome: "Lifecycle messaging driven by behavior, lead management with a readable scoring model, and reporting that connects spend to revenue.",
    parts: [
      { name: "Data", detail: "Events and customer records joined across tools." },
      { name: "Lifecycle", detail: "Segments and sequences triggered by what customers do, with consent first." },
      { name: "Pipeline", detail: "Scoring, routing and service levels for every lead." },
      { name: "Reporting", detail: "Attribution and revenue reporting the leadership team reads." },
    ],
    services: ["marketing-automation", "email-marketing", "marketing-analytics", "cro"],
    demos: ["lifecycle", "leadengine", "analytics"],
    qualify: ["A CRM in use", "Customers who buy more than once, or a sales cycle longer than a week"],
    readiness: "available",
    policy: "fixed_price",
    followOn: ["lifecycle-program", "analytics-reporting"],
  },
  {
    slug: "data-intelligence",
    pillar: "build",
    name: "Enterprise data intelligence",
    problem: "Data sits in a dozen systems and every important question takes a week and a spreadsheet to answer.",
    outcome: "Validated pipelines into one model, dashboards the business trusts, and AI that answers questions from your own data with sources.",
    parts: [
      { name: "Ingest", detail: "Sources connected, validated and quarantined when they drift." },
      { name: "Model", detail: "Tested transformations into the definitions the business agrees on." },
      { name: "Use", detail: "Dashboards, alerts and retrieval-based assistants over the model." },
    ],
    services: ["marketing-analytics", "backend-development", "custom-ai-development"],
    demos: ["analytics", "customai"],
    qualify: ["Data owners who will agree definitions", "Access to the source systems"],
    readiness: "by_arrangement",
    dependsOn: "Delivered in phases; organization-wide programs start with one domain and a pilot before scaling.",
    policy: "enterprise",
    followOn: ["analytics-reporting", "ai-operations"],
  },
  {
    slug: "digital-transformation",
    pillar: "build",
    name: "Digital transformation",
    problem: "The business has outgrown how it operates, and the change touches people, process and software at once.",
    outcome: "A sequenced program: the highest-value processes rebuilt first, each wave delivered, adopted and measured before the next begins.",
    parts: [
      { name: "Assessment", detail: "Processes, systems and costs mapped, with a ranked list of changes." },
      { name: "Waves", detail: "Each wave a scoped delivery with its own acceptance and adoption plan." },
      { name: "Run", detail: "Managed operation of what has been delivered while the next wave builds." },
    ],
    services: ["workflow-automation", "web-app-development", "ai-automation", "marketing-analytics"],
    demos: ["workflow", "fullstack", "analytics"],
    qualify: ["An executive sponsor", "Budget for more than one phase", "Teams available for discovery"],
    readiness: "by_arrangement",
    dependsOn: "Starts with a paid assessment; later waves are scoped and agreed one at a time.",
    policy: "consulting",
    followOn: ["automation-operations", "application-care", "analytics-reporting"],
  },
];

export const MANAGED: ManagedService[] = [
  { slug: "edge-operations", pillar: "build", name: "Managed hosting and edge operations", summary: "Your applications run on Cloudflare’s edge, watched and maintained.", includes: ["Deployments, previews and rollbacks", "Uptime and error monitoring", "Domain, certificate and caching settings", "Monthly cost review"], cadence: "Monthly", watch: "Health checks and error rates; alerts reach a named person.", services: ["web-app-development"], readiness: "available", policy: "maintenance" },
  { slug: "application-care", pillar: "build", name: "Application maintenance and support", summary: "Software we built, kept current, secure and improving.", includes: ["Library and security updates", "Bug fixes within agreed response times", "A small monthly allowance for improvements", "Quarterly architecture review"], cadence: "Monthly", watch: "Errors, known weaknesses and page speed.", services: ["web-app-development", "backend-development", "frontend-development"], readiness: "available", policy: "maintenance" },
  { slug: "automation-operations", pillar: "automate", name: "Managed automation operations", summary: "Delivered automations run, monitored and tuned.", includes: ["Run monitoring and failure handling", "Failed runs reviewed and run again", "Changes as systems around them change", "Monthly run report"], cadence: "Monthly", watch: "Failed and retried runs; a named owner is alerted.", services: ["workflow-automation", "ai-automation"], readiness: "available", policy: "managed_automation" },
  { slug: "ai-operations", pillar: "automate", name: "AI operations", summary: "AI features tested, costed and kept within limits.", includes: ["Test cases run on every change", "Cost and speed watched, with a cap on spend", "Review of flagged cases and changes in quality", "Prompt and model updates"], cadence: "Monthly", watch: "Test scores, spend against the cap, refusals and flagged answers.", services: ["custom-ai-development", "ai-agent-development"], readiness: "available", policy: "managed_automation" },
  { slug: "managed-agents", pillar: "automate", name: "Supervised AI agents", summary: "Agents doing defined work under your rules, supervised by us.", includes: ["Daily review of flagged runs", "Changes to what each agent may do", "Approval queues kept moving", "Monthly quality report"], cadence: "Monthly", watch: "Blocked actions, approvals waiting and quality scores.", services: ["ai-agent-development"], readiness: "by_arrangement", dependsOn: "Follows a delivered agent and written rules for what it may do.", policy: "managed_automation" },
  { slug: "seo-program", pillar: "grow", name: "SEO program", summary: "Technical health, content and authority, worked on every month.", includes: ["Monthly technical audit and fixes", "Content planned from real queries", "Internal linking and structured data", "Monthly report on queries, traffic and leads"], cadence: "Monthly, after a fixed-scope audit", watch: "Coverage, rankings for target queries and organic leads.", services: ["seo", "content-marketing"], readiness: "available", policy: "seo" },
  { slug: "ai-visibility-monitoring", pillar: "grow", name: "AI search visibility monitoring", summary: "How AI assistants describe and cite you, tracked and improved.", includes: ["A fixed set of questions asked of each assistant", "The facts about your company kept consistent", "Content changes where answers are wrong", "Monthly visibility report"], cadence: "Monthly", watch: "Mentions and citations for the tracked questions; inclusion is never certain.", services: ["seo"], readiness: "available", policy: "seo" },
  { slug: "local-listings", pillar: "grow", name: "Local listings and reviews", summary: "Every location consistent, reviewed and answered.", includes: ["Listing consistency across directories", "Review monitoring and drafted responses for approval", "Location page upkeep", "Monthly visibility grid"], cadence: "Monthly", watch: "Listing mismatches, new reviews and visibility by location.", services: ["local-seo"], readiness: "available", policy: "seo" },
  { slug: "paid-media-management", pillar: "grow", name: "Paid media management", summary: "Campaigns run against a cost per qualified lead you set.", includes: ["Campaign and creative management", "Budget moves governed by agreed rules", "Conversion tracking upkeep", "Weekly notes, monthly review"], cadence: "Monthly retainer", watch: "Spend pacing, cost per qualified lead and tracking health.", services: ["paid-media"], readiness: "available", policy: "monthly_retainer" },
  { slug: "lifecycle-program", pillar: "grow", name: "Lifecycle email program", summary: "Behavior-driven messages written, tested and kept clean.", includes: ["New sequences and tests each month", "Clean lists, and checks that mail reaches the inbox", "Consent and do-not-email lists kept current", "Monthly report on clicks and conversions"], cadence: "Monthly", watch: "Mail reaching the inbox, complaints and conversions by message.", services: ["email-marketing", "marketing-automation"], readiness: "available", policy: "monthly_retainer" },
  { slug: "conversion-program", pillar: "grow", name: "Conversion optimization program", summary: "A steady cadence of properly sized experiments.", includes: ["Research and a ranked test backlog", "Experiments designed, built and read correctly", "Decisions documented", "Quarterly review"], cadence: "Monthly retainer", watch: "Whether each test splits visitors evenly, and the numbers it must not hurt.", services: ["cro"], readiness: "available", policy: "monthly_retainer" },
  { slug: "analytics-reporting", pillar: "grow", name: "Analytics and reporting", summary: "The numbers the business runs on, kept correct.", includes: ["Data imports and dashboards kept running", "Data-quality checks and fixes", "New reports on request within an allowance", "Monthly review with leadership"], cadence: "Monthly", watch: "Failed imports, wrong values and late data.", services: ["marketing-analytics"], readiness: "available", policy: "monthly_retainer" },
  { slug: "content-social", pillar: "grow", name: "Content and social program", summary: "Content planned from what your audience asks, published on schedule.", includes: ["Monthly calendar from audience themes", "Articles and social cut-downs", "Review and approval before anything is scheduled", "Monthly engagement report"], cadence: "Monthly", watch: "Calendar delivery and engagement by theme.", services: ["content-marketing", "social-media"], readiness: "available", policy: "monthly_retainer" },
  { slug: "security-care", pillar: "build", name: "Security and access care", summary: "The basics that prevent most incidents, done every month.", includes: ["Scans for outdated libraries and exposed keys", "Access reviews for staff and services", "Backup and restore checks", "Incident response support"], cadence: "Monthly", watch: "Known weaknesses, exposed keys and unusual access.", services: ["backend-development", "web-app-development"], readiness: "available", policy: "maintenance" },
];

export const READINESS_LABEL: Record<Readiness, string> = {
  available: "Available now",
  by_arrangement: "By arrangement",
  in_development: "In development",
};

export const systemBySlug = (slug: string) => SYSTEMS.find((s) => s.slug === slug);
export const managedBySlug = (slug: string) => MANAGED.find((m) => m.slug === slug);
