/**
 * Options for the project intake. Shared by the flow, the CTA, the Project
 * Architect and the API — so a choice means the same thing on the page, in
 * the hand-off and in the inquiry that lands in the inbox.
 */

import type { PillarId } from "./pillars";
import { sanitizeAiBlueprint, type AiBlueprint } from "../components/architect/blueprintModel";

export const needs = [
  { id: "website", label: "Website", pillar: "build" },
  { id: "brand", label: "Brand", pillar: "grow" },
  { id: "product", label: "Product", pillar: "build" },
  { id: "growth", label: "Growth", pillar: "grow" },
  { id: "seo", label: "SEO", pillar: "grow" },
  { id: "automation", label: "Automation", pillar: "automate" },
  { id: "ai", label: "AI", pillar: "automate" },
  { id: "unsure", label: "Multiple / Not sure", pillar: null },
] as const satisfies readonly { id: string; label: string; pillar: PillarId | null }[];

/** The need a pillar deep link (?pillar=build) pre-selects. */
export const PILLAR_NEED: Record<PillarId, NeedId> = {
  build: "product",
  automate: "automation",
  grow: "growth",
};

export const companySizes = [
  { id: "1-10", label: "1–10", hint: "Founding team" },
  { id: "11-50", label: "11–50", hint: "Early growth" },
  { id: "51-200", label: "51–200", hint: "Scaling" },
  { id: "201-1000", label: "201–1,000", hint: "Established" },
  { id: "1000+", label: "1,000+", hint: "Enterprise" },
] as const;

export const scopes = [
  { id: "10-25", label: "$10k – $25k", hint: "Focused engagement" },
  { id: "25-50", label: "$25k – $50k", hint: "Brand or platform build" },
  { id: "50-100", label: "$50k – $100k", hint: "Multi-discipline system" },
  { id: "100+", label: "$100k+", hint: "Transformation program" },
  { id: "retainer", label: "Ongoing retainer", hint: "Continuous growth partner" },
  { id: "unsure", label: "Not sure yet", hint: "Help me scope it" },
] as const;

export const timelines = [
  { id: "asap", label: "As soon as possible" },
  { id: "1-3", label: "In 1–3 months" },
  { id: "3-6", label: "In 3–6 months" },
  { id: "exploring", label: "Just exploring" },
] as const;

/**
 * Common systems, offered as chips in the intake ("what do you run today?")
 * and the Project Architect. Listing a system here says only that people use
 * it — not that we have a ready-made integration for it. `flowNames` ties a
 * chip to the system names used in the automation examples (flows.ts).
 */
export const stackOptions = [
  { id: "hubspot", label: "HubSpot", group: "crm", flowNames: ["HubSpot"] },
  { id: "salesforce", label: "Salesforce", group: "crm", flowNames: [] },
  { id: "pipedrive", label: "Pipedrive", group: "crm", flowNames: [] },
  { id: "shopify", label: "Shopify", group: "commerce", flowNames: ["Shopify"] },
  { id: "stripe", label: "Stripe", group: "billing", flowNames: ["Stripe"] },
  { id: "quickbooks", label: "QuickBooks", group: "billing", flowNames: ["QuickBooks"] },
  { id: "xero", label: "Xero", group: "billing", flowNames: [] },
  { id: "netsuite", label: "NetSuite", group: "billing", flowNames: [] },
  { id: "zendesk", label: "Zendesk", group: "support", flowNames: ["Zendesk"] },
  { id: "intercom", label: "Intercom", group: "support", flowNames: [] },
  { id: "google-workspace", label: "Google Workspace", group: "workspace", flowNames: ["Gmail", "Google Calendar", "Google Drive", "Google Sheets"] },
  { id: "microsoft-365", label: "Microsoft 365", group: "workspace", flowNames: [] },
  { id: "slack", label: "Slack", group: "chat", flowNames: ["Slack"] },
  { id: "teams", label: "Microsoft Teams", group: "chat", flowNames: [] },
  { id: "notion", label: "Notion", group: "docs", flowNames: ["Notion"] },
  { id: "airtable", label: "Airtable", group: "data", flowNames: ["Airtable"] },
  { id: "spreadsheets", label: "Spreadsheets", group: "data", flowNames: ["Google Sheets"] },
  { id: "asana", label: "Asana", group: "work", flowNames: ["Asana"] },
  { id: "jira", label: "Jira", group: "work", flowNames: [] },
  { id: "linear", label: "Linear", group: "work", flowNames: ["Linear"] },
  { id: "github", label: "GitHub", group: "engineering", flowNames: ["GitHub", "Sentry", "PagerDuty"] },
  { id: "postgres", label: "PostgreSQL", group: "warehouse", flowNames: ["PostgreSQL"] },
  { id: "snowflake", label: "Snowflake / warehouse", group: "warehouse", flowNames: ["Snowflake"] },
  { id: "typeform", label: "Typeform / forms", group: "forms", flowNames: ["Typeform"] },
  { id: "esign", label: "E-signature", group: "docs", flowNames: ["E-signature"] },
  { id: "cms", label: "WordPress / Webflow", group: "web", flowNames: [] },
  { id: "no-code", label: "Zapier / Make / n8n", group: "automation", flowNames: [] },
] as const;

