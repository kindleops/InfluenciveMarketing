import type { Db } from "./db";
import type { Actor } from "./auth/users";
import { assertStaff } from "./crm";
import { revenue } from "./billing";
import { STAGES } from "./lifecycle";
import type { Stage } from "./lifecycle";

/**
 * The executive command center: what is happening, what needs attention,
 * where revenue comes from, which opportunities are closest to conversion,
 * which engagements are at risk, what the workforce is doing and which
 * decisions need executive authority.
 *
 * Every number is a count or sum of real records and every list item links
 * to the record it came from; when there are none the UI shows an empty
 * state, never a placeholder figure.
 *
 * Test data is excluded unless `includeTest` is set — both the row flag
 * (`is_test`) and the company flag. Revenue is always live-only and follows
 * `billing.revenue()`: proposed, accepted, contracted, invoiced, collected
 * and outstanding are distinct, and unsigned proposals are never revenue.
 */

export type AttentionLevel = "decision" | "problem" | "follow_up";
export type AttentionItem = { level: AttentionLevel; title: string; detail: string; href: string; area: "commercial" | "delivery" | "executive" | "security" | "operations" };

const STAGE_ORDER = Object.keys(STAGES) as Stage[];
const OPEN_STAGES: Stage[] = STAGE_ORDER.filter((s) => s !== "won" && s !== "lost");
const DAY = 864e5;

/** Where an authority request is decided. */
function authorityHref(kind: string, subjectId: string) {
  switch (kind) {
    case "proposal":
      return `/workspace/proposals/${subjectId}`;
    case "agreement":
      return `/workspace/agreements/${subjectId}`;
    case "project":
      return `/workspace/projects/${subjectId}`;
    case "opportunity":
      return `/workspace/opportunities/${subjectId}`;
    case "invoice":
      return "/workspace/billing";
    default:
      return "/workspace/settings";
  }
}

/** Mirrors `config.ts` without needing `integrations.read`: which AI provider this deployment uses. */
export function aiProviderName(): "anthropic" | "test" | "none" | string {
  const key = Boolean(process.env.ANTHROPIC_API_KEY?.trim());
  const p = process.env.AI_PROVIDER?.trim() || (key ? "anthropic" : "none");
  return p === "anthropic" && !key ? "none" : p;
}

