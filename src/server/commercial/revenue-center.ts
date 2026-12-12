/**
 * The revenue command center: commercial outcomes computed from records,
 * never typed in. Test companies and test records are excluded everywhere.
 * Figures that depend on costs nobody has recorded (acquisition cost, gross
 * margin) are reported as not measured rather than as zero.
 */
import type { Db } from "../db";
import type { Param } from "../db/driver";
import { json } from "../db";
import { revenue, type Revenue } from "../billing";
import { proposalTotal, type ProposalContent } from "../proposals";
import { ENGAGEMENT_LABEL, type EngagementType } from "../lifecycle";
import { getSetting, COST_LABEL, type CostCategory } from "./state";
import { serviceByKey } from "./register";
import { classifyMeasuredMargin, getMarginPolicy, type MarginBand, type MarginPolicy } from "./margin";

const n = (v: unknown) => Number(v ?? 0);
const day = (d: Date) => d.toISOString().slice(0, 10);

export type Slice = { key: string; label: string; opportunities: number; won: number; contractedCents: number };
export type RevenueCenter = {
  windowDays: number;
  since: string;
  funnel: { label: string; value: number; note: string }[];
  money: Revenue & { collectedInWindow: number; overdueCount: number; overdueCents: number };
  economics: {
    costs: { category: CostCategory; label: string; cents: number }[];
    appInferenceCents: number;
    newClients: number;
    cacCents: number | null;
    grossMarginPct: number | null;
    /** The founder's minimum (floor) and target gross margin; either may be unset. */
    marginPolicy: MarginPolicy;
    /** Measured gross margin against both: below the floor is flagged, between is below target. */
    marginStatus: MarginBand | "not_measured";
    contributionCents: number | null;
    costsRecorded: boolean;
  };
  capacity: { hoursPerWeek: number | null; activeProjects: number; openMilestones: number; atRisk: number };
  retention: { clients: number; recurringClientsLastMonth: number; recurringClientsPriorMonth: number; churned: number };
  expansion: { open: number; valueLowCents: number; valueHighCents: number };
  byChannel: Slice[];
  byEngagement: Slice[];
  byIndustry: Slice[];
  byService: { key: string; label: string; proposals: number; contractedCents: number }[];
  byAgent: { key: string; label: string; assignments: number; completed: number; failed: number }[];
};

