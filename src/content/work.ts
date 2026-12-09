import type { PillarId } from "./pillars";

/**
 * Work.
 *
 * Every entry is exactly one kind, and the page says which:
 *
 *   product   software the studio builds and owns.
 *   internal  tools and systems built for the studio's own use.
 *   concept   an engagement model: the system we would build for a
 *             recurring type of company. No client is named and no result
 *             is claimed. `signals` lists what would be measured. (These
 *             were called "blueprints"; their URLs are unchanged.)
 *   client    published client work. Needs the client's name, results the
 *             client has verified and an approval record.
 *
 * `published: false` keeps an entry out of every list, route, sitemap and
 * search index: only `work` (published and complete) is exported for
 * rendering. `evidence` says what supports each claim an entry makes; an
 * entry that claims something has to say how a reader could check it.
 *
 * Never fabricate a client, a logo, a metric or a quote to fill a slot.
 * The layouts are designed to hold their shape without them.
 */
export type WorkVisual = "identity" | "growth" | "operations" | "product" | "codebase";

export type WorkKind = "product" | "internal" | "concept" | "client";

/** What supports a claim: e.g. a file in this repository, a signed approval. */
export type WorkEvidence = { claim: string; support: string; ref?: string };

/** A client-verified result. `source` names who verified it and where. */
export type WorkResult = { value: string; label: string; context?: string; source: string };

type WorkBase = {
  slug: string;
  published: boolean;
  title: string;
  archetype: string;
  engagement: string;
  disciplines: string[];
  duration: string;
  summary: string;
  challenge: string;
  approach: { step: string; detail: string }[];
  system: { name: string; detail: string }[];
  /** Concepts: what would be measured. Internal and products: what is checked. */
  signals: string[];
  evidence: WorkEvidence[];
  /** The pillars this entry demonstrates, for linking from /build, /automate, /grow. */
  pillars?: PillarId[];
  /** Detail-page meta description (110–165 characters); falls back to summary. */
  metaDescription?: string;
  visual: WorkVisual;
  accent: "brand" | "violet" | "cyan" | "gold";
};

export type ClientWork = WorkBase & {
  kind: "client";
  client: string;
  results: WorkResult[];
  approval: { approved: boolean; by: string; date: string };
  testimonial?: { quote: string; name: string; role: string };
};

export type WorkItem = (WorkBase & { kind: "product" | "internal" | "concept" }) | ClientWork;

/** How each kind is labelled wherever an entry appears. Honest first. */
export const WORK_KIND: Record<WorkKind, { label: string; tag: string; plural: string; note: string; measure: string }> = {
  product: {
    label: "Product",
    tag: "Product · built and owned by the studio",
    plural: "Products",
    note: "Software we build and own. Each claim names what supports it.",
    measure: "What we check",
  },
  internal: {
    label: "Internal build",
    tag: "Internal build · made for our own use",
    plural: "Internal builds",
    note: "Systems we built for ourselves. Every claim points to something in the source you can verify.",
    measure: "What is checked, and where",
  },
  concept: {
    label: "Concept",
    tag: "Concept · no client named",
    plural: "Concepts",
    note: "How we would build for a recurring type of company. No client is named and no result is claimed.",
    measure: "How it would be measured",
  },
  client: {
    label: "Client work",
    tag: "Client work · published with approval",
    plural: "Client work",
    note: "Published only with the client's approval and results they have verified.",
    measure: "Results",
  },
};

export const WORK_KIND_ORDER: WorkKind[] = ["client", "product", "internal", "concept"];

const CONCEPT_EVIDENCE: WorkEvidence = {
  claim: "The approach, the system and the measures on this page",
  support: "An engagement model written by the studio. It describes a plan, not delivered work: no client is named and no result is claimed.",
};

const TODO = "TODO — needs description and evidence from the owner";

/** A product named by the owner but not yet described. Never published until filled in. */
const draftProduct = (slug: string, title: string): WorkItem => ({
  slug,
  kind: "product",
  published: false,
  title,
  archetype: TODO,
  engagement: TODO,
  disciplines: [],
  duration: TODO,
  summary: TODO,
  challenge: TODO,
  approach: [],
  system: [],
  signals: [],
  evidence: [],
  visual: "product",
  accent: "brand",
});