export type NeedId = (typeof needs)[number]["id"];
export type StackId = (typeof stackOptions)[number]["id"];

const ids = <T extends readonly { id: string }[]>(list: T) => list.map((x) => x.id) as string[];
export const validIds = {
  needs: ids(needs),
  size: ids(companySizes),
  scope: ids(scopes),
  timeline: ids(timelines),
  stack: ids(stackOptions),
};

export const labelOf = (list: readonly { id: string; label: string }[], id: string) => list.find((x) => x.id === id)?.label ?? id;

/* ---------------------------------------------------------------------------
 * Carried-in context and the Project Architect hand-off.
 *
 * Both are read in the browser and sent with the inquiry, so the same
 * sanitizers run on the client (what we show) and on the server (what we
 * accept): types checked, strings trimmed and capped, lists allow-listed and
 * capped, unknown keys dropped.
 * ------------------------------------------------------------------------- */

/** sessionStorage key the Project Architect writes and the intake reads. */
export const BLUEPRINT_KEY = "ascndix:blueprint";

export const PILLAR_IDS = ["build", "automate", "grow"] as const satisfies readonly PillarId[];

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;
export type UtmKey = (typeof UTM_KEYS)[number];

/** Strip control characters, collapse whitespace, trim and cap. */
export const clean = (v: unknown, max: number): string =>
  typeof v === "string"
    ? v
        // eslint-disable-next-line no-control-regex
        .replace(/[\u0000-\u001f\u007f]+/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, max)
    : "";

/** Same, but keeps line breaks (for multi-line answers). */
export const cleanText = (v: unknown, max: number): string =>
  typeof v === "string"
    ? v
        // eslint-disable-next-line no-control-regex
        .replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, " ")
        .replace(/\n{3,}/g, "\n\n")
        .trim()
        .slice(0, max)
    : "";

const list = (v: unknown, maxItems: number, maxLen: number, allow?: readonly string[]): string[] => {
  if (!Array.isArray(v)) return [];
  const out: string[] = [];
  for (const item of v) {
    const s = clean(item, maxLen);
    if (!s || out.includes(s)) continue;
    if (allow && !allow.includes(s)) continue;
    out.push(s);
    if (out.length >= maxItems) break;
  }
  return out;
};

/** Where the visitor came from, as the intake sends it. */
export type Attribution = Partial<Record<UtmKey, string>> & {
  referrer?: string;
  landingPath?: string;
};

