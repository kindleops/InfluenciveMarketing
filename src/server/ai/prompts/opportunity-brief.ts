import type { PromptDef } from "../types";
import { S, type Schema } from "../schema";
import { dataBlock } from "../untrusted";
import { CAPABILITIES, CAPABILITY_HREFS, LABELS, type ItemLabel } from "../../../components/architect/blueprintModel";

/**
 * opportunity.brief@1 — internal opportunity brief for the studio.
 * Every point cites the input ids it came from, so a reviewer sees why.
 */
export type BriefInput = { id: string; label: string; text: string };
export type OpportunityBriefInput = { opportunity: string; inputs: BriefInput[] };

export type Point = { text: string; label: ItemLabel; cites: string[] };
export type OpportunityBrief = {
  summary: { text: string; cites: string[] };
  requirements: Point[];
  challenges: Point[];
  missingInformation: { item: string; why: string; cites: string[] }[];
  qualification: { fit: "strong" | "possible" | "weak" | "unclear"; readiness: "ready" | "forming" | "early" | "unclear"; reasoning: string; agreesWithRules: boolean; differences: string; cites: string[] };
  discoveryQuestions: { question: string; why: string; cites: string[] }[];
  serviceRecommendations: { service: string; reason: string; cites: string[] }[];
  engineering: Point[];
  nextAction: { action: string; reason: string; cites: string[] };
};

const cites = S.arr(S.str(60), 6, "Ids of the data blocks this point comes from. At least one, except for pure recommendations.");
const point = S.obj({ text: S.str(400), label: S.oneOf(LABELS), cites });

export const BRIEF_SCHEMA: Schema = S.obj({
  summary: S.obj({ text: S.str(800), cites }),
  requirements: S.arr(point, 10),
  challenges: S.arr(point, 8),
  missingInformation: S.arr(S.obj({ item: S.str(200), why: S.str(240), cites }), 10),
  qualification: S.obj({
    fit: S.oneOf(["strong", "possible", "weak", "unclear"]),
    readiness: S.oneOf(["ready", "forming", "early", "unclear"]),
    reasoning: S.str(600),
    agreesWithRules: S.bool("Whether this assessment agrees with the rules-based qualification provided."),
    differences: S.str(400, "Where and why it differs from the rules-based qualification; empty if it agrees."),
    cites,
  }),
  discoveryQuestions: S.arr(S.obj({ question: S.str(240), why: S.str(240), cites }), 10),
  serviceRecommendations: S.arr(S.obj({ service: S.oneOf(CAPABILITY_HREFS), reason: S.str(300), cites }), 5),
  engineering: S.arr(point, 8),
  nextAction: S.obj({ action: S.str(240), reason: S.str(300), cites }),
});

/** Every cite in a brief, for checks and for the "why" view. */
export function briefCites(b: OpportunityBrief): string[] {
  return [
    ...b.summary.cites,
    ...b.requirements.flatMap((x) => x.cites),
    ...b.challenges.flatMap((x) => x.cites),
    ...b.missingInformation.flatMap((x) => x.cites),
    ...b.qualification.cites,
    ...b.discoveryQuestions.flatMap((x) => x.cites),
    ...b.serviceRecommendations.flatMap((x) => x.cites),
    ...b.engineering.flatMap((x) => x.cites),
    ...b.nextAction.cites,
  ];
}

export const opportunityBriefPrompt: PromptDef<OpportunityBriefInput, OpportunityBrief> = {
  id: "opportunity.brief",
  version: 1,
  task: "opportunity.brief",
  title: "Opportunity brief",
  purpose: "Staff-only brief for an opportunity: requirements, gaps, qualification view, discovery questions, service fit, engineering notes — each point cited.",
  tier: "reasoning",
  effort: "medium",
  maxTokens: 12_000,
  timeoutMs: 90_000,
  system: [
    "You prepare internal opportunity briefs for a software studio (build software, automate operations, grow acquisition). Readers are the studio's sales and engineering staff.",
    "Ground every point in the data blocks and cite their ids in `cites`. A point with no supporting block must be labelled recommendation or unknown.",
    "Labels: provided (the prospect said it), verified (observed by the studio's public website audit — only cite audit blocks for this), assumption (your inference), recommendation, unknown.",
    "A rules-based qualification is included. Give your own view alongside it — never as a replacement — and state plainly where you differ and why.",
    "Never estimate prices, budgets, revenue, headcount or timelines that are not in the data. Never promise outcomes. Recommend services only from the catalog hrefs.",
    "Discovery questions must be specific to this opportunity. The next action is a suggestion for a person; it changes nothing by itself.",
  ].join("\n"),
  schema: BRIEF_SCHEMA,
  render: (i) =>
    [
      `Opportunity: ${i.opportunity.replace(/[<>]/g, "")}`,
      "",
      "Service catalog (href — label):",
      ...CAPABILITIES.map((c) => `- ${c.href} — ${c.label}`),
      "",
      "Data blocks (cite them by id):",
      ...i.inputs.map((x) => dataBlock(x.id, x.label, x.text, 4000)),
      "",
      "Return the brief as JSON matching the schema.",
    ].join("\n"),
  check: (b, i) => {
    const known = new Set(i.inputs.map((x) => x.id));
    const unknown = [...new Set(briefCites(b).filter((c) => !known.has(c)))];
    const p: string[] = [];
    if (unknown.length) p.push(`Cites unknown inputs: ${unknown.slice(0, 5).join(", ")}`);
    const verifiedWithoutAudit = [...b.requirements, ...b.challenges, ...b.engineering].filter((x) => x.label === "verified" && !x.cites.some((c) => c.startsWith("audit:")));
    if (verifiedWithoutAudit.length) p.push("Labels a point verified without citing a public audit finding.");
    return p;
  },
  fixture: (i) => briefFixture(i),
};

export function briefFixture(i: OpportunityBriefInput): OpportunityBrief {
  const ids = i.inputs.map((x) => x.id);
  const first = (prefix: string) => ids.filter((x) => x.startsWith(prefix)).slice(0, 2);
  const any = ids.slice(0, 1);
  const audit = ids.filter((x) => x.startsWith("audit:")).slice(0, 2);
  const inquiry = first("inquiry.");
  return {
    summary: { text: "TEST FIXTURE — deterministic test-provider output, not AI analysis. It lists the inputs it was given.", cites: any },
    requirements: i.inputs
      .filter((x) => x.id.startsWith("inquiry."))
      .slice(0, 3)
      .map((x) => ({ text: `${x.label}: ${x.text.slice(0, 200)}`, label: "provided" as const, cites: [x.id] })),
    challenges: inquiry.length ? [{ text: "Challenge as stated in the inquiry (test fixture).", label: "provided", cites: inquiry.slice(0, 1) }] : [],
    missingInformation: [{ item: "Decision maker and approval process", why: "Not in the inputs (test fixture).", cites: [] }],
    qualification: { fit: "unclear", readiness: "unclear", reasoning: "Test fixture: no assessment is made.", agreesWithRules: true, differences: "", cites: first("qualification.") },
    discoveryQuestions: [{ question: "Who signs off on this work?", why: "Test fixture question.", cites: [] }],
    serviceRecommendations: [{ service: "/services/workflow-automation", reason: "Test fixture recommendation.", cites: any }],
    engineering: audit.map((a) => ({ text: `Public audit finding ${a} should be reviewed (test fixture).`, label: "verified" as const, cites: [a] })),
    nextAction: { action: "Review the inquiry and schedule discovery (test fixture).", reason: "Test fixture.", cites: any },
  };
}
