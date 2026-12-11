/**
 * The commercial service register: the one definition of what Ascervon sells,
 * which every other system (the solutions consultant, Project Architect, the
 * CRM catalog, proposals, agreements, onboarding, agents and revenue
 * reporting) must resolve against.
 *
 * This file is in a PUBLIC repository, so it holds no amounts. Price bands,
 * per-service prices and deliverability verification live in the database
 * with explicit approval states, and nothing is approved by default.
 *
 * Deliverability here is a PROPOSAL from the evidence in this repository
 * (public service pages, runnable demonstrations, published work). It counts
 * as verified only once a founder confirms it in the workspace.
 *
 * Pure module: no "@/" imports, so domain tests can load it directly.
 */
import type { PolicyKey } from "../catalog";

export type Classification = "essential" | "professional" | "advanced" | "enterprise" | "managed";

/** The five internal engagement classifications. Amounts are founder-set bands in the database. */
export const CLASSIFICATIONS: Record<Classification, { label: string; cadence: "one_time" | "monthly"; scope: string }> = {
  essential: { label: "Essential", cadence: "one_time", scope: "Audits, assessments, narrowly scoped integrations, targeted improvements and clearly bounded deliverables." },
  professional: { label: "Professional", cadence: "one_time", scope: "Websites, automation systems, AI assistants, marketing engagements and smaller software projects." },
  advanced: { label: "Advanced", cadence: "one_time", scope: "Complex applications, CRM platforms, comprehensive automation and advanced engineering." },
  enterprise: { label: "Enterprise", cadence: "one_time", scope: "SaaS platforms, autonomous workforces, enterprise infrastructure and transformation programs." },
  managed: { label: "Managed", cadence: "monthly", scope: "Recurring engineering, marketing, AI, infrastructure, maintenance, optimization and operations." },
};
export const CLASSIFICATION_KEYS = Object.keys(CLASSIFICATIONS) as Classification[];

/**
 * ready: delivered today with existing people and tooling.
 * conditional: deliverable when stated conditions hold (access, scope, an evaluation set).
 * arrangement: only with a partner, specialist or capability not yet in place; scoped case by case.
 * not_ready: not offered.
 */
export type Deliverability = "ready" | "conditional" | "arrangement" | "not_ready";
export const DELIVERABILITY_LABEL: Record<Deliverability, string> = {
  ready: "Ready",
  conditional: "Ready with conditions",
  arrangement: "By arrangement",
  not_ready: "Not offered",
};

export type Pathway = "free_consultation" | "free_presence_assessment" | "paid_technical_audit" | "paid_discovery" | "fixed_scope" | "enterprise_discovery" | "managed_onboarding";

/** Ways in. Paid discovery is for uncertainty; simple, well-defined work goes straight to a fixed scope. */
export const PATHWAYS: Record<Pathway, { label: string; paid: boolean; when: string; system: string; status: "operational" | "manual" | "missing"; gap?: string }> = {
  free_consultation: { label: "Free initial consultation", paid: false, when: "Anyone with a real problem; the default first step.", system: "Inquiry flow, solutions consultant, discovery booking link", status: "operational" },
  free_presence_assessment: { label: "Free limited public-presence assessment", paid: false, when: "Prospects whose problem is visible from outside: site speed, mobile, forms, search.", system: "Business Audit (read-only, public pages) on the opportunity", status: "manual", gap: "Run by staff; no self-serve request or client-facing report yet." },
  paid_technical_audit: { label: "Paid technical audit", paid: true, when: "A specific system needs an expert read before anyone commits to a build.", system: "Proposal (consulting policy) → agreement → invoice", status: "manual" },
  paid_discovery: { label: "Paid architecture and discovery", paid: true, when: "Complex or uncertain scope: custom software, AI agents, integrations across several systems.", system: "Proposal (consulting policy) → agreement → invoice; Project Architect brief as input", status: "manual" },
  fixed_scope: { label: "Direct fixed-scope purchase", paid: true, when: "Simple, well-defined work: a landing page, an integration, an audit.", system: "Proposal (fixed price) → agreement → invoice", status: "manual", gap: "No self-serve checkout; every purchase goes through a reviewed proposal." },
  enterprise_discovery: { label: "Custom enterprise discovery", paid: true, when: "Multi-team programs, regulated data or several workstreams.", system: "Proposal (enterprise policy), scoped per engagement", status: "manual" },
  managed_onboarding: { label: "Managed service onboarding", paid: true, when: "After a delivered project, or for a service we can take over as it stands.", system: "Recurring agreement → onboarding checklist → retainer invoices", status: "manual" },
};
export const PATHWAY_KEYS = Object.keys(PATHWAYS) as Pathway[];

