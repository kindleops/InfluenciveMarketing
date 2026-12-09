/**
 * Project Architect 2.0 — the structured preliminary blueprint.
 *
 * Shared by the browser (render, edit, hand-off) and the server (prompt
 * schema, validation, CRM). Pure module: no Node or React imports.
 *
 * Every statement carries a label saying where it comes from:
 *   provided        the visitor said it
 *   verified        checked by the studio against a source (never produced
 *                   by the public planner — nothing has been checked yet)
 *   assumption      inferred from what was provided; needs confirming
 *   recommendation  what the studio's approach would suggest
 *   unknown         nobody knows yet; becomes a discovery question
 *
 * No prices, dates or commitments; integrations are always "unverified".
 */
import { PILLARS, type PillarId } from "../../content/pillars";
import { S, validate, type Schema } from "../../server/ai/schema";

export const LABELS = ["provided", "verified", "assumption", "recommendation", "unknown"] as const;
export type ItemLabel = (typeof LABELS)[number];
export const LABEL_TEXT: Record<ItemLabel, string> = {
  provided: "Provided",
  verified: "Verified",
  assumption: "Assumption",
  recommendation: "Recommendation",
  unknown: "Unknown",
};

export const NODE_KINDS = ["system", "agent", "workflow", "datastore", "human", "interface", "integration"] as const;
export type NodeKind = (typeof NODE_KINDS)[number];
export const NODE_KIND_TEXT: Record<NodeKind, string> = {
  system: "System",
  agent: "Agent",
  workflow: "Workflow",
  datastore: "Data store",
  human: "Human operator",
  interface: "Interface",
  integration: "Integration",
};

/** The capability catalog the site describes (pillar service pages). */
export const CAPABILITIES = PILLARS.flatMap((p) => p.services.map((s) => ({ href: s.href, label: s.label, pillar: p.id as PillarId })));
export const CAPABILITY_HREFS = CAPABILITIES.map((c) => c.href);
export const capabilityLabel = (href: string) => CAPABILITIES.find((c) => c.href === href)?.label ?? href;

export type Item = { text: string; label: ItemLabel };
export type BlueprintNode = { id: string; name: string; kind: NodeKind; purpose: string; label: ItemLabel };
export type BlueprintEdge = { from: string; to: string; label: string };
export type AiBlueprint = {
  title: string;
  summary: string;
  businessObjective: Item;
  currentChallenges: Item[];
  knownRequirements: Item[];
  missingInformation: Item[];
  recommendedCapabilities: { service: string; reason: string; label: ItemLabel }[];
  components: BlueprintNode[];
  connections: BlueprintEdge[];
  integrations: { name: string; purpose: string; status: "unverified"; label: ItemLabel }[];
  workflow: { step: string; actor: string; approval: boolean; label: ItemLabel }[];
  dataRequirements: Item[];
  security: Item[];
  approvalBoundaries: Item[];
  phases: { name: string; focus: string; label: ItemLabel }[];
  dependencies: Item[];
  complexity: { level: "contained" | "moderate" | "complex" | "unclear"; reasoning: string; label: ItemLabel };
  discoveryQuestions: string[];
};

const label = S.oneOf(LABELS, "Where this statement comes from. Use verified never: nothing has been checked yet.");
const item = (max = 300) => S.obj({ text: S.str(max), label });

export const AI_BLUEPRINT_SCHEMA: Schema = S.obj({
  title: S.str(120, "A short name for the initiative, in plain words."),
  summary: S.str(700, "Two or three sentences: what the business wants and the shape of a system that could get there."),
  businessObjective: item(400),
  currentChallenges: S.arr(item(), 8),
  knownRequirements: S.arr(item(), 10),
  missingInformation: S.arr(item(), 10),
  recommendedCapabilities: S.arr(S.obj({ service: S.oneOf(CAPABILITY_HREFS, "One of the studio's listed capabilities."), reason: S.str(300), label }), 6),
  components: S.arr(
    S.obj({
      id: S.str(40, "Short slug, unique within the blueprint, e.g. intake-agent."),
      name: S.str(80),
      kind: S.oneOf(NODE_KINDS),
      purpose: S.str(240),
      label,
    }),
    14,
    "Systems, agents, workflows, data stores, interfaces and the human operators who approve or own work.",
  ),
  connections: S.arr(S.obj({ from: S.str(40, "A component id."), to: S.str(40, "A component id."), label: S.str(60) }), 24),
  integrations: S.arr(S.obj({ name: S.str(80), purpose: S.str(200), status: S.oneOf(["unverified"]), label }), 10),
  workflow: S.arr(S.obj({ step: S.str(200), actor: S.str(80), approval: S.bool("True when a person must approve before this step acts."), label }), 12),
  dataRequirements: S.arr(item(), 8),
  security: S.arr(item(), 8),
  approvalBoundaries: S.arr(item(), 8),
  phases: S.arr(S.obj({ name: S.str(60), focus: S.str(240), label }), 6),
  dependencies: S.arr(item(), 8),
  complexity: S.obj({ level: S.oneOf(["contained", "moderate", "complex", "unclear"]), reasoning: S.str(400), label }),
  discoveryQuestions: S.arr(S.str(220), 10),
});

/** Validate a blueprint coming back from the browser (edited) or the model. */
export function sanitizeAiBlueprint(v: unknown): AiBlueprint | null {
  const r = validate<AiBlueprint>(AI_BLUEPRINT_SCHEMA, v);
  if (!r.ok) return null;
  return tidyGraph(r.value).blueprint;
}

/** Drop edges to unknown nodes and duplicate node ids. Returns notes about what changed. */
export function tidyGraph(bp: AiBlueprint): { blueprint: AiBlueprint; notes: string[] } {
  const notes: string[] = [];
  const seen = new Set<string>();
  const components = bp.components
    .map((c) => ({ ...c, id: c.id.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "") || "node" }))
    .filter((c) => {
      if (seen.has(c.id)) {
        notes.push(`Dropped duplicate component id "${c.id}".`);
        return false;
      }
      seen.add(c.id);
      return true;
    });
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");
  const connections = bp.connections
    .map((e) => ({ ...e, from: norm(e.from), to: norm(e.to) }))
    .filter((e) => {
      const ok = seen.has(e.from) && seen.has(e.to) && e.from !== e.to;
      if (!ok) notes.push(`Dropped a connection to an unknown component (${e.from} → ${e.to}).`);
      return ok;
    });
  return { blueprint: { ...bp, components, connections }, notes };
}

/** The compact hand-off fields (BlueprintHandoff) derived from an AI blueprint. */
export function handoffFields(bp: AiBlueprint) {
  const pillars = [...new Set(bp.recommendedCapabilities.map((c) => CAPABILITIES.find((x) => x.href === c.service)?.pillar).filter((p): p is PillarId => Boolean(p)))];
  return {
    objectives: [bp.businessObjective.text.slice(0, 80)],
    objectiveNote: bp.summary.slice(0, 300),
    pillars,
    components: bp.components.filter((c) => c.kind !== "human").map((c) => c.name).slice(0, 10),
    guardrails: [...bp.approvalBoundaries, ...bp.security].map((x) => x.text.slice(0, 160)).slice(0, 12),
    questions: bp.discoveryQuestions.map((q) => q.slice(0, 200)).slice(0, 8),
    systems: bp.integrations.map((i) => i.name.slice(0, 40)).slice(0, 30),
  };
}

export type ArchitectAvailability = { available: boolean; mode: "ai" | "test" | "none"; reason: string };
