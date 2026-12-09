import type { PromptDef } from "../types";
import { S, type Schema } from "../schema";
import { dataBlock } from "../untrusted";
import type { BriefInput } from "./opportunity-brief";

/**
 * proposal.draft@1 — a tailored proposal draft, saved as a new version.
 * The model writes text only: amounts come from approved catalog pricing in
 * code, and payment terms, acceptance criteria, responsibilities and next
 * steps are carried over from the existing version, never generated.
 */
export type CatalogService = { key: string; name: string; description: string; deliverables: string };
export type ProposalDraftInput = {
  module: string;
  inputs: BriefInput[];
  services: CatalogService[];
  current: { executiveSummary: string; understanding: string; solution: string; approach: string; scope: string[]; deliverables: string[]; exclusions: string[]; phases: { name: string; detail: string }[] };
};

export type ProposalDraft = {
  executiveSummary: string;
  understanding: string;
  challenges: string[];
  solution: string;
  objectives: string[];
  scope: string[];
  deliverables: string[];
  approach: string;
  phases: { name: string; detail: string }[];
  dependencies: string[];
  exclusions: string[];
  lines: { service: string; label: string; cadence: "one_time" | "monthly" | "milestone" }[];
  reviewNotes: string[];
};

export const CUSTOM_LINE = "custom";

export function proposalDraftSchema(serviceKeys: string[]): Schema {
  return S.obj({
    executiveSummary: S.str(900),
    understanding: S.str(1500),
    challenges: S.arr(S.str(300), 8),
    solution: S.str(1500),
    objectives: S.arr(S.str(300), 8),
    scope: S.arr(S.str(300), 14),
    deliverables: S.arr(S.str(240), 12),
    approach: S.str(1200),
    phases: S.arr(S.obj({ name: S.str(60), detail: S.str(400) }), 8),
    dependencies: S.arr(S.str(240), 10),
    exclusions: S.arr(S.str(240), 12),
    lines: S.arr(S.obj({ service: S.oneOf([...serviceKeys, CUSTOM_LINE], "A catalog service key, or custom."), label: S.str(120), cadence: S.oneOf(["one_time", "monthly", "milestone"]) }), 6, "Investment lines. No amounts: amounts are set by the studio."),
    reviewNotes: S.arr(S.str(300), 8, "What a reviewer must confirm before approval: assumptions you made, information you lacked."),
  });
}

export function proposalDraftPrompt(serviceKeys: string[]): PromptDef<ProposalDraftInput, ProposalDraft> {
  return {
    id: "proposal.draft",
    version: 1,
    task: "proposal.draft",
    title: "Proposal draft",
    purpose: "Tailored proposal text from the opportunity's records, verified findings, blueprint and service catalog; saved as a new version for review. No prices, no legal terms.",
    tier: "reasoning",
    effort: "medium",
    maxTokens: 14_000,
    timeoutMs: 90_000,
    system: [
      "You draft client proposals for a software studio. The draft is reviewed and approved by the studio before any client sees it.",
      "Write specifically for this client from the data blocks. Use the client's own words for their situation where possible. Plain, precise, confident language; no superlatives, no marketing filler.",
      "Never write prices, amounts, currencies, discounts, payment terms, dates or durations. Investment lines name a catalog service (or custom) and a cadence only.",
      "Never write guarantees, warranties, liability, indemnity or other legal terms (exclusions may say what is not guaranteed). Never promise results or metrics.",
      "Only include audit findings that are given as verified facts; describe them as observations from the public website.",
      "Put every assumption you had to make, and every gap a reviewer must close, in reviewNotes.",
    ].join("\n"),
    schema: proposalDraftSchema(serviceKeys),
    // Exclusions may name what is not guaranteed ("Guaranteed rankings or traffic") — that is a refusal, not a promise.
    promisesAllowedAt: /^\$\.exclusions\[/,
    render: (i) =>
      [
        `Proposal module: ${i.module.replace(/[<>]/g, "")}`,
        "",
        "Service catalog (key — name: description; deliverables):",
        ...(i.services.length ? i.services.map((s) => `- ${s.key} — ${s.name}: ${s.description.slice(0, 300)}${s.deliverables ? `; ${s.deliverables.slice(0, 200)}` : ""}`) : ["- (no catalog services are configured; use custom lines)"]),
        "",
        "Current draft (to improve on, not to copy blindly):",
        dataBlock("proposal.current", "Current version", JSON.stringify(i.current), 8000),
        "",
        "Opportunity records:",
        ...i.inputs.map((x) => dataBlock(x.id, x.label, x.text, 3000)),
        "",
        "Return the draft as JSON matching the schema.",
      ].join("\n"),
    check: (d) => {
      const p: string[] = [];
      if (!d.scope.length) p.push("No scope.");
      if (!d.lines.length) p.push("No investment lines.");
      return p;
    },
    fixture: (i) => ({
      executiveSummary: `TEST FIXTURE — deterministic test-provider draft, not AI writing. ${i.current.executiveSummary}`.slice(0, 900),
      understanding: i.current.understanding.slice(0, 1500),
      challenges: i.inputs.filter((x) => x.id.startsWith("inquiry.")).slice(0, 2).map((x) => x.text.slice(0, 300)),
      solution: i.current.solution.slice(0, 1500),
      objectives: ["Test fixture objective."],
      scope: i.current.scope.slice(0, 14),
      deliverables: i.current.deliverables.slice(0, 12),
      approach: i.current.approach.slice(0, 1200),
      phases: i.current.phases.slice(0, 8).map((p) => ({ name: p.name.slice(0, 60), detail: (p.detail || "Test fixture phase detail.").slice(0, 400) })),
      dependencies: ["Timely access and decisions on the client side"],
      exclusions: i.current.exclusions.slice(0, 12),
      lines: i.services.length ? [{ service: i.services[0].key, label: i.services[0].name.slice(0, 120), cadence: "milestone" }] : [{ service: CUSTOM_LINE, label: i.module.slice(0, 120), cadence: "milestone" }],
      reviewNotes: ["Test fixture: review every section."],
    }),
  };
}