export type RegisterPillar = "build" | "automate" | "grow";

export type RegisterEntry = {
  key: string;
  name: string;
  pillar: RegisterPillar;
  /** Classifications this service is sold in, smallest first. */
  classes: Classification[];
  /** Pricing model; ties to the commercial policies in catalog.ts. */
  method: PolicyKey;
  /** Public service pages that describe it (slugs under /services). */
  pages: string[];
  pathways: Pathway[];
  /** The narrow, low-cost first engagement, where one exists. */
  starter: string | null;
  deliverability: Deliverability;
  /** Evidence behind the proposed deliverability, or what is missing. */
  basis: string;
  /** The recurring service a delivered project naturally moves into. */
  recurring: string[];
};

const R = (e: RegisterEntry) => e;

export const SERVICES: RegisterEntry[] = [
  /* ---- BUILD ---- */
  R({ key: "website", name: "Website development", pillar: "build", classes: ["professional", "advanced"], method: "fixed_price", pages: ["web-design"], pathways: ["free_consultation", "free_presence_assessment", "fixed_scope"], starter: "Performance and conversion pass on an existing site", deliverability: "ready", basis: "Public service page; design and frontend demonstrations; this site.", recurring: ["website_care", "managed_seo"] }),
  R({ key: "landing_page", name: "Landing pages", pillar: "build", classes: ["essential", "professional"], method: "fixed_price", pages: ["web-design"], pathways: ["free_consultation", "fixed_scope"], starter: "One campaign landing page with tracking", deliverability: "ready", basis: "Public service page; frontend demonstration.", recurring: ["continuous_optimization"] }),
  R({ key: "modernization", name: "Website modernization", pillar: "build", classes: ["professional", "advanced"], method: "milestone_billing", pages: ["web-design", "frontend-development"], pathways: ["free_presence_assessment", "paid_technical_audit", "fixed_scope"], starter: "Migration audit and redirect map", deliverability: "conditional", basis: "Conditions: content volume known, redirect map approved, access to the current host.", recurring: ["website_care"] }),
  R({ key: "custom_software", name: "Custom software", pillar: "build", classes: ["advanced", "enterprise"], method: "milestone_billing", pages: ["web-app-development"], pathways: ["free_consultation", "paid_discovery"], starter: "Paid architecture and discovery", deliverability: "conditional", basis: "Full-stack and backend demonstrations; this platform. Condition: paid discovery first for anything multi-module.", recurring: ["software_maintenance", "dedicated_engineering"] }),
  R({ key: "frontend", name: "Front-end engineering", pillar: "build", classes: ["professional", "advanced"], method: "milestone_billing", pages: ["frontend-development"], pathways: ["free_consultation", "fixed_scope"], starter: "Performance and accessibility pass on one key flow", deliverability: "ready", basis: "Public service page; frontend demonstration.", recurring: ["software_maintenance"] }),
  R({ key: "backend", name: "Back-end engineering", pillar: "build", classes: ["professional", "advanced"], method: "milestone_billing", pages: ["backend-development"], pathways: ["free_consultation", "paid_technical_audit", "fixed_scope"], starter: "API and data-model review", deliverability: "ready", basis: "Public service page; backend demonstration.", recurring: ["software_maintenance", "managed_infrastructure"] }),
  R({ key: "fullstack", name: "Full-stack development", pillar: "build", classes: ["professional", "advanced"], method: "milestone_billing", pages: ["web-app-development"], pathways: ["free_consultation", "paid_discovery", "fixed_scope"], starter: null, deliverability: "ready", basis: "Public service page; full-stack demonstration.", recurring: ["software_maintenance"] }),
  R({ key: "mobile", name: "Mobile applications", pillar: "build", classes: ["advanced", "enterprise"], method: "milestone_billing", pages: [], pathways: ["paid_discovery"], starter: null, deliverability: "arrangement", basis: "No native mobile work in published evidence; responsive web and PWA only unless a specialist is engaged.", recurring: ["software_maintenance"] }),
  R({ key: "saas", name: "SaaS development", pillar: "build", classes: ["advanced", "enterprise"], method: "enterprise", pages: ["web-app-development"], pathways: ["paid_discovery", "enterprise_discovery"], starter: "Paid architecture and discovery", deliverability: "conditional", basis: "Multi-tenant platform work in this repository. Condition: phased, after paid discovery; billing and compliance scoped explicitly.", recurring: ["software_maintenance", "managed_infrastructure", "dedicated_engineering"] }),
  R({ key: "crm", name: "CRM development", pillar: "build", classes: ["professional", "advanced"], method: "milestone_billing", pages: [], pathways: ["free_consultation", "paid_discovery"], starter: "Pipeline and lead-routing audit", deliverability: "conditional", basis: "This platform's CRM and lead-routing systems. Condition: vendor CRMs (HubSpot, Salesforce) need admin access and are configured, not rebuilt.", recurring: ["managed_automation", "analytics"] }),
  R({ key: "ecommerce", name: "E-commerce", pillar: "build", classes: ["professional", "advanced"], method: "milestone_billing", pages: [], pathways: ["free_consultation", "paid_discovery"], starter: "Checkout and product-page audit", deliverability: "arrangement", basis: "No published commerce build; platform builds (Shopify, headless) scoped case by case.", recurring: ["website_care", "continuous_optimization"] }),
  R({ key: "brand_identity", name: "Brand identity", pillar: "build", classes: ["professional"], method: "fixed_price", pages: ["branding"], pathways: ["free_consultation"], starter: null, deliverability: "arrangement", basis: "Public page exists; identity work needs a verified designer or partner before it is sold.", recurring: [] }),
  R({ key: "product_design", name: "Product design", pillar: "build", classes: ["professional", "advanced"], method: "milestone_billing", pages: [], pathways: ["free_consultation", "paid_discovery"], starter: "UX review of one critical flow", deliverability: "conditional", basis: "Design-system demonstration. Condition: interface and UX design; not illustration or motion.", recurring: ["dedicated_engineering"] }),
  R({ key: "cloud", name: "Cloud infrastructure", pillar: "build", classes: ["professional", "advanced"], method: "milestone_billing", pages: [], pathways: ["paid_technical_audit", "fixed_scope"], starter: "Hosting and cost review", deliverability: "conditional", basis: "Cloud demonstration; Cloudflare Workers deployment of this platform. Condition: Cloudflare and Vercel-class platforms; large AWS or GCP estates by arrangement.", recurring: ["managed_infrastructure"] }),

  /* ---- AUTOMATE ---- */
  R({ key: "ai_agents", name: "AI agents", pillar: "automate", classes: ["professional", "advanced"], method: "milestone_billing", pages: ["ai-agent-development", "custom-ai-development"], pathways: ["free_consultation", "paid_discovery"], starter: "Agent feasibility study on real cases", deliverability: "conditional", basis: "Agents demonstration; the solutions consultant. Condition: an evaluation set from the client's cases and human approval points before launch.", recurring: ["managed_agents"] }),
  R({ key: "multi_agent", name: "Multi-agent orchestration", pillar: "automate", classes: ["advanced", "enterprise"], method: "enterprise", pages: ["ai-agent-development"], pathways: ["enterprise_discovery"], starter: null, deliverability: "arrangement", basis: "AGNTEI is not yet hosted or authenticated (see workforce.ts); sold only as scoped engineering, never as a running workforce.", recurring: ["managed_agents"] }),
  R({ key: "ai_receptionist", name: "AI receptionists", pillar: "automate", classes: ["professional"], method: "milestone_billing", pages: [], pathways: ["free_consultation", "fixed_scope"], starter: "Call-flow design and after-hours pilot", deliverability: "arrangement", basis: "Needs a telephony and voice vendor, call-recording consent rules per state, and an escalation path to a person.", recurring: ["ai_receptionist_service"] }),
  R({ key: "ai_sales_assistant", name: "AI sales assistants", pillar: "automate", classes: ["professional", "advanced"], method: "milestone_billing", pages: [], pathways: ["free_consultation", "fixed_scope"], starter: "Website assistant answering from approved content", deliverability: "conditional", basis: "The solutions consultant on this site. Condition: answers only from approved content; no autonomous outbound.", recurring: ["managed_agents"] }),
  R({ key: "automation", name: "Business automation", pillar: "automate", classes: ["essential", "professional", "advanced"], method: "fixed_price", pages: ["workflow-automation", "ai-automation"], pathways: ["free_consultation", "free_presence_assessment", "fixed_scope", "paid_discovery"], starter: "One workflow automated with a run log", deliverability: "ready", basis: "Public service pages; workflow demonstration; automation library.", recurring: ["managed_automation"] }),
  R({ key: "marketing_automation", name: "Marketing automation", pillar: "automate", classes: ["essential", "professional"], method: "fixed_price", pages: ["marketing-automation"], pathways: ["free_consultation", "fixed_scope"], starter: "Lead routing and first-response sequence", deliverability: "conditional", basis: "Public service page; lead-engine demonstration. Condition: the client's own email platform and consented lists.", recurring: ["email_program", "managed_automation"] }),
  R({ key: "api", name: "API development", pillar: "automate", classes: ["professional", "advanced"], method: "milestone_billing", pages: ["backend-development"], pathways: ["free_consultation", "fixed_scope"], starter: null, deliverability: "ready", basis: "Backend and integrations demonstrations; this platform's typed APIs.", recurring: ["software_maintenance"] }),
  R({ key: "mcp", name: "MCP development", pillar: "automate", classes: ["essential", "professional"], method: "fixed_price", pages: ["custom-ai-development"], pathways: ["free_consultation", "fixed_scope"], starter: "One MCP server over one internal system", deliverability: "conditional", basis: "Custom AI pipeline demonstration. Condition: read-first tools, scoped credentials, no destructive tools without approval.", recurring: ["managed_integrations"] }),
  R({ key: "webhooks", name: "Webhooks", pillar: "automate", classes: ["essential", "professional"], method: "fixed_price", pages: ["backend-development"], pathways: ["fixed_scope"], starter: "Signed webhook receiver with retries", deliverability: "ready", basis: "Signed webhook handling in this platform (Stripe and provider webhooks).", recurring: ["managed_integrations"] }),
  R({ key: "integrations", name: "System integrations", pillar: "automate", classes: ["essential", "professional", "advanced"], method: "fixed_price", pages: ["ai-automation", "workflow-automation"], pathways: ["free_consultation", "fixed_scope", "paid_discovery"], starter: "Two systems connected, with monitoring", deliverability: "ready", basis: "Integrations demonstration. Condition for every job: both systems expose an API we may use.", recurring: ["managed_integrations"] }),
  R({ key: "data_pipelines", name: "Data pipelines", pillar: "automate", classes: ["professional", "advanced"], method: "milestone_billing", pages: ["marketing-analytics"], pathways: ["paid_technical_audit", "paid_discovery"], starter: "Source inventory and data-quality audit", deliverability: "conditional", basis: "Analytics demonstration. Condition: data the client owns and may move; volumes scoped up front.", recurring: ["analytics"] }),
  R({ key: "ops_intelligence", name: "Operational intelligence", pillar: "automate", classes: ["professional", "advanced"], method: "fixed_price", pages: ["marketing-analytics"], pathways: ["free_consultation", "fixed_scope"], starter: "One live dashboard from verified sources", deliverability: "conditional", basis: "Analytics demonstration; this platform's command center. Condition: numbers must reconcile with their source.", recurring: ["analytics"] }),

  /* ---- GROW ---- */
  R({ key: "technical_seo", name: "Technical SEO", pillar: "grow", classes: ["essential", "professional"], method: "fixed_price", pages: ["seo"], pathways: ["free_presence_assessment", "paid_technical_audit", "fixed_scope"], starter: "Technical SEO audit", deliverability: "ready", basis: "Public service page; SEO demonstration; this site's structured data and sitemaps.", recurring: ["managed_seo"] }),
  R({ key: "local_seo", name: "Local SEO", pillar: "grow", classes: ["essential", "professional"], method: "seo", pages: ["local-seo"], pathways: ["free_presence_assessment", "fixed_scope"], starter: "Listings and location-page audit", deliverability: "conditional", basis: "Public service page; local visibility demonstration. Condition: owner access to the business profiles.", recurring: ["managed_seo"] }),
  R({ key: "enterprise_seo", name: "Enterprise SEO", pillar: "grow", classes: ["advanced", "enterprise"], method: "seo", pages: ["seo"], pathways: ["enterprise_discovery"], starter: null, deliverability: "arrangement", basis: "No published enterprise-scale SEO engagement; scoped case by case.", recurring: ["managed_seo"] }),
  R({ key: "programmatic_seo", name: "Programmatic SEO", pillar: "grow", classes: ["professional", "advanced"], method: "milestone_billing", pages: ["seo"], pathways: ["paid_discovery"], starter: "Template and data-source feasibility", deliverability: "conditional", basis: "This site's generated location, industry and answer pages. Condition: real, unique data per page; no thin pages.", recurring: ["managed_seo"] }),
  R({ key: "aeo_geo", name: "AEO and GEO", pillar: "grow", classes: ["essential", "professional"], method: "consulting", pages: ["seo"], pathways: ["free_presence_assessment", "paid_technical_audit"], starter: "AI search visibility assessment", deliverability: "conditional", basis: "AEO demonstration. Condition: a repeatable prompt set; inclusion in AI answers is never promised.", recurring: ["managed_ai_visibility"] }),
  R({ key: "paid_ads", name: "Paid advertising", pillar: "grow", classes: ["professional", "managed"], method: "monthly_retainer", pages: ["paid-media"], pathways: ["free_consultation", "paid_technical_audit", "managed_onboarding"], starter: "Account and tracking audit", deliverability: "arrangement", basis: "Campaign intelligence demonstration only; no verified ad-management history yet. Ad spend stays on the client's own accounts.", recurring: ["paid_ads_management"] }),
  R({ key: "social", name: "Social media", pillar: "grow", classes: ["managed"], method: "monthly_retainer", pages: ["social-media"], pathways: ["free_consultation", "managed_onboarding"], starter: null, deliverability: "arrangement", basis: "Social intelligence demonstration only; content production capacity not yet verified.", recurring: ["content_program"] }),
  R({ key: "email", name: "Email marketing", pillar: "grow", classes: ["professional", "managed"], method: "fixed_price", pages: ["email-marketing"], pathways: ["free_consultation", "fixed_scope", "managed_onboarding"], starter: "Deliverability and lifecycle audit", deliverability: "conditional", basis: "Lifecycle demonstration. Condition: consented lists and the client's own sending domain.", recurring: ["email_program"] }),
  R({ key: "content", name: "Content marketing", pillar: "grow", classes: ["professional", "managed"], method: "monthly_retainer", pages: ["content-marketing"], pathways: ["free_consultation", "managed_onboarding"], starter: "Content audit and query map", deliverability: "conditional", basis: "This site's guides and answers. Condition: subject-matter review by the client for regulated topics.", recurring: ["content_program"] }),
  R({ key: "cro", name: "Conversion optimization", pillar: "grow", classes: ["essential", "professional", "managed"], method: "monthly_retainer", pages: ["cro"], pathways: ["free_presence_assessment", "paid_technical_audit", "managed_onboarding"], starter: "Conversion audit of one funnel", deliverability: "conditional", basis: "Experiment lab demonstration. Condition: enough traffic to read a test; otherwise fixes without experiments.", recurring: ["continuous_optimization"] }),
  R({ key: "managed_tech", name: "Managed technology services", pillar: "build", classes: ["managed"], method: "maintenance", pages: [], pathways: ["managed_onboarding"], starter: "Takeover assessment of an existing system", deliverability: "conditional", basis: "Condition: systems we built, or ones that pass a paid takeover assessment.", recurring: ["software_maintenance", "managed_infrastructure"] }),
];