/** Every entry, drafts included. Render from `work`, never from this. */
export const allWork: WorkItem[] = [
  {
    slug: "this-website",
    kind: "internal",
    published: true,
    title: "This website",
    archetype: "The studio's own marketing site, built and run in-house",
    engagement: "Next.js app · content registry · intake · CRM and proposals · client portal · project delivery",
    disciplines: ["Engineering", "SEO", "Automation", "Accessibility"],
    duration: "Ongoing · maintained in its own repository",
    summary:
      "The site you are reading, and the operating system behind it: a typed content registry that refuses to publish thin pages, an intake that saves every brief before notifying anyone, a CRM with provenance-labelled qualification, versioned proposals behind approval, and a tenant-isolated client portal for delivery.",
    metaDescription:
      "How this site and its operating system are built: Next.js 16, a content publish gate, a saved-first intake, CRM, versioned proposals and a tenant-isolated client portal.",
    challenge:
      "A studio that sells software, automation and growth work should be able to show its own. We wanted a site where the structure enforces the rules we write for clients: no thin pages, no unlabelled example data, no form that quietly loses a lead, and accessibility checked by tests rather than by eye. This page describes what is in the source, and every claim on it points to a file you could read. It makes no claim about traffic, rankings or revenue.",
    approach: [
      {
        step: "Model the content",
        detail:
          "Every search-facing page is typed data, not hand-written markup. One registry decides what is published and where it lives, and the routes, hubs, sitemap and tests all read from it, so a page is either fully live or not there at all.",
      },
      {
        step: "Gate what publishes",
        detail:
          "A quality gate runs over each page before it can render: a word minimum per page type, a meta title of at most 60 characters, a description between 110 and 165, at least three FAQs on commercial pages, and stricter rules for answers and research.",
      },
      {
        step: "Show the work, labelled",
        detail:
          "The automation theater replays example flows across recreated screens of third-party tools. Every value on screen is marked as an example, playback stops when it scrolls out of view, and with reduced motion each flow is shown complete and still.",
      },
      {
        step: "Fail honestly",
        detail:
          "The project intake validates each field, delivers to a webhook, an email provider or both, and tells the visitor to email directly when no delivery is configured or every delivery fails, instead of showing a success it didn't earn.",
      },
      {
        step: "Test it in a browser",
        detail:
          "Playwright suites load every sitemap route, run axe accessibility audits on the home page, interior routes and the portal, and enforce the content rules: no broken related links, no near-duplicate pages, no invented statistics.",
      },
    ],
    system: [
      {
        name: "Content registry",
        detail: "One typed list of every service, industry, comparison, guide and answer page, with related links resolved against what is actually live.",
      },
      {
        name: "Publish gate",
        detail: "Word minimums by page type, meta length limits, FAQ counts and methodology checks for research. A page that fails is not rendered, linked or listed.",
      },
      {
        name: "Automation theater",
        detail: "Example flows replayed step by step across recreated app screens, with the moments a model decides and a person approves shown in place.",
      },
      {
        name: "Project intake",
        detail: "A guided brief posted to an API route with server-side validation, a honeypot, webhook and email delivery, and distinct errors for misconfiguration and failed delivery.",
      },
      {
        name: "Commercial operating system",
        detail: "Companies, contacts and opportunities with stage entry checks, qualification that labels every fact provided, verified, inferred or unknown, a bounded public-website audit, and proposals that are versioned, approved under an authority policy and shared by expiring link.",
      },
      {
        name: "Client portal",
        detail: "Real client accounts see only their own company: onboarding, approvals, deliverables, files and messages, enforced on the server. A separate public demo runs on fixture data, is marked as demo data on every screen and is never indexed.",
      },
      {
        name: "Account security",
        detail: "Hashed sessions, scrypt passwords, single-use reset links, required two-step verification for privileged roles, and a fetcher for prospect websites that checks every address it connects to.",
      },
      {
        name: "Regression suite",
        detail: "Playwright end-to-end tests with axe audits, a reduced-motion check on the portal and a phone-width check for sideways overflow.",
      },
    ],
    signals: [
      "Every authored page clears the publish gate",
      "Every related link resolves to a live page",
      "No two pages are near-duplicates",
      "No serious or critical axe violations",
      "Every sitemap route renders without errors",
      "Portal screens are marked as demo data and not indexed",
      "One client can never read another client's records",
      "Test records never count toward revenue or reports",
    ],
    evidence: [
      { claim: "Built on Next.js 16 with the App Router", support: "Source in this repository", ref: "package.json · src/app" },
      { claim: "A typed registry decides what is published", support: "Source in this repository", ref: "src/seo/registry.ts" },
      { claim: "A quality gate with word, meta and FAQ checks", support: "Source in this repository", ref: "src/seo/quality.ts" },
      { claim: "Example flows replayed across recreated app screens", support: "Source in this repository", ref: "src/components/flows · src/content/flows.ts" },
      { claim: "Intake delivery by webhook or email, with honest failure states", support: "Source in this repository", ref: "src/app/api/inquiry/route.ts" },
      { claim: "A client portal on fixture data, marked as demo and not indexed", support: "Source in this repository", ref: "src/app/portal · src/components/portal · src/portal/source" },
      { claim: "Commercial lifecycle: CRM, qualification, audit, proposals, agreements, onboarding", support: "Source and domain tests in this repository", ref: "src/server · tests/domain/lifecycle.cjs" },
      { claim: "Tenant isolation, MFA, recovery and SSRF protection", support: "Test suites in this repository", ref: "e2e/security.spec.ts · tests/domain/account-security.cjs · tests/domain/ssrf.cjs" },
      { claim: "Accessibility audits with axe and end-to-end tests with Playwright", support: "Test suites in this repository", ref: "e2e/site.spec.ts · e2e/seo.spec.ts · e2e/portal.spec.ts" },
    ],
    pillars: ["build", "automate", "grow"],
    visual: "codebase",
    accent: "brand",
  },
  {
    slug: "the-relaunch",
    kind: "concept",
    published: true,
    title: "The Relaunch",
    archetype: "Venture-backed B2B software, post-Series A",
    engagement: "Brand + Web system",
    disciplines: ["Brand", "Web", "Content", "Conversion"],
    duration: "10–14 weeks",
    summary:
      "For companies whose product has outgrown its brand. We rebuild positioning, identity and the marketing site as one system — so the story sales tells is the story the market sees.",
    challenge:
      "The product has matured faster than the brand. The website explains features instead of value, every page is a one-off, and the sales deck carries the narrative the site should.",
    approach: [
      { step: "Diagnose", detail: "Customer interviews, win/loss analysis and a competitive narrative audit." },
      { step: "Architect", detail: "Positioning, messaging hierarchy and a sitemap organised around buyer intent." },
      { step: "Design", detail: "Identity system and a modular page library built for the CMS." },
      { step: "Build", detail: "Headless site with performance budgets, analytics and experimentation baked in." },
    ],
    system: [
      { name: "Positioning architecture", detail: "Category, value and proof — one source for every team." },
      { name: "Identity system", detail: "Type, colour, motion and layout principles, codified as tokens." },
      { name: "Design system in code", detail: "The same components power the site, decks and product marketing." },
      { name: "Conversion paths", detail: "Intent-specific journeys for each buyer profile." },
    ],
    signals: ["Demo request rate", "Pipeline sourced by web", "Non-brand organic traffic", "Time to publish a page"],
    metaDescription:
      "A concept for B2B software whose product has outgrown its brand: positioning, identity and the marketing site rebuilt as one system. No client named.",
    evidence: [CONCEPT_EVIDENCE],
    visual: "identity",
    accent: "brand",
  },
  {
    slug: "the-growth-engine",
    kind: "concept",
    published: true,
    title: "The Growth Engine",
    archetype: "Subscription or DTC business scaling paid spend",
    engagement: "Acquisition + Conversion + Analytics",
    disciplines: ["Growth", "Performance", "Conversion", "Analytics"],
    duration: "Ongoing · quarterly programs",
    summary:
      "For companies spending more to grow less. We rebuild measurement first, then connect acquisition, landing experience and lifecycle into one system that learns every week.",
    challenge:
      "Acquisition costs are rising, attribution disagrees with itself, and landing pages are rebuilt for every campaign. Each channel is optimised in isolation, so the whole underperforms.",
    approach: [
      { step: "Diagnose", detail: "Tracking audit, cohort economics and a channel-by-channel contribution model." },
      { step: "Architect", detail: "Measurement plan, server-side tracking and a unified attribution view." },
      { step: "Design", detail: "Modular landing system and offer architecture per audience and intent." },
      { step: "Optimize", detail: "A weekly experimentation cadence across creative, page and lifecycle." },
    ],
    system: [
      { name: "Measurement layer", detail: "Server-side events, clean conversion signals and one source of truth." },
      { name: "Landing system", detail: "A component library for launching tested pages in hours, not weeks." },
      { name: "Experiment engine", detail: "Hypothesis backlog, prioritisation and a shared results library." },
      { name: "Lifecycle flows", detail: "Onboarding, activation and win-back sequences tied to behaviour." },
    ],
    signals: ["Blended CAC", "Conversion rate by entry path", "Payback period", "Experiment velocity"],
    metaDescription:
      "A concept for subscription and DTC businesses: measurement rebuilt first, then acquisition, landing pages and lifecycle joined into one system. No client named.",
    evidence: [CONCEPT_EVIDENCE],
    visual: "growth",
    accent: "cyan",
  },
  {
    slug: "the-operating-layer",
    kind: "concept",
    published: true,
    title: "The Operating Layer",
    archetype: "Services firm or marketplace running on manual operations",
    engagement: "Automation + AI + Intelligence",
    disciplines: ["Automation", "AI", "Analytics", "Intelligence"],
    duration: "3–10 week sprints",
    summary:
      "For companies whose growth is capped by manual work. We design the workflows, AI systems and dashboards that let the same team handle multiples of the volume.",
    challenge:
      "Leads are routed by hand, reporting is assembled in spreadsheets on Friday, and institutional knowledge lives in a few inboxes. The team is busy — and the bottleneck.",
    approach: [
      { step: "Diagnose", detail: "Process mapping, time studies and a ranked automation opportunity map." },
      { step: "Architect", detail: "System design with human checkpoints, fallbacks and audit trails." },
      { step: "Build", detail: "Workflows, integrations and AI components shipped in weekly increments." },
      { step: "Scale", detail: "Monitoring, evaluation and a roadmap for the next layer of automation." },
    ],
    system: [
      { name: "Intake & routing", detail: "Enrichment, scoring and routing to the right owner in seconds." },
      { name: "Qualification agent", detail: "AI-assisted triage with confidence thresholds and human review." },
      { name: "Internal copilot", detail: "Answers grounded in company knowledge, with sources." },
      { name: "Live operations view", detail: "Pipeline, capacity and throughput in one dashboard." },
    ],
    signals: ["Speed to lead", "Hours returned per week", "Qualification accuracy", "Forecast confidence"],
    evidence: [CONCEPT_EVIDENCE],
    visual: "operations",
    accent: "violet",
  },
  {
    slug: "the-product-surface",
    kind: "concept",
    published: true,
    title: "The Product Surface",
    archetype: "B2B platform with complex workflows",
    engagement: "Product + Design system",
    disciplines: ["Product", "Brand", "Web"],
    duration: "12–20 weeks",
    summary:
      "For software that has grown feature by feature. We re-architect the experience, build the design system and ship the front-end — so the product feels as considered as the company behind it.",
    challenge:
      "Years of shipping have left inconsistent patterns, slow onboarding and a design debt that makes every release harder. Customers value the product but struggle to use it.",
    approach: [
      { step: "Diagnose", detail: "Usability research, behavioural analytics and a pattern inventory." },
      { step: "Architect", detail: "Information architecture and the core flows that define value." },
      { step: "Design", detail: "A token-based design system and high-fidelity key journeys." },
      { step: "Build", detail: "Production components delivered alongside your engineering team." },
    ],
    system: [
      { name: "Experience architecture", detail: "Navigation and flows organised around jobs, not features." },
      { name: "Design system", detail: "Tokens, components and documentation shared by design and code." },
      { name: "Onboarding", detail: "Guided first-run experience built around the first moment of value." },
      { name: "Component library", detail: "Accessible, tested front-end primitives ready for production." },
    ],
    signals: ["Activation rate", "Time to first value", "Support tickets per account", "Design-to-dev cycle time"],
    metaDescription:
      "A concept for B2B platforms grown feature by feature: experience architecture, a design system and production front-end work. No client is named.",
    evidence: [CONCEPT_EVIDENCE],
    visual: "product",
    accent: "gold",
  },

  {
    // Drafted from a review of the AGNTEI repository (kindleops/agntau, 2026-12-09).
    // Unpublished: needs the owner's approval of every sentence and approved,
    // sanitized screenshots. The product's own readiness ledger says it is not
    // production-ready, so nothing here may describe it as a shipped product.
    slug: "agntei",
    kind: "product",
    published: false,
    title: "AGNTEI",
    archetype: "A local-first command center for AI coding agents",
    engagement: "Desktop app · local server · orchestration engine · web UI",
    disciplines: ["Engineering", "AI agents", "Product design"],
    duration: "In development",
    summary:
      "A desktop command center that plans work as missions and tasks, runs AI coding agents in isolated git worktrees against local repositories, and puts every diff, approval and deliverable in front of a person before it lands.",
    challenge:
      "Coding agents are capable but hard to supervise: they work in the same checkout, leave little audit trail and make it easy to merge work nobody reviewed. AGNTEI treats agents as a workforce with roles and teams, gives each task its own worktree, and keeps a person in the approval path.",
    approach: [
      { step: "Isolate every task", detail: "Each task runs in its own git worktree, so parallel agents never share a checkout and a rejected attempt leaves no trace on the main branch." },
      { step: "Plan before running", detail: "Objectives and missions are planned into tasks that a person approves before any agent starts." },
      { step: "Review as the default", detail: "Diffs, approvals, change requests and retries are first-class actions; deliverables carry an integrity header." },
      { step: "Stay local", detail: "State lives in a local SQLite database; the server only answers on the machine it runs on." },
    ],
    system: [
      { name: "Engine", detail: "Mission, task and routine orchestration with approvals and an event log, persisted in SQLite with versioned migrations." },
      { name: "Local server", detail: "An HTTP API bound to localhost with a per-launch token and origin and host checks." },
      { name: "Desktop and web UI", detail: "An Electron desktop app and web interface for missions, workforce, diffs and deliverables." },
      { name: "Workforce model", detail: "Agents organised into roles and teams, assigned to projects." },
    ],
    signals: ["Every agent task runs in an isolated worktree", "No change lands without an approval", "Deliverables are integrity-checked"],
    evidence: [{ claim: "Architecture, isolation model and local-only API", support: "Source in the AGNTEI repository (private)", ref: "apps/server/src/server.ts · packages/engine" }],
    pillars: ["build", "automate"],
    visual: "product",
    accent: "violet",
  },
  draftProduct("leadcommand", "LeadCommand"),
  draftProduct("signpro", "SignPro"),
  draftProduct("reivesti", "Reivesti"),
];

/** Published and complete: the only entries any page, route or index may show. */
export function isPublishable(w: WorkItem): boolean {
  if (!w.published) return false;
  if (!w.evidence.length) return false;
  if (w.kind === "client") return !!w.client && w.results.length > 0 && w.results.every((r) => !!r.source) && w.approval.approved;
  return true;
}

export const work: WorkItem[] = allWork.filter(isPublishable);
/** Entries held back, for owners to finish. Never rendered. */
export const draftWork: WorkItem[] = allWork.filter((w) => !isPublishable(w));

export const featuredWork = work.slice(0, 3);
export const getWork = (slug: string) => work.find((w) => w.slug === slug);
export const workOfKind = (kind: WorkKind) => work.filter((w) => w.kind === kind);
/** Published entries per kind, in display order, empty kinds omitted. */
export const workCounts = () => WORK_KIND_ORDER.map((kind) => ({ kind, count: workOfKind(kind).length })).filter((k) => k.count > 0);
/** The name a published entry is shown under: the client's, or its title. */
export const workName = (w: WorkItem) => (w.kind === "client" ? w.client : w.title);