export function sanitizeAttribution(v: unknown): Attribution {
  if (!v || typeof v !== "object") return {};
  const o = v as Record<string, unknown>;
  const out: Attribution = {};
  for (const k of UTM_KEYS) {
    const s = clean(o[k], 120);
    if (s) out[k] = s;
  }
  const referrer = clean(o.referrer, 300);
  if (/^https?:\/\//i.test(referrer)) out.referrer = referrer;
  const landingPath = clean(o.landingPath, 300);
  if (landingPath.startsWith("/")) out.landingPath = landingPath;
  return out;
}

/** The page context the visitor arrived with (?need=…&flow=…). */
export type CarryIn = {
  need?: string;
  pillar?: PillarId;
  service?: string;
  flow?: string;
  from?: string;
};

export function sanitizeCarryIn(v: unknown, opts: { flows: readonly string[]; services?: readonly string[] }): CarryIn {
  if (!v || typeof v !== "object") return {};
  const o = v as Record<string, unknown>;
  const out: CarryIn = {};
  const need = clean(o.need, 40);
  if (validIds.needs.includes(need)) out.need = need;
  const pillar = clean(o.pillar, 20);
  if ((PILLAR_IDS as readonly string[]).includes(pillar)) out.pillar = pillar as PillarId;
  const service = clean(o.service, 80);
  if (/^[a-z0-9-]{2,80}$/.test(service) && (!opts.services || opts.services.includes(service))) out.service = service;
  const flow = clean(o.flow, 80);
  if (opts.flows.includes(flow)) out.flow = flow;
  const from = clean(o.from, 60).replace(/[<>]/g, "");
  if (from) out.from = from;
  return out;
}

/** The compact blueprint the Project Architect hands to the intake. */
export type BlueprintHandoff = {
  v: 1;
  objectives: string[];
  objectiveNote: string;
  teams: string[];
  systems: string[];
  constraints: string[];
  timing: string;
  pillars: PillarId[];
  components: string[];
  guardrails: string[];
  questions: string[];
  flows: string[];
  /** Project Architect 2.0: which planner produced it. Absent on older hand-offs (rules). */
  source?: "ai" | "rules";
  /** The ai_runs id of the AI generation (checked against the ledger by the CRM; never trusted alone). */
  runId?: string;
  /** The structured AI blueprint as the visitor last edited it. */
  detail?: AiBlueprint;
  /** Which tool produced the hand-off. Absent means the Project Architect. */
  origin?: "architect" | "consultant";
};

export function sanitizeBlueprint(v: unknown, opts: { flows: readonly string[] }): BlueprintHandoff | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  if (o.v !== 1) return null;
  const bp: BlueprintHandoff = {
    v: 1,
    objectives: list(o.objectives, 8, 80),
    objectiveNote: clean(o.objectiveNote, 300),
    teams: list(o.teams, 12, 40),
    systems: list(o.systems, 30, 40),
    constraints: list(o.constraints, 10, 80),
    timing: clean(o.timing, 40),
    pillars: list(o.pillars, 3, 20, PILLAR_IDS) as PillarId[],
    components: list(o.components, 10, 100),
    guardrails: list(o.guardrails, 12, 160),
    questions: list(o.questions, 8, 200),
    flows: list(o.flows, 4, 80, opts.flows),
  };
  if (o.source === "ai" || o.source === "rules") bp.source = o.source;
  if (o.origin === "consultant") bp.origin = "consultant";
  if (bp.source === "ai") {
    const run = clean(o.runId, 40);
    if (/^air_[A-Za-z0-9_-]{8,32}$/.test(run)) bp.runId = run;
    const detail = sanitizeAiBlueprint(o.detail);
    if (detail) bp.detail = detail;
    else bp.source = undefined;
  }
  // A hand-off with no recommendation in it isn't a blueprint.
  if (!bp.pillars.length && !bp.components.length) return null;
  return bp;
}

/** Plain-text rendering of a hand-off, for the inbox. */
export function blueprintLines(bp: BlueprintHandoff, pillarName: (id: PillarId) => string): string[] {
  const row = (k: string, v: string | string[]) => {
    const s = Array.isArray(v) ? v.join(", ") : v;
    return s ? [`${k}: ${s}`] : [];
  };
  return [
    ...row("Source", bp.origin === "consultant" ? "Solutions consultant (rules-based summary of the conversation)" : ""),
    ...row("Objectives", bp.objectives),
    ...row("In their words", bp.objectiveNote),
    ...row("Teams", bp.teams),
    ...row("Systems", bp.systems),
    ...row("Constraints", bp.constraints),
    ...row("How soon", bp.timing),
    ...row("Recommended pillars", bp.pillars.map(pillarName)),
    ...(bp.components.length ? ["Proposed components:", ...bp.components.map((c) => `  - ${c}`)] : []),
    ...(bp.guardrails.length ? ["Guardrails:", ...bp.guardrails.map((c) => `  - ${c}`)] : []),
    ...(bp.questions.length ? ["Open questions:", ...bp.questions.map((c) => `  - ${c}`)] : []),
    ...row("Related examples", bp.flows),
  ];
}

/** Optional depth the visitor can add ("Add detail"). */
export type Details = {
  stack: string[];
  stackOther: string;
  challenges: string;
  outcomes: string;
  notes: string;
};

export const DETAIL_LIMITS = { stackOther: 300, challenges: 2000, outcomes: 2000, notes: 4000 } as const;

export function sanitizeDetails(v: unknown): Details {
  const o = v && typeof v === "object" ? (v as Record<string, unknown>) : {};
  return {
    stack: list(o.stack, stackOptions.length, 40, validIds.stack),
    stackOther: clean(o.stackOther, DETAIL_LIMITS.stackOther),
    challenges: cleanText(o.challenges, DETAIL_LIMITS.challenges),
    outcomes: cleanText(o.outcomes, DETAIL_LIMITS.outcomes),
    notes: cleanText(o.notes, DETAIL_LIMITS.notes),
  };
}

/** Submissions faster than this are treated as automated. The intake never
    sends sooner (it waits out the remainder), so a person is never refused. */
export const MIN_SUBMIT_MS = 3000;
