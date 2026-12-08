import type { Db } from "./db";
import type { Actor } from "./auth/users";
import { assertStaff } from "./crm";
import { revenue } from "./billing";
import { STAGES } from "./lifecycle";
import type { Stage } from "./lifecycle";

/**
 * The executive command center: what changed, what's stuck, what needs a
 * decision. Every number is a count or sum of real records; when there are
 * none the UI shows an empty state, never a placeholder figure. Test
 * companies are excluded unless `includeTest` is set (the acceptance test
 * environment uses it, and the UI labels it).
 */
export async function commandCenter(db: Db, actor: Actor, opts: { includeTest?: boolean } = {}) {
  assertStaff(actor, "reports.read");
  const test = opts.includeTest ? "" : " AND c.is_test = 0";
  const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString();
  const n = async (sql: string, params: (string | number)[] = []) => Number((await db.get<{ n: number | string }>(sql, params))?.n ?? 0);

  const stages = await db.all<{ stage: Stage; n: number | string; lo: number | string | null; hi: number | string | null }>(
    `SELECT o.stage, COUNT(*) AS n, SUM(o.value_low) AS lo, SUM(o.value_high) AS hi FROM opportunities o JOIN companies c ON c.id = o.company_id WHERE 1 = 1${test} GROUP BY o.stage`,
  );
  const pipeline = (Object.keys(STAGES) as Stage[]).map((s) => {
    const r = stages.find((x) => x.stage === s);
    return { stage: s, name: STAGES[s].name, count: Number(r?.n ?? 0), valueLow: Number(r?.lo ?? 0), valueHigh: Number(r?.hi ?? 0) };
  });

  const commercial = {
    newInquiries7d: await n(`SELECT COUNT(*) AS n FROM inquiries i LEFT JOIN opportunities o ON o.id = i.opportunity_id LEFT JOIN companies c ON c.id = o.company_id WHERE i.received_at > ? AND i.status <> 'duplicate'${test}`, [weekAgo]),
    qualifiedOpen: pipeline.filter((p) => !["new", "won", "lost"].includes(p.stage)).reduce((s, p) => s + p.count, 0),
    activeProposals: await n(`SELECT COUNT(*) AS n FROM proposals p JOIN companies c ON c.id = p.company_id WHERE p.status IN ('shared','viewed','changes_requested')${test}`),
    acceptedProposals: await n(`SELECT COUNT(*) AS n FROM proposals p JOIN companies c ON c.id = p.company_id WHERE p.status = 'accepted' AND NOT EXISTS (SELECT 1 FROM agreements a WHERE a.proposal_id = p.id AND a.status = 'executed')${test}`),
    signedAgreements: await n(`SELECT COUNT(*) AS n FROM agreements a JOIN companies c ON c.id = a.company_id WHERE a.status = 'executed'${test}`),
    estimatedPipeline: pipeline.filter((p) => !["won", "lost"].includes(p.stage)).reduce((s, p) => ({ low: s.low + p.valueLow, high: s.high + p.valueHigh }), { low: 0, high: 0 }),
  };

  const operations = {
    activeProjects: await n(`SELECT COUNT(*) AS n FROM projects p JOIN companies c ON c.id = p.company_id WHERE p.status IN ('onboarding','active')${test}`),
    blockedProjects: await n(`SELECT COUNT(*) AS n FROM projects p JOIN companies c ON c.id = p.company_id WHERE p.health = 'blocked' AND p.status IN ('onboarding','active')${test}`),
    atRiskProjects: await n(`SELECT COUNT(*) AS n FROM projects p JOIN companies c ON c.id = p.company_id WHERE p.health = 'at_risk' AND p.status IN ('onboarding','active')${test}`),
    awaitingClientApproval: await n(`SELECT COUNT(*) AS n FROM deliverables d JOIN projects p ON p.id = d.project_id JOIN companies c ON c.id = p.company_id WHERE d.status = 'submitted'${test}`),
    openClientOnboarding: await n(`SELECT COUNT(*) AS n FROM onboarding_items o JOIN companies c ON c.id = o.company_id WHERE o.status = 'todo' AND o.owner = 'client'${test}`),
    overdueTasks: await n("SELECT COUNT(*) AS n FROM tasks WHERE status = 'open' AND due_at IS NOT NULL AND due_at < ?", [new Date().toISOString()]),
  };

  const workforce = {
    queued: await n("SELECT COUNT(*) AS n FROM assignments WHERE status IN ('queued','accepted','in_progress')"),
    blocked: await n("SELECT COUNT(*) AS n FROM assignments WHERE status = 'blocked'"),
    failed: await n("SELECT COUNT(*) AS n FROM assignments WHERE status = 'failed'"),
    completed7d: await n("SELECT COUNT(*) AS n FROM assignments WHERE status = 'completed' AND updated_at > ?", [weekAgo]),
  };

  const automation = {
    failedEvents: await n("SELECT COUNT(*) AS n FROM events WHERE status = 'failed'"),
    deadEvents: await n("SELECT COUNT(*) AS n FROM events WHERE status = 'dead'"),
    processed7d: await n("SELECT COUNT(*) AS n FROM events WHERE status = 'done' AND processed_at > ?", [weekAgo]),
  };

  const sources = await db.all<{ source: string; n: number | string; won: number | string }>(
    `SELECT o.source, COUNT(*) AS n, SUM(CASE WHEN o.stage = 'won' THEN 1 ELSE 0 END) AS won FROM opportunities o JOIN companies c ON c.id = o.company_id WHERE 1 = 1${test} GROUP BY o.source ORDER BY n DESC`,
  );

  // Decisions and problems, most important first. Each links to where it's resolved.
  const attention: { level: "decision" | "problem" | "follow_up"; title: string; detail: string; href: string }[] = [];
  for (const p of await db.all<{ id: string; ref: string; opportunity_id: string; title: string }>(`SELECT p.id, p.ref, p.opportunity_id, p.title FROM proposals p JOIN companies c ON c.id = p.company_id WHERE p.status = 'in_review'${test}`))
    attention.push({ level: "decision", title: `Approve ${p.ref}?`, detail: p.title, href: `/workspace/opportunities/${p.opportunity_id}` });
  for (const a of await db.all<{ opportunity_id: string; ref: string; title: string }>(`SELECT a.opportunity_id, a.ref, a.title FROM agreements a JOIN companies c ON c.id = a.company_id WHERE a.status = 'out_for_signature' AND a.evidence IS NOT NULL${test}`))
    attention.push({ level: "decision", title: `Record execution of ${a.ref}?`, detail: `${a.title} — signature evidence received`, href: `/workspace/opportunities/${a.opportunity_id}` });
  for (const p of await db.all<{ id: string; name: string }>(`SELECT p.id, p.name FROM projects p JOIN companies c ON c.id = p.company_id WHERE p.health = 'blocked' AND p.status IN ('onboarding','active')${test}`))
    attention.push({ level: "problem", title: `Blocked: ${p.name}`, detail: "Project health is blocked.", href: `/workspace/projects/${p.id}` });
  if (automation.deadEvents) attention.push({ level: "problem", title: `${automation.deadEvents} automation event${automation.deadEvents === 1 ? "" : "s"} failed permanently`, detail: "Retries are exhausted; review and retry.", href: "/workspace/automation" });
  for (const o of await db.all<{ id: string; ref: string; title: string }>(`SELECT o.id, o.ref, o.title FROM opportunities o JOIN companies c ON c.id = o.company_id WHERE o.stage = 'new' AND o.owner_id IS NULL AND o.created_at < ?${test}`, [new Date(Date.now() - 864e5).toISOString()]))
    attention.push({ level: "follow_up", title: `${o.ref} has no owner after 24 hours`, detail: o.title, href: `/workspace/opportunities/${o.id}` });
  for (const p of await db.all<{ opportunity_id: string; ref: string }>(`SELECT p.opportunity_id, p.ref FROM proposals p JOIN companies c ON c.id = p.company_id WHERE p.status = 'changes_requested'${test}`))
    attention.push({ level: "follow_up", title: `Client asked for changes on ${p.ref}`, detail: "Revise and re-approve.", href: `/workspace/opportunities/${p.opportunity_id}` });

  const recent = await db.all<{ at: string; actor_label: string; summary: string; opportunity_id: string | null; project_id: string | null; kind: string }>(
    "SELECT at, actor_label, summary, opportunity_id, project_id, kind FROM activities WHERE kind IN ('opportunity.created','proposal.accepted','agreement.executed','project.created','approval.received','milestone.completed','client.onboarded','proposal.viewed','payment.recorded') ORDER BY at DESC LIMIT 12",
  );

  return { pipeline, commercial, operations, workforce, automation, sources: sources.map((s) => ({ source: s.source, count: Number(s.n), won: Number(s.won) })), attention, recent, revenue: await revenue(db), includeTest: Boolean(opts.includeTest) };
}
