import type { PillarId } from "./pillars";
import { internalWork, productWork } from "./work/products";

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
 *   showcase  an engineering showcase: a system built to prove a capability,
 *             not offered as a product.
 *   client    published client work. Needs the client's name, results the
 *             client has verified and an approval record.
 *
 * Products, internal builds and showcases also carry a lifecycle `stage`.
 * "Deployed" is only allowed with evidence that can be checked (a `ref`).
 * Anything proprietary (`proprietary: true`) needs a `release` approval
 * before it can be published, and every screenshot must be from a run on
 * synthetic data with its redaction reviewed — never a capture of real
 * customer, financial or personal data. Related `services` link the work
 * to the service pages it demonstrates; no entry implies that another
 * company commissioned it.
 *
 * `published: false` keeps an entry out of every list, route, sitemap and
 * search index: only `work` (published and complete) is exported for
 * rendering. `HELD_WORK` (below) does the same for an approved entry the
 * founder has paused, without touching its content, so releasing it again
 * is a one-line change. `evidence` says what supports each claim an entry makes; an
 * entry that claims something has to say how a reader could check it.
 *
 * Never fabricate a client, a logo, a metric or a quote to fill a slot.
 * The layouts are designed to hold their shape without them.
 */
export type WorkVisual = "identity" | "growth" | "operations" | "product" | "codebase";

export type WorkKind = "product" | "internal" | "showcase" | "concept" | "client";

/** Lifecycle, stated only as far as it can be shown. */
export type WorkStage = "prototype" | "in_development" | "internal_use" | "deployed";

export const WORK_STAGE: Record<WorkStage, string> = {
  prototype: "Prototype",
  in_development: "In development",
  internal_use: "In internal use",
  deployed: "Deployed",
};

/** A screenshot of the real software, run locally on synthetic data. */
export type WorkShot = {
  src: string;
  alt: string;
  caption: string;
  /** Always true: captured from a run on synthetic data, never real records. */
  synthetic: true;
  /** Who checked the image for names, keys, addresses and figures, and when. */
  redactionReviewed: { by: string; date: string } | null;
  /** Desktop captures are 1600×1000, phone captures 1170×1992 (both WebP). */
  form?: "desktop" | "mobile";
  /** A smaller rendition of the same capture for inline display. */
  srcSm?: string;
  /** What was covered on this capture before publication, if anything. */
  redacted?: string;
  /** When this capture leads a gallery: the band of it to show, as its top and
   *  bottom rows out of 1000. Enlarged, it always shows whole. */
  band?: [top: number, bottom: number];
};

/** A capability verified from the source or a local run. Never from a plan. */
export type WorkCapability = {
  name: string;
  detail: string;
  /** How it was verified, e.g. "Run locally on synthetic data" or "Read in the source". */
  basis: string;
};

/** A drawn architecture: a flow, stacked layers and the rules around them. */
export type WorkArchitecture = {
  title: string;
  /** A left-to-right sequence, e.g. an agreement's lifecycle. */
  flow?: string[];
  flowNote?: string;
  /** Top to bottom: what talks to what. */
  layers: { name: string; items: string[] }[];
  /** Guards, principles or rules that hold across the layers. */
  rules?: { title: string; items: string[] };
  /** Counted facts from the source. */
  facts?: string[];
};

/** Status, stated as far as it was checked, and the publication notes. */
export type WorkStatus = {
  line: string;
  notVerified: string[];
  /** Where the captures come from. */
  disclosure: string;
  /** What was covered or left out before publication, without repeating it. */
  redactions?: string[];
};

/** An individual showcase treatment. Every `shot` names a file in `shots`. */
export type WorkShowcase =
  | {
      type: "lifecycle";
      title: string;
      intro: string;
      steps: { station: string; title: string; caption: string; shot: string; mobile?: string }[];
    }
  | {
      type: "chapters";
      title: string;
      intro: string;
      chapters: { title: string; caption: string; shot: string; mobile?: string }[];
    }
  | {
      type: "reel";
      title: string;
      intro: string;
      reel: { label: string; title: string; caption: string; shot: string; mobile: string }[];
      duetTitle: string;
      duet: { side: "member" | "staff"; title: string; caption: string; shot: string }[];
    };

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
  /** Where it stands in time (products and internal builds). Concepts carry none: no timeline is promised. */
  duration?: string;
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
  /** Products, internal builds and showcases: where it stands. */
  stage?: WorkStage;
  /** Service slugs this work demonstrates (links both ways). */
  services?: string[];
  shots?: WorkShot[];
  /** Showcase body: verified capabilities. Their presence switches the case file to the showcase layout. */
  capabilities?: WorkCapability[];
  architecture?: WorkArchitecture;
  status?: WorkStatus;
  showcase?: WorkShowcase;
  /** Overrides the stage label where it needs a qualifier, e.g. "Deployed · per repository evidence". */
  stageLabel?: string;
  /** Proprietary systems: true until the founder approves public release. */
  proprietary?: boolean;
  release?: { approved: boolean; by: string; date: string };
};