export async function commandCenter(db: Db, actor: Actor, opts: { includeTest?: boolean } = {}) {
  assertStaff(actor, "reports.read");
  const live = !opts.includeTest;
  /** Company flag on a joined `c`, plus each listed row flag. */
  const T = (...rows: string[]) => (live ? ` AND c.is_test = 0${rows.map((r) => ` AND ${r}.is_test = 0`).join("")}` : "");
  /** For rows whose company is optional. */
  const TC = (col: string) => (live ? ` AND (${col} IS NULL OR NOT EXISTS (SELECT 1 FROM companies tc WHERE tc.id = ${col} AND tc.is_test = 1))` : "");
  const nowIso = new Date().toISOString();
  const weekAgo = new Date(Date.now() - 7 * DAY).toISOString();
  const monthAgo = new Date(Date.now() - 30 * DAY).toISOString();
  const fortnight = new Date(Date.now() + 14 * DAY).toISOString();
  const n = async (sql: string, params: (string | number)[] = []) => Number((await db.get<{ n: number | string | null }>(sql, params))?.n ?? 0);
  const ACTIVE = "p.status IN ('onboarding','active')";

  /* ---- Commercial --------------------------------------------------------- */
  const stages = await db.all<{ stage: Stage; n: number | string; lo: number | string | null; hi: number | string | null }>(
    `SELECT o.stage, COUNT(*) AS n, SUM(o.value_low) AS lo, SUM(o.value_high) AS hi FROM opportunities o JOIN companies c ON c.id = o.company_id WHERE 1 = 1${T("o")} GROUP BY o.stage`,
  );
  const pipeline = STAGE_ORDER.map((s) => {
    const r = stages.find((x) => x.stage === s);
    return { stage: s, name: STAGES[s].name, count: Number(r?.n ?? 0), valueLow: Number(r?.lo ?? 0), valueHigh: Number(r?.hi ?? 0) };
  });
  const qualified = pipeline.filter((p) => OPEN_STAGES.includes(p.stage) && p.stage !== "new");

  const commercial = {
    newInquiries7d: await n(`SELECT COUNT(*) AS n FROM inquiries i LEFT JOIN opportunities o ON o.id = i.opportunity_id LEFT JOIN companies c ON c.id = o.company_id WHERE i.received_at > ? AND i.status <> 'duplicate'${live ? " AND i.is_test = 0 AND COALESCE(c.is_test, 0) = 0" : ""}`, [weekAgo]),
    qualifiedOpen: qualified.reduce((s, p) => s + p.count, 0),
    qualifiedEstimate: qualified.reduce((s, p) => ({ low: s.low + p.valueLow, high: s.high + p.valueHigh }), { low: 0, high: 0 }),
    inReview: await n(`SELECT COUNT(*) AS n FROM proposals p JOIN companies c ON c.id = p.company_id WHERE p.status = 'in_review'${T("p")}`),
    awaitingResponse: await n(`SELECT COUNT(*) AS n FROM proposals p JOIN companies c ON c.id = p.company_id WHERE p.status IN ('shared','viewed')${T("p")}`),
    changesRequested: await n(`SELECT COUNT(*) AS n FROM proposals p JOIN companies c ON c.id = p.company_id WHERE p.status = 'changes_requested'${T("p")}`),
    activeProposals: await n(`SELECT COUNT(*) AS n FROM proposals p JOIN companies c ON c.id = p.company_id WHERE p.status IN ('shared','viewed','changes_requested')${T("p")}`),
    acceptedProposals: await n(`SELECT COUNT(*) AS n FROM proposals p JOIN companies c ON c.id = p.company_id WHERE p.status = 'accepted' AND NOT EXISTS (SELECT 1 FROM agreements a WHERE a.proposal_id = p.id AND a.status = 'executed')${T("p")}`),
    outForSignature: await n(`SELECT COUNT(*) AS n FROM agreements a JOIN companies c ON c.id = a.company_id WHERE a.status = 'out_for_signature'${T("a")}`),
    signedAgreements: await n(`SELECT COUNT(*) AS n FROM agreements a JOIN companies c ON c.id = a.company_id WHERE a.status = 'executed'${T("a")}`),
    estimatedPipeline: pipeline.filter((p) => OPEN_STAGES.includes(p.stage)).reduce((s, p) => ({ low: s.low + p.valueLow, high: s.high + p.valueHigh }), { low: 0, high: 0 }),
  };

  // Closest to conversion: furthest open stage first, then most recently moved.
  const rank = `CASE o.stage ${OPEN_STAGES.map((s, i) => `WHEN '${s}' THEN ${i}`).join(" ")} ELSE -1 END`;
  const closest = (
    await db.all<{ id: string; ref: string; title: string; stage: Stage; company: string; value_low: number | string | null; value_high: number | string | null; next_action: string | null; next_action_due: string | null; stage_changed_at: string; is_test: number | string }>(
      `SELECT o.id, o.ref, o.title, o.stage, c.name AS company, o.value_low, o.value_high, o.next_action, o.next_action_due, o.stage_changed_at, o.is_test + c.is_test AS is_test
         FROM opportunities o JOIN companies c ON c.id = o.company_id
        WHERE o.stage IN (${OPEN_STAGES.filter((s) => s !== "new").map((s) => `'${s}'`).join(",")})${T("o")}
        ORDER BY ${rank} DESC, o.stage_changed_at DESC LIMIT 6`,
    )
  ).map((o) => ({ ...o, stageName: STAGES[o.stage]?.name ?? o.stage, value_low: o.value_low == null ? null : Number(o.value_low), value_high: o.value_high == null ? null : Number(o.value_high), test: Number(o.is_test) > 0 }));

  const sources = (
    await db.all<{ source: string; n: number | string; won: number | string }>(
      `SELECT o.source, COUNT(*) AS n, SUM(CASE WHEN o.stage = 'won' THEN 1 ELSE 0 END) AS won FROM opportunities o JOIN companies c ON c.id = o.company_id WHERE 1 = 1${T("o")} GROUP BY o.source ORDER BY n DESC`,
    )
  ).map((s) => ({ source: s.source, count: Number(s.n), won: Number(s.won) }));

  /* ---- Delivery ----------------------------------------------------------- */
  const healthRows = await db.all<{ health: string; n: number | string }>(`SELECT p.health, COUNT(*) AS n FROM projects p JOIN companies c ON c.id = p.company_id WHERE ${ACTIVE}${T("p")} GROUP BY p.health`);
  const health = { on_track: 0, at_risk: 0, blocked: 0 } as Record<"on_track" | "at_risk" | "blocked", number>;
  for (const r of healthRows) if (r.health in health) health[r.health as keyof typeof health] = Number(r.n);

  const operations = {
    activeProjects: health.on_track + health.at_risk + health.blocked,
    blockedProjects: health.blocked,
    atRiskProjects: health.at_risk,
    awaitingClientApproval: await n(`SELECT COUNT(*) AS n FROM deliverables d JOIN projects p ON p.id = d.project_id JOIN companies c ON c.id = p.company_id WHERE d.status = 'submitted'${T("p")}`),
    openClientOnboarding: await n(`SELECT COUNT(*) AS n FROM onboarding_items o JOIN projects p ON p.id = o.project_id JOIN companies c ON c.id = o.company_id WHERE o.status = 'todo' AND o.owner = 'client'${T("p")}`),
    overdueTasks: await n(`SELECT COUNT(*) AS n FROM tasks t WHERE t.status = 'open' AND t.due_at IS NOT NULL AND t.due_at < ?${TC("t.company_id")}`, [nowIso]),
  };

  const upcomingMilestones = await db.all<{ id: string; name: string; due_at: string; project_id: string; project: string; company: string }>(
    `SELECT m.id, m.name, m.due_at, p.id AS project_id, p.name AS project, c.name AS company FROM milestones m JOIN projects p ON p.id = m.project_id JOIN companies c ON c.id = p.company_id
      WHERE m.status <> 'done' AND m.due_at IS NOT NULL AND m.due_at >= ? AND m.due_at <= ? AND ${ACTIVE}${T("p")} ORDER BY m.due_at LIMIT 6`,
    [nowIso, fortnight],
  );
  const overdueMilestones = await db.all<{ id: string; name: string; due_at: string; project_id: string; project: string }>(
    `SELECT m.id, m.name, m.due_at, p.id AS project_id, p.name AS project FROM milestones m JOIN projects p ON p.id = m.project_id JOIN companies c ON c.id = p.company_id
      WHERE m.status <> 'done' AND m.due_at IS NOT NULL AND m.due_at < ? AND ${ACTIVE}${T("p")} ORDER BY m.due_at LIMIT 20`,
    [nowIso],
  );
  const overdueDeliverables = await n(
    `SELECT COUNT(*) AS n FROM deliverables d JOIN milestones m ON m.id = d.milestone_id JOIN projects p ON p.id = d.project_id JOIN companies c ON c.id = p.company_id
      WHERE d.status IN ('planned','in_progress','changes_requested') AND m.due_at IS NOT NULL AND m.due_at < ? AND ${ACTIVE}${T("p")}`,
    [nowIso],
  );
  const risks = await db.all<{ id: string; title: string; severity: "low" | "medium" | "high" | "critical"; project_id: string; project: string; created_at: string }>(
    `SELECT r.id, r.title, r.severity, p.id AS project_id, p.name AS project, r.created_at FROM project_risks r JOIN projects p ON p.id = r.project_id JOIN companies c ON c.id = p.company_id
      WHERE r.status = 'open'${T("p")} ORDER BY CASE r.severity WHEN 'critical' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END, r.created_at DESC LIMIT 30`,
  );
  const riskCounts = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const r of risks) riskCounts[r.severity]++;

  // Engagements at risk: unhealthy, a high or critical open risk, or a missed milestone.
  const projectRows = await db.all<{ id: string; ref: string; name: string; health: string; company: string; is_test: number | string }>(
    `SELECT p.id, p.ref, p.name, p.health, c.name AS company, p.is_test + c.is_test AS is_test FROM projects p JOIN companies c ON c.id = p.company_id WHERE ${ACTIVE}${T("p")}`,
  );
  const atRisk = projectRows
    .map((p) => {
      const why: string[] = [];
      if (p.health === "blocked") why.push("Blocked");
      if (p.health === "at_risk") why.push("Marked at risk");
      const pr = risks.filter((r) => r.project_id === p.id && (r.severity === "high" || r.severity === "critical"));
      if (pr.length) why.push(`${pr.length} ${pr.some((r) => r.severity === "critical") ? "critical" : "high"} risk${pr.length === 1 ? "" : "s"}`);
      const om = overdueMilestones.filter((m) => m.project_id === p.id).length;
      if (om) why.push(`${om} milestone${om === 1 ? "" : "s"} overdue`);
      const score = (p.health === "blocked" ? 4 : p.health === "at_risk" ? 2 : 0) + pr.length * 2 + om;
      return { id: p.id, ref: p.ref, name: p.name, company: p.company, health: p.health, why, score, test: Number(p.is_test) > 0 };
    })
    .filter((p) => p.why.length)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);

  const delivery = { health, upcomingMilestones, overdueMilestones: overdueMilestones.slice(0, 6), overdueMilestoneCount: overdueMilestones.length, overdueDeliverables, risks: risks.slice(0, 6), riskCounts, openRisks: risks.length, atRisk };

  /* ---- Workforce and automation ------------------------------------------ */
  const asg = (status: string) => `SELECT COUNT(*) AS n FROM assignments a WHERE a.status IN (${status})${live ? " AND a.is_test = 0" : ""}${TC("a.company_id")}`;
  const workforce = {
    queued: await n(asg("'queued','accepted','in_progress'")),
    blocked: await n(asg("'blocked'")),
    failed: await n(asg("'failed'")),
    completed7d: await n(`SELECT COUNT(*) AS n FROM assignments a WHERE a.status = 'completed' AND a.updated_at > ?${live ? " AND a.is_test = 0" : ""}${TC("a.company_id")}`, [weekAgo]),
    active: await db.all<{ id: string; title: string; adapter: string; capability: string; status: string; project_id: string | null; opportunity_id: string | null; updated_at: string }>(
      `SELECT a.id, a.title, a.adapter, a.capability, a.status, a.project_id, a.opportunity_id, a.updated_at FROM assignments a
        WHERE a.status IN ('queued','accepted','in_progress','blocked')${live ? " AND a.is_test = 0" : ""}${TC("a.company_id")} ORDER BY CASE a.status WHEN 'blocked' THEN 0 WHEN 'in_progress' THEN 1 ELSE 2 END, a.updated_at DESC LIMIT 6`,
    ),
  };

  const ev = live ? " AND e.is_test = 0" : "";
  const automation = {
    failedEvents: await n(`SELECT COUNT(*) AS n FROM events e WHERE e.status = 'failed'${ev}`),
    deadEvents: await n(`SELECT COUNT(*) AS n FROM events e WHERE e.status = 'dead'${ev}`),
    processed7d: await n(`SELECT COUNT(*) AS n FROM events e WHERE e.status = 'done' AND e.processed_at > ?${ev}`, [weekAgo]),
  };

  /* ---- Intelligence ------------------------------------------------------- */
  const provider = aiProviderName();
  const audits = await db.all<{ id: string; opportunity_id: string | null; url: string; status: string; summary: string | null; completed_at: string | null; requested_at: string; company: string | null }>(
    `SELECT au.id, au.opportunity_id, au.url, au.status, au.summary, au.completed_at, au.requested_at, c.name AS company FROM audits au LEFT JOIN companies c ON c.id = au.company_id
      WHERE au.status IN ('completed','failed','blocked')${live ? " AND COALESCE(c.is_test, 0) = 0" : ""} ORDER BY COALESCE(au.completed_at, au.requested_at) DESC LIMIT 5`,
  );
  const briefs = await db.all<{ id: string; opportunity_id: string; kind: string; version: number; source: string; created_at: string; ref: string; title: string }>(
    `SELECT b.id, b.opportunity_id, b.kind, b.version, b.source, b.created_at, o.ref, o.title FROM briefs b JOIN opportunities o ON o.id = b.opportunity_id JOIN companies c ON c.id = o.company_id
      WHERE 1 = 1${T("o")} ORDER BY b.created_at DESC LIMIT 5`,
  );
  const runRows = await db.all<{ status: string; n: number | string; cost: number | string | null }>(
    `SELECT status, COUNT(*) AS n, SUM(cost_micros) AS cost FROM ai_runs WHERE created_at > ?${live ? " AND is_test = 0" : ""} GROUP BY status`,
    [monthAgo],
  );
  const runs = { total: 0, ok: 0, failed: 0, costMicros: 0 };
  for (const r of runRows) {
    runs.total += Number(r.n);
    runs.costMicros += Number(r.cost ?? 0);
    if (r.status === "ok") runs.ok += Number(r.n);
    else runs.failed += Number(r.n);
  }
  const intelligence = { provider, connected: provider === "anthropic", audits, briefs, runs30d: runs };

  /* ---- Executive authority ------------------------------------------------ */
  const authority = (
    await db.all<{ id: string; action: string; subject_kind: string; subject_id: string; summary: string; requested_at: string; requested_by: string | null; requester: string | null }>(
      "SELECT r.id, r.action, r.subject_kind, r.subject_id, r.summary, r.requested_at, r.requested_by, u.name AS requester FROM authority_requests r LEFT JOIN users u ON u.id = r.requested_by WHERE r.status = 'pending' ORDER BY r.requested_at LIMIT 20",
    )
  ).map((r) => ({ ...r, href: authorityHref(r.subject_kind, r.subject_id) }));
  const money = async (sql: string, params: (string | number)[] = []) => {
    const r = await db.get<{ n: number | string | null; total: number | string | null }>(sql, params);
    return { count: Number(r?.n ?? 0), cents: Number(r?.total ?? 0) };
  };
  const financial = {
    draftInvoices: await money(`SELECT COUNT(*) AS n, SUM(i.amount_cents) AS total FROM invoices i JOIN companies c ON c.id = i.company_id WHERE i.status = 'draft'${T("i")}`),
    overdueInvoices: await money(`SELECT COUNT(*) AS n, SUM(i.amount_cents) AS total FROM invoices i JOIN companies c ON c.id = i.company_id WHERE i.status = 'issued' AND i.due_at IS NOT NULL AND i.due_at < ?${T("i")}`, [nowIso]),
  };
  const scopeChanges = await db.all<{ id: string; ref: string; title: string; amount_cents: number | string | null; requested_side: string; project_id: string; project: string; created_at: string }>(
    `SELECT cr.id, cr.ref, cr.title, cr.amount_cents, cr.requested_side, p.id AS project_id, p.name AS project, cr.created_at FROM change_requests cr JOIN projects p ON p.id = cr.project_id JOIN companies c ON c.id = p.company_id
      WHERE cr.status = 'proposed'${T("p")} ORDER BY cr.created_at LIMIT 10`,
  );
  const exceptions = await db.all<{ at: string; summary: string; opportunity_id: string | null; actor_label: string }>(
    `SELECT a.at, a.summary, a.opportunity_id, a.actor_label FROM activities a WHERE a.kind = 'stage.exception' AND a.at > ?${TC("a.company_id")} ORDER BY a.at DESC LIMIT 5`,
    [monthAgo],
  );
  const voidedAgreements = await n(`SELECT COUNT(*) AS n FROM agreements a JOIN companies c ON c.id = a.company_id WHERE a.status = 'void' AND a.updated_at > ?${T("a")}`, [monthAgo]);
  const noMfa = await db.all<{ id: string; name: string; staff_role: string }>(
    "SELECT id, name, staff_role FROM users WHERE kind = 'staff' AND status = 'active' AND staff_role IN ('founder','executive') AND mfa_enabled_at IS NULL ORDER BY name",
  );
  const failedChecks = await db.all<{ integration: string; detail: string | null; checked_at: string }>("SELECT integration, detail, checked_at FROM integration_checks WHERE status = 'failed' ORDER BY checked_at DESC");
  const executive = { authority, financial, scopeChanges: scopeChanges.map((x) => ({ ...x, amount_cents: x.amount_cents == null ? null : Number(x.amount_cents) })), exceptions, voidedAgreements, security: { noMfa, deadEvents: automation.deadEvents, failedChecks } };

  /* ---- Attention: decisions, problems, follow-ups — each links to where it is resolved */
  const attention: AttentionItem[] = [];
  for (const p of await db.all<{ id: string; ref: string; title: string }>(`SELECT p.id, p.ref, p.title FROM proposals p JOIN companies c ON c.id = p.company_id WHERE p.status = 'in_review'${T("p")}`))
    attention.push({ level: "decision", area: "commercial", title: `Approve ${p.ref}?`, detail: p.title, href: `/workspace/proposals/${p.id}` });
  for (const a of await db.all<{ id: string; ref: string; title: string }>(`SELECT a.id, a.ref, a.title FROM agreements a JOIN companies c ON c.id = a.company_id WHERE a.status = 'out_for_signature' AND a.evidence IS NOT NULL${T("a")}`))
    attention.push({ level: "decision", area: "commercial", title: `Record execution of ${a.ref}?`, detail: `${a.title} — signature evidence received`, href: `/workspace/agreements/${a.id}` });
  for (const r of authority) attention.push({ level: "decision", area: "executive", title: r.summary, detail: `Authority requested${r.requester ? ` by ${r.requester}` : ""} · ${r.action}`, href: r.href });
  for (const c of executive.scopeChanges) attention.push({ level: "decision", area: "executive", title: `Scope change ${c.ref}: ${c.title}`, detail: `${c.project} · requested by the ${c.requested_side}`, href: `/workspace/projects/${c.project_id}` });
  for (const p of projectRows.filter((x) => x.health === "blocked"))
    attention.push({ level: "problem", area: "delivery", title: `Blocked: ${p.name}`, detail: "Project health is blocked.", href: `/workspace/projects/${p.id}` });
  for (const r of risks.filter((x) => x.severity === "critical")) attention.push({ level: "problem", area: "delivery", title: `Critical risk: ${r.title}`, detail: r.project, href: `/workspace/projects/${r.project_id}` });
  if (overdueMilestones.length) attention.push({ level: "problem", area: "delivery", title: `${overdueMilestones.length} milestone${overdueMilestones.length === 1 ? "" : "s"} past due`, detail: overdueMilestones.slice(0, 3).map((m) => m.project).join(", "), href: `/workspace/projects/${overdueMilestones[0].project_id}` });
  if (automation.deadEvents) attention.push({ level: "problem", area: "operations", title: `${automation.deadEvents} automation event${automation.deadEvents === 1 ? "" : "s"} failed permanently`, detail: "Retries are exhausted; review and retry.", href: "/workspace/automation" });
  if (noMfa.length) attention.push({ level: "problem", area: "security", title: `${noMfa.length} privileged account${noMfa.length === 1 ? "" : "s"} without MFA`, detail: noMfa.map((u) => u.name).join(", "), href: "/workspace/account/security" });
  for (const o of await db.all<{ id: string; ref: string; title: string }>(`SELECT o.id, o.ref, o.title FROM opportunities o JOIN companies c ON c.id = o.company_id WHERE o.stage = 'new' AND o.owner_id IS NULL AND o.created_at < ?${T("o")}`, [new Date(Date.now() - DAY).toISOString()]))
    attention.push({ level: "follow_up", area: "commercial", title: `${o.ref} has no owner after 24 hours`, detail: o.title, href: `/workspace/opportunities/${o.id}` });
  for (const p of await db.all<{ id: string; ref: string }>(`SELECT p.id, p.ref FROM proposals p JOIN companies c ON c.id = p.company_id WHERE p.status = 'changes_requested'${T("p")}`))
    attention.push({ level: "follow_up", area: "commercial", title: `Client asked for changes on ${p.ref}`, detail: "Revise and re-approve.", href: `/workspace/proposals/${p.id}` });

  const recent = await db.all<{ at: string; actor_label: string; summary: string; opportunity_id: string | null; project_id: string | null; kind: string }>(
    `SELECT a.at, a.actor_label, a.summary, a.opportunity_id, a.project_id, a.kind FROM activities a
      WHERE a.kind IN ('opportunity.created','proposal.accepted','agreement.executed','project.created','approval.received','milestone.completed','client.onboarded','proposal.viewed','payment.recorded')${TC("a.company_id")}
      ORDER BY a.at DESC LIMIT 12`,
  );

  return {
    pipeline,
    commercial,
    closest,
    operations,
    delivery,
    workforce,
    automation,
    intelligence,
    executive,
    sources,
    attention,
    recent,
    revenue: await revenue(db),
    includeTest: Boolean(opts.includeTest),
  };
}

export type CommandCenter = Awaited<ReturnType<typeof commandCenter>>;
