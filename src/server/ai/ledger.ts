import type { Db } from "../db";
import type { Actor } from "../auth/users";
import { assertStaff } from "../crm";
import { aiConfig } from "./config";
import { dayStart, monthSpendMicros, monthStart } from "./run";
import { PROMPTS } from "./prompts";

/**
 * Reads over the `ai_runs` ledger: budget, runs, cost roll-ups. Staff with
 * `intelligence.run` only. Roll-ups exclude test runs (row or company flag)
 * from "live" totals but show them separately, labelled.
 */
export type RunRow = {
  id: string;
  task: string;
  prompt_version: string;
  provider: string;
  model: string;
  status: string;
  input_tokens: number;
  output_tokens: number;
  cost_micros: number;
  latency_ms: number | null;
  attempts: number;
  error: string | null;
  company_id: string | null;
  opportunity_id: string | null;
  project_id: string | null;
  subject_kind: string | null;
  subject_id: string | null;
  is_test: number;
  created_at: string;
  opp_ref: string | null;
  company_name: string | null;
};

const num = (v: unknown) => Number(v ?? 0);

export async function aiBudget(db: Db) {
  const cfg = aiConfig();
  const spent = await monthSpendMicros(db);
  const day = await db.get<{ n: number | string }>("SELECT COUNT(*) AS n FROM ai_runs WHERE task = 'architect.blueprint' AND created_at >= ? AND status IN ('ok','invalid_output','failed','refused')", [dayStart()]);
  return { spentMicros: spent, budgetMicros: cfg.budgetMicros, publicToday: num(day?.n), publicDailyLimit: cfg.publicDailyLimit, since: monthStart() };
}