export async function revenueCenter(db: Db, opts: { windowDays?: number; today?: Date } = {}): Promise<RevenueCenter> {
  const windowDays = Math.max(7, Math.min(730, opts.windowDays ?? 90));
  const today = opts.today ?? new Date();
  const since = day(new Date(today.getTime() - windowDays * 86_400_000));
  const liveOpp = "o.is_test = 0 AND c.is_test = 0";

  /* ---- Funnel: outcomes in the window --------------------------------------- */
  const count = async (sql: string, args: Param[] = []) => n((await db.get<{ n: unknown }>(sql, args))?.n);
  const discovered = await count(`SELECT COUNT(*) AS n FROM opportunities o JOIN companies c ON c.id = o.company_id WHERE ${liveOpp} AND o.created_at >= ?`, [since]);
  const qualified = await count(`SELECT COUNT(*) AS n FROM opportunities o JOIN companies c ON c.id = o.company_id WHERE ${liveOpp} AND o.created_at >= ? AND o.stage NOT IN ('new','lost')`, [since]);
  const discovery = await count(`SELECT COUNT(*) AS n FROM opportunities o JOIN companies c ON c.id = o.company_id WHERE ${liveOpp} AND o.created_at >= ? AND o.stage IN ('discovery','audit','architecture','proposal','negotiation','agreement','won')`, [since]);
  const presented = await count(`SELECT COUNT(*) AS n FROM proposals p JOIN companies c ON c.id = p.company_id WHERE p.is_test = 0 AND c.is_test = 0 AND p.shared_at >= ?`, [since]);
  const signed = await count(`SELECT COUNT(*) AS n FROM agreements a JOIN companies c ON c.id = a.company_id WHERE a.is_test = 0 AND c.is_test = 0 AND a.status = 'executed' AND a.executed_at >= ?`, [since]);
  const started = await count(`SELECT COUNT(*) AS n FROM projects p JOIN companies c ON c.id = p.company_id WHERE p.is_test = 0 AND c.is_test = 0 AND COALESCE(p.started_at, p.created_at) >= ?`, [since]);

  // Assessments sold: accepted proposals whose approved content prices consulting-method or audit lines.
  const accepted = await db.all<{ id: string; v: number | null; accepted_at: string | null }>(
    `SELECT p.id, COALESCE(p.shared_version, p.approved_version) AS v, p.accepted_at FROM proposals p JOIN companies c ON c.id = p.company_id WHERE p.is_test = 0 AND c.is_test = 0 AND p.status = 'accepted' AND p.accepted_at >= ?`,
    [since],
  );
  let assessments = 0;
  for (const p of accepted) {
    const c = await content(db, p.id, p.v);
    if (c?.investment?.lines?.some((l) => /assessment|audit|discovery/i.test(l.label) || ["aeo_geo", "technical_seo"].includes(l.serviceKey ?? ""))) assessments++;
  }

  const funnel = [
    { label: "Prospects discovered", value: discovered, note: "Opportunities created in the window, from any source." },
    { label: "Qualified opportunities", value: qualified, note: "Of those, past “new” and not lost." },
    { label: "Discovery conversations", value: discovery, note: "Of those, reached discovery or later." },
    { label: "Assessments sold", value: assessments, note: "Accepted proposals pricing an audit, assessment or discovery line." },
    { label: "Proposals presented", value: presented, note: "Shared with a client in the window." },
    { label: "Agreements signed", value: signed, note: "Executed in the window." },
    { label: "Projects initiated", value: started, note: "Started in the window." },
  ];

  /* ---- Money ------------------------------------------------------------------- */
  const base = await revenue(db);
  const collectedInWindow = await count(
    `SELECT COALESCE(SUM(CASE WHEN i.amount_paid_cents > 0 THEN i.amount_paid_cents ELSE i.amount_cents END), 0) AS n FROM invoices i JOIN companies c ON c.id = i.company_id WHERE c.is_test = 0 AND i.is_test = 0 AND i.provider <> 'stripe_test' AND i.status = 'paid' AND i.paid_at >= ?`,
    [since],
  );
  const overdue = await db.get<{ n: unknown; s: unknown }>(
    `SELECT COUNT(*) AS n, COALESCE(SUM(i.amount_cents - i.amount_paid_cents), 0) AS s FROM invoices i JOIN companies c ON c.id = i.company_id WHERE c.is_test = 0 AND i.is_test = 0 AND i.status = 'issued' AND i.due_at IS NOT NULL AND i.due_at < ?`,
    [day(today)],
  );

  /* ---- Economics ---------------------------------------------------------------- */
  const costRows = await db.all<{ category: CostCategory; s: unknown }>("SELECT category, SUM(amount_cents) AS s FROM commercial_costs WHERE is_test = 0 AND incurred_on >= ? GROUP BY category", [since]);
  const costs = (Object.keys(COST_LABEL) as CostCategory[]).map((k) => ({ category: k, label: COST_LABEL[k], cents: n(costRows.find((r) => r.category === k)?.s) }));
  const appInferenceCents = Math.round(n((await db.get<{ s: unknown }>("SELECT COALESCE(SUM(cost_micros), 0) AS s FROM ai_runs WHERE is_test = 0 AND created_at >= ?", [since]))?.s) / 10_000);
  const newClients = await count(
    `SELECT COUNT(*) AS n FROM (SELECT a.company_id, MIN(a.executed_at) AS first FROM agreements a JOIN companies c ON c.id = a.company_id WHERE a.is_test = 0 AND c.is_test = 0 AND a.status = 'executed' GROUP BY a.company_id) f WHERE f.first >= ?`,
    [since],
  );
  const costOf = (k: CostCategory) => costs.find((c) => c.category === k)!.cents;
  const costsRecorded = costRows.length > 0;
  const deliveryCost = costOf("delivery") + costOf("contractor") + costOf("inference") + costOf("infrastructure") + costOf("software") + appInferenceCents;
  const grossMarginPct = costsRecorded && collectedInWindow > 0 ? Math.round(((collectedInWindow - deliveryCost) / collectedInWindow) * 1000) / 10 : null;
  const marginPolicy = await getMarginPolicy(db);
  const economics = {
    costs,
    appInferenceCents,
    newClients,
    cacCents: costOf("acquisition") > 0 && newClients > 0 ? Math.round(costOf("acquisition") / newClients) : null,
    grossMarginPct,
    marginPolicy,
    marginStatus: classifyMeasuredMargin(grossMarginPct, marginPolicy),
    contributionCents: costsRecorded && collectedInWindow > 0 ? collectedInWindow - deliveryCost - costOf("acquisition") : null,
    costsRecorded,
  };

  /* ---- Capacity, retention, expansion -------------------------------------------- */
  const capacity = {
    hoursPerWeek: await getSetting(db, "delivery_hours_per_week"),
    activeProjects: await count("SELECT COUNT(*) AS n FROM projects WHERE is_test = 0 AND status IN ('onboarding','active')"),
    openMilestones: await count("SELECT COUNT(*) AS n FROM milestones m JOIN projects p ON p.id = m.project_id WHERE p.is_test = 0 AND p.status IN ('onboarding','active') AND m.status <> 'done'"),
    atRisk: await count("SELECT COUNT(*) AS n FROM projects WHERE is_test = 0 AND status IN ('onboarding','active') AND health <> 'on_track'"),
  };
  const month = (offset: number) => {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + offset, 1));
    return d.toISOString().slice(0, 7);
  };
  const retainerClients = async (m: string) =>
    (await db.all<{ company_id: string }>(`SELECT DISTINCT i.company_id FROM invoices i JOIN companies c ON c.id = i.company_id WHERE c.is_test = 0 AND i.is_test = 0 AND i.kind = 'retainer' AND i.status IN ('issued','paid') AND SUBSTR(COALESCE(i.issued_at, i.created_at), 1, 7) = ?`, [m])).map((r) => r.company_id);
  const last = await retainerClients(month(-1));
  const prior = await retainerClients(month(-2));
  const retention = {
    clients: await count("SELECT COUNT(DISTINCT a.company_id) AS n FROM agreements a JOIN companies c ON c.id = a.company_id WHERE a.is_test = 0 AND c.is_test = 0 AND a.status = 'executed'"),
    recurringClientsLastMonth: last.length,
    recurringClientsPriorMonth: prior.length,
    churned: prior.filter((c) => !last.includes(c)).length,
  };
  const exp = await db.get<{ n: unknown; lo: unknown; hi: unknown }>(
    `SELECT COUNT(*) AS n, COALESCE(SUM(o.value_low), 0) AS lo, COALESCE(SUM(o.value_high), 0) AS hi FROM opportunities o JOIN companies c ON c.id = o.company_id WHERE ${liveOpp} AND o.stage NOT IN ('won','lost') AND EXISTS (SELECT 1 FROM agreements a WHERE a.company_id = o.company_id AND a.status = 'executed' AND a.is_test = 0)`,
  );

  /* ---- Breakdowns ------------------------------------------------------------------ */
  const slice = async (col: string, label: (k: string) => string): Promise<Slice[]> => {
    const rows = await db.all<{ k: string | null; opps: unknown; won: unknown }>(
      `SELECT ${col} AS k, COUNT(*) AS opps, SUM(CASE WHEN o.stage = 'won' THEN 1 ELSE 0 END) AS won FROM opportunities o JOIN companies c ON c.id = o.company_id WHERE ${liveOpp} AND o.created_at >= ? GROUP BY ${col}`,
      [since],
    );
    const contracted = await db.all<{ k: string | null; pid: string; v: number | null }>(
      `SELECT ${col} AS k, p.id AS pid, COALESCE(p.shared_version, p.approved_version) AS v FROM agreements a JOIN proposals p ON p.id = a.proposal_id JOIN opportunities o ON o.id = a.opportunity_id JOIN companies c ON c.id = o.company_id WHERE ${liveOpp} AND a.is_test = 0 AND a.status = 'executed' AND a.executed_at >= ?`,
      [since],
    );
    const byKey = new Map<string, number>();
    for (const r of contracted) {
      const c = await content(db, r.pid, r.v);
      if (c) byKey.set(r.k ?? "", (byKey.get(r.k ?? "") ?? 0) + proposalTotal(c).oneTime + proposalTotal(c).monthly);
    }
    return rows
      .map((r) => ({ key: r.k ?? "", label: label(r.k ?? ""), opportunities: n(r.opps), won: n(r.won), contractedCents: byKey.get(r.k ?? "") ?? 0 }))
      .sort((a, b) => b.contractedCents - a.contractedCents || b.opportunities - a.opportunities);
  };
  const byChannel = await slice("o.source", (k) => k || "Unknown");
  const byEngagement = await slice("o.engagement_type", (k) => ENGAGEMENT_LABEL[k as EngagementType] ?? (k || "Unknown"));
  const byIndustry = await slice("c.industry", (k) => k || "Not recorded");

  const svc = new Map<string, { proposals: number; cents: number }>();
  const signedProposals = await db.all<{ pid: string; v: number | null }>(
    `SELECT p.id AS pid, COALESCE(p.shared_version, p.approved_version) AS v FROM agreements a JOIN proposals p ON p.id = a.proposal_id JOIN companies c ON c.id = a.company_id WHERE a.is_test = 0 AND c.is_test = 0 AND a.status = 'executed' AND a.executed_at >= ?`,
    [since],
  );
  for (const r of signedProposals) {
    const c = await content(db, r.pid, r.v);
    const seen = new Set<string>();
    for (const l of c?.investment?.lines ?? []) {
      const k = l.serviceKey || "unlinked";
      const cur = svc.get(k) ?? { proposals: 0, cents: 0 };
      if (!seen.has(k)) cur.proposals++;
      seen.add(k);
      cur.cents += l.amountCents ?? 0;
      svc.set(k, cur);
    }
  }
  const byService = [...svc.entries()]
    .map(([k, v]) => ({ key: k, label: k === "unlinked" ? "Not linked to a catalog service" : (serviceByKey(k)?.name ?? k), proposals: v.proposals, contractedCents: v.cents }))
    .sort((a, b) => b.contractedCents - a.contractedCents);

  const agents = await db.all<{ k: string; total: unknown; done: unknown; failed: unknown }>(
    "SELECT adapter || ':' || capability AS k, COUNT(*) AS total, SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS done, SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) AS failed FROM assignments WHERE is_test = 0 AND created_at >= ? GROUP BY adapter, capability",
    [since],
  );
  const byAgent = agents.map((a) => ({ key: a.k, label: a.k.replace(":", " · "), assignments: n(a.total), completed: n(a.done), failed: n(a.failed) }));

  return {
    windowDays,
    since,
    funnel,
    money: { ...base, collectedInWindow, overdueCount: n(overdue?.n), overdueCents: n(overdue?.s) },
    economics,
    capacity,
    retention,
    expansion: { open: n(exp?.n), valueLowCents: n(exp?.lo), valueHighCents: n(exp?.hi) },
    byChannel,
    byEngagement,
    byIndustry,
    byService,
    byAgent,
  };
}

async function content(db: Db, proposalId: string, version: number | null): Promise<ProposalContent | null> {
  if (version == null) return null;
  const v = await db.get<{ content: string }>("SELECT content FROM proposal_versions WHERE proposal_id = ? AND version = ?", [proposalId, version]);
  return json<ProposalContent | null>(v?.content, null);
}