export type RecurringEntry = {
  key: string;
  name: string;
  pillar: RegisterPillar;
  method: PolicyKey;
  /** The public managed-service card it corresponds to, if any. */
  offering: string | null;
  /** How it is charged. Never "unlimited". */
  setup: string;
  recurring: string;
  usage: string | null;
  /** What the monthly fee covers, and its ceiling. */
  boundary: string;
  /** Proposed operating commitments, written into each agreement; not public promises. */
  commitments: string;
  escalation: string;
  /** Projects that lead into it. */
  from: string[];
  deliverability: Deliverability;
};

const M = (e: RecurringEntry) => e;
const ESC = "Named owner first; unresolved after the agreed window goes to the account lead, then the founder.";

export const RECURRING: RecurringEntry[] = [
  M({ key: "managed_seo", name: "Managed SEO", pillar: "grow", method: "seo", offering: "seo-program", setup: "Fixed-scope audit first (paid, or credited)", recurring: "Monthly fee per site", usage: null, boundary: "A set number of fixes and content pieces per month, agreed in writing", commitments: "Monthly report from Search Console data", escalation: ESC, from: ["technical_seo", "website", "local_seo", "programmatic_seo"], deliverability: "ready" }),
  M({ key: "managed_ai_visibility", name: "Managed AI search visibility", pillar: "grow", method: "seo", offering: "ai-visibility-monitoring", setup: "Visibility assessment and prompt set", recurring: "Monthly fee per brand", usage: "Assistant query costs passed through above an included allowance", boundary: "A fixed tracked prompt set; changes to it are a scoped request", commitments: "Monthly visibility report; inclusion never promised", escalation: ESC, from: ["aeo_geo"], deliverability: "conditional" }),
  M({ key: "managed_agents", name: "Managed AI agents", pillar: "automate", method: "managed_automation", offering: "managed-agents", setup: "Follows a delivered agent build", recurring: "Monthly fee per agent", usage: "Model inference passed through at cost or billed per run above an included allowance", boundary: "Supervision, flagged-run review and policy changes; new capabilities are projects", commitments: "Flagged runs reviewed on agreed business days; monthly quality report", escalation: ESC, from: ["ai_agents", "ai_sales_assistant", "multi_agent"], deliverability: "conditional" }),
  M({ key: "ai_operations", name: "AI operations", pillar: "automate", method: "managed_automation", offering: "ai-operations", setup: "Evaluation set and cost caps agreed", recurring: "Monthly fee per AI feature", usage: "Model inference passed through at cost above an included allowance", boundary: "Evaluation runs, cost and drift monitoring, prompt and model updates; new features are projects", commitments: "Spend held within agreed caps; evaluation run on every change", escalation: ESC, from: ["ai_agents", "ai_sales_assistant", "mcp"], deliverability: "conditional" }),
  M({ key: "ai_receptionist_service", name: "AI receptionist service", pillar: "automate", method: "managed_automation", offering: null, setup: "Call-flow build and pilot", recurring: "Monthly platform fee per line", usage: "Per-minute telephony and voice costs", boundary: "Agreed call flows and hours; new flows are scoped", commitments: "Escalation to a person on every unhandled call", escalation: ESC, from: ["ai_receptionist"], deliverability: "arrangement" }),
  M({ key: "managed_automation", name: "Managed automation", pillar: "automate", method: "managed_automation", offering: "automation-operations", setup: "None for automations we built; takeover assessment otherwise", recurring: "Monthly fee by number of workflows", usage: "Platform task or run fees passed through", boundary: "Monitoring, failure handling and small changes within an hours allowance", commitments: "Failed runs handled within the agreed window", escalation: ESC, from: ["automation", "marketing_automation", "crm"], deliverability: "ready" }),
  M({ key: "managed_integrations", name: "Managed integrations", pillar: "automate", method: "managed_automation", offering: "automation-operations", setup: "None for integrations we built", recurring: "Monthly fee by number of connected systems", usage: null, boundary: "Monitoring, vendor API changes, retries and replays", commitments: "Vendor API changes tracked and absorbed within the allowance", escalation: ESC, from: ["integrations", "webhooks", "mcp", "api"], deliverability: "ready" }),
  M({ key: "website_care", name: "Website care", pillar: "build", method: "maintenance", offering: null, setup: "Onboarding check of an existing site", recurring: "Monthly fee per site", usage: null, boundary: "Updates, monitoring, backups and a small monthly change allowance", commitments: "Uptime and error monitoring; agreed response windows", escalation: ESC, from: ["website", "modernization", "landing_page", "ecommerce"], deliverability: "ready" }),
  M({ key: "software_maintenance", name: "Software maintenance", pillar: "build", method: "maintenance", offering: "application-care", setup: "None for software we built; paid takeover assessment otherwise", recurring: "Monthly fee by system size", usage: null, boundary: "Security updates, bug fixes and an improvement allowance in hours", commitments: "Bug response windows by severity, written into the agreement", escalation: ESC, from: ["custom_software", "fullstack", "frontend", "backend", "saas", "api"], deliverability: "ready" }),
  M({ key: "managed_infrastructure", name: "Managed infrastructure", pillar: "build", method: "maintenance", offering: "edge-operations", setup: "Infrastructure review", recurring: "Monthly fee per environment", usage: "Cloud provider charges billed to the client's own account", boundary: "Deployments, monitoring, DNS and TLS, monthly cost review", commitments: "Health checks and alerting; rollback procedure documented", escalation: ESC, from: ["cloud", "saas", "backend", "managed_tech"], deliverability: "conditional" }),
  M({ key: "paid_ads_management", name: "Paid advertising management", pillar: "grow", method: "monthly_retainer", offering: "paid-media-management", setup: "Account and tracking audit", recurring: "Monthly management fee (flat, or tiered by spend)", usage: "Ad spend paid by the client directly to the platform", boundary: "Agreed channels and campaigns; new channels are scoped", commitments: "Budget moves only under agreed rules", escalation: ESC, from: ["paid_ads", "landing_page"], deliverability: "arrangement" }),
  M({ key: "email_program", name: "Email marketing programme", pillar: "grow", method: "monthly_retainer", offering: "lifecycle-program", setup: "Deliverability and lifecycle audit", recurring: "Monthly fee", usage: "Sending-platform fees on the client's account", boundary: "A set number of new messages and tests per month", commitments: "Consent and suppression kept current", escalation: ESC, from: ["email", "marketing_automation"], deliverability: "conditional" }),
  M({ key: "content_program", name: "Content marketing programme", pillar: "grow", method: "monthly_retainer", offering: "content-social", setup: "Content audit and calendar", recurring: "Monthly fee by volume", usage: null, boundary: "A set number of pieces per month; client approval before publishing", commitments: "Calendar delivered on schedule", escalation: ESC, from: ["content", "social", "technical_seo"], deliverability: "conditional" }),
  M({ key: "analytics", name: "Analytics and reporting", pillar: "grow", method: "monthly_retainer", offering: "analytics-reporting", setup: "Tracking and data-quality audit", recurring: "Monthly fee", usage: null, boundary: "Pipeline upkeep and new reports within an allowance", commitments: "Data-quality checks; numbers reconcile with sources", escalation: ESC, from: ["ops_intelligence", "data_pipelines", "crm"], deliverability: "conditional" }),
  M({ key: "dedicated_engineering", name: "Dedicated engineering", pillar: "build", method: "monthly_retainer", offering: null, setup: "None", recurring: "Monthly fee per allocated capacity", usage: null, boundary: "A fixed number of engineering days per month; no rollover beyond one month", commitments: "Sprint plan and demo each cycle", escalation: ESC, from: ["custom_software", "saas", "product_design"], deliverability: "conditional" }),
  M({ key: "fractional_cto", name: "Fractional technology leadership", pillar: "build", method: "monthly_retainer", offering: null, setup: "Technology assessment", recurring: "Monthly fee for a fixed number of days", usage: null, boundary: "Advisory and architecture decisions; delivery is separate", commitments: "A monthly written technology review", escalation: ESC, from: ["custom_software", "saas", "cloud"], deliverability: "conditional" }),
  M({ key: "continuous_optimization", name: "Continuous optimization", pillar: "grow", method: "monthly_retainer", offering: "conversion-program", setup: "Conversion audit", recurring: "Monthly fee", usage: "Testing-tool fees on the client's account", boundary: "A set number of experiments or fixes per month", commitments: "Experiments read correctly or not called", escalation: ESC, from: ["cro", "landing_page", "website"], deliverability: "conditional" }),
  M({ key: "local_listings", name: "Local listings and reviews", pillar: "grow", method: "seo", offering: "local-listings", setup: "Listings audit", recurring: "Monthly fee per location", usage: null, boundary: "Listing upkeep and drafted review responses for approval", commitments: "Nothing is posted without the client's approval", escalation: ESC, from: ["local_seo"], deliverability: "conditional" }),
  M({ key: "security_care", name: "Security and access care", pillar: "build", method: "maintenance", offering: "security-care", setup: "Security baseline review", recurring: "Monthly fee by system size", usage: null, boundary: "Scanning, access reviews and restore checks; incident response beyond the allowance is billed separately", commitments: "Findings reported monthly; critical findings raised the same day", escalation: ESC, from: ["custom_software", "backend", "saas", "managed_tech"], deliverability: "conditional" }),
];

