import type { PriceLine, ProposalContent } from "@/server/proposals";

/**
 * Presentation model for a proposal document: which sections exist, how they
 * group into parts, and small formatting helpers. Shared by the client page,
 * the internal preview and the builder.
 */
export type SectionId =
  | "summary"
  | "understanding"
  | "challenges"
  | "solution"
  | "objectives"
  | "scope"
  | "deliverables"
  | "approach"
  | "phases"
  | "responsibilities"
  | "dependencies"
  | "exclusions"
  | "investment"
  | "payment"
  | "acceptance"
  | "next";

export type Part = { id: string; label: string; sections: { id: SectionId; label: string }[] };

export const PARTS: Part[] = [
  {
    id: "context",
    label: "Context",
    sections: [
      { id: "summary", label: "Executive summary" },
      { id: "understanding", label: "Our understanding" },
      { id: "challenges", label: "Challenges" },
    ],
  },
  {
    id: "proposal",
    label: "The proposal",
    sections: [
      { id: "solution", label: "Solution" },
      { id: "objectives", label: "Objectives" },
      { id: "scope", label: "Scope" },
      { id: "deliverables", label: "Deliverables" },
      { id: "approach", label: "Approach" },
      { id: "phases", label: "Phases" },
    ],
  },
  {
    id: "together",
    label: "Working together",
    sections: [
      { id: "responsibilities", label: "Responsibilities" },
      { id: "dependencies", label: "Dependencies" },
      { id: "exclusions", label: "Exclusions" },
    ],
  },
  {
    id: "investment",
    label: "Investment",
    sections: [
      { id: "investment", label: "Pricing" },
      { id: "payment", label: "Payment schedule" },
    ],
  },
  {
    id: "acceptance",
    label: "Acceptance",
    sections: [
      { id: "acceptance", label: "Acceptance criteria" },
      { id: "next", label: "Next steps" },
    ],
  },
];

/** A section is shown only when it has something written in it. */
export function hasSection(c: ProposalContent, id: SectionId): boolean {
  switch (id) {
    case "summary":
      return !!c.executiveSummary.trim();
    case "understanding":
      return !!c.understanding.trim();
    case "challenges":
      return c.challenges.length > 0;
    case "solution":
      return !!c.solution.trim();
    case "objectives":
      return c.objectives.length > 0;
    case "scope":
      return c.scope.length > 0;
    case "deliverables":
      return c.deliverables.length > 0;
    case "approach":
      return !!c.approach.trim();
    case "phases":
      return c.phases.length > 0;
    case "responsibilities":
      return c.responsibilities.studio.length + c.responsibilities.client.length > 0;
    case "dependencies":
      return c.dependencies.length > 0;
    case "exclusions":
      return c.exclusions.length > 0;
    case "investment":
      return c.investment.lines.length > 0 || !!c.investment.note.trim();
    case "payment":
      return c.paymentSchedule.length > 0;
    case "acceptance":
      return c.acceptance.length > 0;
    case "next":
      return c.nextSteps.length > 0;
  }
}

/**
 * Parts whose sections may be reordered. Investment and acceptance keep a
 * fixed order for every module: the acceptance statement and the payment
 * schedule refer to the pricing that precedes them.
 */
export const MOVABLE_PARTS = ["context", "proposal", "together"] as const;

/** Apply a saved reading order (unknown or misplaced ids are ignored; missing ones keep their default place). */
export function orderedParts(order: string[] | undefined): Part[] {
  if (!order?.length) return PARTS;
  return PARTS.map((p) => {
    if (!(MOVABLE_PARTS as readonly string[]).includes(p.id)) return p;
    const rank = (id: string) => {
      const i = order.indexOf(id);
      return i < 0 ? 1000 + p.sections.findIndex((s) => s.id === id) : i;
    };
    return { ...p, sections: [...p.sections].sort((a, b) => rank(a.id) - rank(b.id)) };
  });
}

/** Validate a submitted order: only movable section ids, each once. */
export function cleanOrder(raw: string[]): string[] {
  const allowed = new Set(PARTS.filter((p) => (MOVABLE_PARTS as readonly string[]).includes(p.id)).flatMap((p) => p.sections.map((s) => s.id as string)));
  const out: string[] = [];
  for (const id of raw) if (allowed.has(id) && !out.includes(id)) out.push(id);
  return out;
}

export function visibleParts(c: ProposalContent): Part[] {
  return orderedParts(c.sectionOrder).map((p) => ({ ...p, sections: p.sections.filter((s) => hasSection(c, s.id)) })).filter((p) => p.sections.length > 0);
}

export const CADENCE_LABEL: Record<PriceLine["cadence"], string> = {
  one_time: "One-time",
  monthly: "Monthly",
  milestone: "By milestone",
};

/** Amounts are integer cents. Shows cents only when the amount has them. */
export function amount(cents: number | null | undefined, currency: string) {
  if (cents == null) return null;
  const whole = cents % 100 === 0;
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2 }).format(cents / 100);
  } catch {
    return `${currency} ${(cents / 100).toFixed(whole ? 0 : 2)}`;
  }
}

export const longDate = (iso: string | null | undefined) =>
  iso ? new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(new Date(iso)) : null;

/** Paragraphs are separated by blank lines in the editor. */
export const paragraphs = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

export const STATUS_LABEL: Record<string, string> = {
  draft: "Draft",
  in_review: "In review",
  approved: "Approved",
  shared: "Shared",
  viewed: "Viewed by client",
  changes_requested: "Changes requested",
  accepted: "Accepted",
  declined: "Declined",
  expired: "Expired",
  withdrawn: "Withdrawn",
};

export type Acceptance = { name: string; title?: string; email?: string; version: number; statement: string; at: string };

export function parseAcceptance(raw: string | null): Acceptance | null {
  if (!raw) return null;
  try {
    const a = JSON.parse(raw) as Partial<Acceptance>;
    return a && typeof a.name === "string" && typeof a.at === "string" ? (a as Acceptance) : null;
  } catch {
    return null;
  }
}

/** The exact statement a client agrees to (mirrors acceptProposal in the domain). */
export const acceptanceStatement = (version: number, ref: string, client: string) =>
  `I accept version ${version} of proposal ${ref} on behalf of ${client}. I understand this records commercial acceptance and is not a signed contract; an agreement will follow for signature.`;

/** Result of a client-page action (no session; the token is the credential). */
export type ClientResult = { ok?: boolean; error?: string; message?: string } | undefined;