export async function aiOverview(db: Db, actor: Actor, opts: { page?: number; pageSize?: number; status?: string; task?: string } = {}) {
  assertStaff(actor, "intelligence.run");
  const pageSize = Math.min(Math.max(opts.pageSize ?? 25, 5), 100);
  const page = Math.max(opts.page ?? 1, 1);
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (opts.status) {
    where.push("r.status = ?");
    params.push(opts.status);
  }
  if (opts.task) {
    where.push("r.task = ?");
    params.push(opts.task);
  }
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const [runs, total, byStatus, byOpp, byProject, byCompany, byPrompt, budget] = await Promise.all([
    db.all<RunRow>(
      `SELECT r.id, r.task, r.prompt_version, r.provider, r.model, r.status, r.input_tokens, r.output_tokens, r.cost_micros, r.latency_ms, r.attempts, r.error, r.company_id, r.opportunity_id, r.project_id, r.subject_kind, r.subject_id, r.is_test, r.created_at, o.ref AS opp_ref, c.name AS company_name
       FROM ai_runs r LEFT JOIN opportunities o ON o.id = r.opportunity_id LEFT JOIN companies c ON c.id = r.company_id ${w} ORDER BY r.created_at DESC LIMIT ? OFFSET ?`,
      [...params, pageSize, (page - 1) * pageSize],
    ),
    db.get<{ n: number | string }>(`SELECT COUNT(*) AS n FROM ai_runs r ${w}`, params),
    db.all<{ status: string; n: number | string; c: number | string | null }>("SELECT status, COUNT(*) AS n, SUM(cost_micros) AS c FROM ai_runs WHERE created_at >= ? GROUP BY status", [monthStart()]),
    db.all<{ id: string; ref: string; title: string; is_test: number | string; n: number | string; c: number | string | null }>(
      "SELECT o.id, o.ref, o.title, MAX(r.is_test) AS is_test, COUNT(*) AS n, SUM(r.cost_micros) AS c FROM ai_runs r JOIN opportunities o ON o.id = r.opportunity_id GROUP BY o.id, o.ref, o.title ORDER BY SUM(r.cost_micros) DESC, COUNT(*) DESC LIMIT 20",
    ),
    db.all<{ id: string; ref: string; name: string; is_test: number | string; n: number | string; c: number | string | null }>(
      "SELECT p.id, p.ref, p.name, MAX(r.is_test) AS is_test, COUNT(*) AS n, SUM(r.cost_micros) AS c FROM ai_runs r JOIN projects p ON p.id = r.project_id GROUP BY p.id, p.ref, p.name ORDER BY SUM(r.cost_micros) DESC LIMIT 20",
    ),
    db.all<{ id: string; name: string; is_test: number | string; n: number | string; c: number | string | null }>(
      "SELECT c.id, c.name, MAX(r.is_test) AS is_test, COUNT(*) AS n, SUM(r.cost_micros) AS c FROM ai_runs r JOIN companies c ON c.id = r.company_id GROUP BY c.id, c.name ORDER BY SUM(r.cost_micros) DESC LIMIT 20",
    ),
    db.all<{ prompt_version: string; n: number | string; ok: number | string; c: number | string | null; last: string }>(
      "SELECT prompt_version, COUNT(*) AS n, SUM(CASE WHEN status = 'ok' THEN 1 ELSE 0 END) AS ok, SUM(cost_micros) AS c, MAX(created_at) AS last FROM ai_runs GROUP BY prompt_version",
    ),
    aiBudget(db),
  ]);
  const usage = new Map(byPrompt.map((p) => [p.prompt_version, p]));
  return {
    config: aiConfig(),
    budget,
    runs: runs.map((r) => ({ ...r, input_tokens: num(r.input_tokens), output_tokens: num(r.output_tokens), cost_micros: num(r.cost_micros), attempts: num(r.attempts), is_test: num(r.is_test) })),
    total: num(total?.n),
    page,
    pageSize,
    monthByStatus: byStatus.map((s) => ({ status: s.status, runs: num(s.n), costMicros: num(s.c) })),
    byOpportunity: byOpp.map((x) => ({ ...x, is_test: num(x.is_test), runs: num(x.n), costMicros: num(x.c) })),
    byProject: byProject.map((x) => ({ ...x, is_test: num(x.is_test), runs: num(x.n), costMicros: num(x.c) })),
    byCompany: byCompany.map((x) => ({ ...x, is_test: num(x.is_test), runs: num(x.n), costMicros: num(x.c) })),
    prompts: [
      ...PROMPTS.map((p) => {
        const u = usage.get(p.ref);
        return { ...p, current: true, runs: num(u?.n), ok: num(u?.ok), costMicros: num(u?.c), last: u?.last ?? null };
      }),
      // Versions that ran in the past but are no longer current.
      ...byPrompt
        .filter((u) => !PROMPTS.some((p) => p.ref === u.prompt_version))
        .map((u) => ({ ref: u.prompt_version, id: u.prompt_version.split("@")[0], version: Number(u.prompt_version.split("@")[1] ?? 0), task: u.prompt_version.split("@")[0], title: "Retired version", purpose: "", tier: "reasoning" as const, effort: "medium" as const, maxTokens: 0, current: false, runs: num(u.n), ok: num(u.ok), costMicros: num(u.c), last: u.last })),
    ],
  };
}

/** Runs and cost for one opportunity (its own runs plus runs on its proposals and blueprint). */
export async function opportunityAiCost(db: Db, actor: Actor, oppId: string) {
  assertStaff(actor, "crm.read");
  const runs = await db.all<RunRow>(
    "SELECT r.id, r.task, r.prompt_version, r.provider, r.model, r.status, r.input_tokens, r.output_tokens, r.cost_micros, r.latency_ms, r.attempts, r.error, r.company_id, r.opportunity_id, r.project_id, r.subject_kind, r.subject_id, r.is_test, r.created_at, NULL AS opp_ref, NULL AS company_name FROM ai_runs r WHERE r.opportunity_id = ? ORDER BY r.created_at DESC LIMIT 100",
    [oppId],
  );
  const rows = runs.map((r) => ({ ...r, input_tokens: num(r.input_tokens), output_tokens: num(r.output_tokens), cost_micros: num(r.cost_micros), is_test: num(r.is_test) }));
  return { runs: rows, totalMicros: rows.reduce((a, r) => a + r.cost_micros, 0), tokens: rows.reduce((a, r) => a + r.input_tokens + r.output_tokens, 0) };
}