export const serviceByKey = (k: string) => SERVICES.find((s) => s.key === k);
export const recurringByKey = (k: string) => RECURRING.find((s) => s.key === k);
/** The register entries a public service page belongs to. */
export const servicesForPage = (slug: string) => SERVICES.filter((s) => s.pages.includes(slug));

/**
 * Integrity of the register against the rest of the system. Every caller that
 * presents services (site, consultant, Architect, catalog, agents) relies on
 * these holding; tests assert an empty result.
 */
export function registerProblems(ctx: { pageSlugs: string[]; offeringSlugs: string[]; policyKeys: string[] }): string[] {
  const out: string[] = [];
  const keys = new Set<string>();
  for (const s of [...SERVICES, ...RECURRING]) {
    if (keys.has(s.key)) out.push(`duplicate key ${s.key}`);
    keys.add(s.key);
    if (!ctx.policyKeys.includes(s.method)) out.push(`${s.key}: unknown pricing method ${s.method}`);
  }
  for (const s of SERVICES) {
    for (const p of s.pages) if (!ctx.pageSlugs.includes(p)) out.push(`${s.key}: no public page ${p}`);
    for (const r of s.recurring) if (!recurringByKey(r)) out.push(`${s.key}: unknown recurring service ${r}`);
    if (!s.classes.length) out.push(`${s.key}: no classification`);
    if (!s.pathways.length) out.push(`${s.key}: no pathway`);
  }
  for (const r of RECURRING) {
    if (r.offering && !ctx.offeringSlugs.includes(r.offering)) out.push(`${r.key}: unknown managed offering ${r.offering}`);
    for (const f of r.from) if (!serviceByKey(f)) out.push(`${r.key}: unknown source service ${f}`);
    if (/unlimited/i.test(`${r.boundary} ${r.recurring}`)) out.push(`${r.key}: unlimited scope`);
  }
  for (const slug of ctx.pageSlugs) if (!servicesForPage(slug).length) out.push(`public page ${slug} has no register entry`);
  for (const o of ctx.offeringSlugs) if (!RECURRING.some((r) => r.offering === o)) out.push(`managed offering ${o} has no recurring entry`);
  return out;
}