export type ClientWork = WorkBase & {
  kind: "client";
  client: string;
  results: WorkResult[];
  approval: { approved: boolean; by: string; date: string };
  testimonial?: { quote: string; name: string; role: string };
};

export type WorkItem = (WorkBase & { kind: "product" | "internal" | "showcase" | "concept" }) | ClientWork;

/** How each kind is labeled wherever an entry appears. Honest first. */
export const WORK_KIND: Record<WorkKind, { label: string; tag: string; plural: string; note: string; measure: string }> = {
  product: {
    label: "Own product",
    tag: "Own product · built and owned by us",
    plural: "Own products",
    note: "Software we build and own for ourselves. No one commissioned it. Each claim says how it was checked.",
    measure: "What we check",
  },
  internal: {
    label: "Internal build",
    tag: "Internal build · made for our own use",
    plural: "Internal builds",
    note: "Systems we built for ourselves. Each claim says how it was checked; where the source is public, you can check it too.",
    measure: "What is checked, and where",
  },
  showcase: {
    label: "Engineering showcase",
    tag: "Engineering showcase · built to prove a capability",
    plural: "Engineering showcases",
    note: "Systems built to show how we engineer, not sold as products. Each claim names what supports it.",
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
    note: "Published only with the client’s approval and results they have verified.",
    measure: "Results",
  },
};

export const WORK_KIND_ORDER: WorkKind[] = ["client", "product", "internal", "showcase", "concept"];

const CONCEPT_EVIDENCE: WorkEvidence = {
  claim: "The approach, the system and the measures on this page",
  support: "An engagement model written by the studio. It describes a plan, not delivered work: no client is named and no result is claimed.",
};

const TODO = "TODO: needs description and evidence from the owner";

/** A product named by the owner but not yet described. Never published until filled in. */
const draftProduct = (slug: string, title: string, kind: "product" | "internal" | "showcase" = "product", services: string[] = []): WorkItem => ({
  slug,
  kind,
  published: false,
  proprietary: true,
  services,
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
    archetype: "The studio’s own marketing site, built and run in-house",
    engagement: "Next.js app · content registry · intake · CRM and proposals · client portal · project delivery",
    disciplines: ["Engineering", "SEO", "Automation", "Accessibility"],
    duration: "Ongoing · maintained in its own repository",
    summary:
      "The site you are reading, and the operating system behind it: a typed content registry that refuses to publish thin pages, an intake that saves every brief before notifying anyone, a CRM with provenance-labeled qualification, versioned proposals behind approval, and a tenant-isolated client portal for delivery.",
    metaDescription:
      "How this site and its operating system are built: Next.js 16, a content publish gate, a saved-first intake, CRM, versioned proposals and a tenant-isolated client portal.",
    challenge:
      "A studio that sells software, automation and growth work should be able to show its own. We wanted a site where the structure enforces the rules we would set for a client: no thin pages, no unlabeled example data, no form that quietly loses a lead, and accessibility checked by tests rather than by eye. This page describes what is in the source, and every claim on it points to a file you could read. It makes no claim about traffic, rankings or revenue.",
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
        step: "Show the work, labeled",
        detail:
          "The automation theater replays example flows across recreated screens of third-party tools. Every value on screen is marked as an example, playback stops when it scrolls out of view, and with reduced motion each flow is shown complete and still.",
      },
      {
        step: "Fail honestly",
        detail:
          "The project intake validates each field, delivers to a webhook, an email provider or both, and tells the visitor to email directly when no delivery is configured or every delivery fails, instead of showing a success it didn’t earn.",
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
        detail: "Each account sees only its own company: onboarding, approvals, deliverables, files and messages, enforced on the server. A separate public demo runs on fixture data, is marked as demo data on every screen and is never indexed.",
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
      "One client can never read another client’s records",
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
    summary:
      "For companies whose product has outgrown its brand. We rebuild positioning, identity and the marketing site as one system, so the story sales tells is the story the market sees.",
    challenge:
      "The product has matured faster than the brand. The website explains features instead of value, every page is a one-off, and the sales deck carries the narrative the site should.",
    approach: [
      { step: "Diagnose", detail: "Customer interviews, win/loss analysis and a competitive narrative audit." },
      { step: "Architect", detail: "Positioning, messaging hierarchy and a sitemap organized around buyer intent." },
      { step: "Design", detail: "Identity system and a modular page library built for the CMS." },
      { step: "Build", detail: "Headless site with performance budgets, analytics and experimentation baked in." },
    ],
    system: [
      { name: "Positioning architecture", detail: "Category, value and proof in one source for every team." },
      { name: "Identity system", detail: "Type, color, motion and layout principles, codified as tokens." },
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
    summary:
      "For companies spending more to grow less. We rebuild measurement first, then connect acquisition, landing experience and lifecycle into one system that keeps learning.",
    challenge:
      "Acquisition costs are rising, attribution disagrees with itself, and landing pages are rebuilt for every campaign. Each channel is optimized in isolation, so the whole underperforms.",
    approach: [
      { step: "Diagnose", detail: "Tracking audit, cohort economics and a channel-by-channel contribution model." },
      { step: "Architect", detail: "Measurement plan, server-side tracking and a unified attribution view." },
      { step: "Design", detail: "Modular landing system and offer architecture per audience and intent." },
      { step: "Optimize", detail: "A steady run of experiments across creative, page and lifecycle." },
    ],
    system: [
      { name: "Measurement layer", detail: "Server-side events, clean conversion signals and one source of truth." },
      { name: "Landing system", detail: "A component library for launching tested pages quickly." },
      { name: "Experiment engine", detail: "Hypothesis backlog, prioritization and a shared results library." },
      { name: "Lifecycle flows", detail: "Onboarding, activation and win-back sequences tied to behavior." },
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
    summary:
      "For companies whose growth is capped by manual work. We design the workflows, AI systems and dashboards that take the routine steps off the team.",
    challenge:
      "Leads are routed by hand, reporting is assembled in spreadsheets on Friday, and institutional knowledge lives in a few inboxes. The team is busy, and it is also the bottleneck.",
    approach: [
      { step: "Diagnose", detail: "Process mapping, time studies and a ranked automation opportunity map." },
      { step: "Architect", detail: "System design with human checkpoints, fallbacks and audit trails." },
      { step: "Build", detail: "Workflows, integrations and AI components shipped in small, tested increments." },
      { step: "Scale", detail: "Monitoring, evaluation and a roadmap for the next layer of automation." },
    ],
    system: [
      { name: "Intake & routing", detail: "Enrichment, scoring and routing to the right owner as each request arrives." },
      { name: "Qualification agent", detail: "AI-assisted triage with confidence thresholds and human review." },
      { name: "Internal copilot", detail: "Answers grounded in company knowledge, with sources." },
      { name: "Live operations view", detail: "Pipeline, capacity and throughput in one dashboard." },
    ],
    signals: ["Speed to lead", "Hours returned to the team", "Qualification accuracy", "Forecast confidence"],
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
    summary:
      "For software that has grown feature by feature. We re-architect the experience, build the design system and ship the front end, so the product feels as considered as the company behind it.",
    challenge:
      "Years of shipping have left inconsistent patterns, slow onboarding and a design debt that makes every release harder. Customers value the product but struggle to use it.",
    approach: [
      { step: "Diagnose", detail: "Usability research, behavioral analytics and a pattern inventory." },
      { step: "Architect", detail: "Information architecture and the core flows that define value." },
      { step: "Design", detail: "A token-based design system and high-fidelity key journeys." },
      { step: "Build", detail: "Production components delivered alongside your engineering team." },
    ],
    system: [
      { name: "Experience architecture", detail: "Navigation and flows organized around jobs, not features." },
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

  // Own products and internal systems, approved for publication by the
  // founder on 2026-12-12. Wording and captures live in ./work/products.ts.
  ...productWork,
  ...internalWork,

  // Held back: excluded by the founder. Never rendered, routed or indexed.
  draftProduct("trading-infrastructure", "AI trading infrastructure", "showcase"),
];

/**
 * Held: approved entries paused by the founder, slug → reason. A held entry
 * behaves exactly like a draft: no route (404), no /work listing, sitemap,
 * search index, llms.txt, JSON-LD, "next case" link or consultant reference,
 * because every one of those reads `work` below. Its content stays in
 * ./work/products.ts and its captures are kept out of `public/` until
 * release (see docs/phase-x/PORTFOLIO.md, "Held entries").
 *
 * To release one: copy its captures back to `public/work/<slug>/` and delete
 * its line here.
 */
export const HELD_WORK: Readonly<Record<string, string>> = {
  // Founder direction: hold sensitive portfolio publication until the related security incidents are resolved.
  "prominent-cash-offer": "security review",
  leadcommand: "security review",
  "data-infrastructure": "security review",
};

/** Why an entry is held, or undefined when it is not. */
export const heldReason = (slug: string): string | undefined => (Object.hasOwn(HELD_WORK, slug) ? HELD_WORK[slug] : undefined);

/** Published and complete: the only entries any page, route or index may show. */
export function isPublishable(w: WorkItem): boolean {
  if (!w.published) return false;
  if (heldReason(w.slug)) return false;
  if (!w.evidence.length) return false;
  if (w.kind === "client") return !!w.client && w.results.length > 0 && w.results.every((r) => !!r.source) && w.approval.approved;
  // Proprietary work waits for the founder's release approval.
  if (w.proprietary && !w.release?.approved) return false;
  // "Deployed" must be checkable.
  if (w.stage === "deployed" && !w.evidence.some((e) => !!e.ref)) return false;
  // Every screenshot must have had its redaction reviewed.
  if (w.shots?.some((x) => !x.synthetic || !x.redactionReviewed)) return false;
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
/** Published work that demonstrates a service. */
export const workForService = (slug: string) => work.filter((w) => w.services?.includes(slug));
