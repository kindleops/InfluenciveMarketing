import { createHash } from "node:crypto";
import type { Db } from "../db";
import { id, now } from "../db";
import { classify } from "../classification";
import type { Actor } from "../auth/users";
import { aiConfig } from "./config";
import type { ProviderName, Tier } from "./config";
import { callAnthropic, MAX_ATTEMPTS } from "./anthropic";
import { monthSpendMicros, reserveBudget, settleBudget } from "./budget";
import { contentProblems, validate } from "./schema";
import { PRICING, costMicros, priceFor } from "./pricing";
import type { Usage } from "./pricing";
import type { PromptDef } from "./types";
import { promptRef } from "./types";
import { DATA_RULES } from "./untrusted";

/**
 * Run one AI task and write exactly one `ai_runs` row, whatever happens:
 *
 *   unavailable     no provider configured (nothing was called)
 *   budget_blocked  this month's commitment plus the call's worst case would
 *                   pass AI_MONTHLY_BUDGET_USD (nothing was called). The check
 *                   is an atomic reservation (see ./budget), so concurrent
 *                   calls cannot overspend it together.
 *   failed          the provider errored or timed out after bounded retries
 *   refused         the model declined
 *   invalid_output  the output failed the schema or the content checks
 *   ok              validated output, stored with the run
 *
 * The row holds the prompt version, provider, model, token counts, cost,
 * latency, attempts, a SHA-256 digest of the input (never the input itself
 * or any credential), the validated output and the record references used
 * for cost roll-ups. Test-provider runs are always is_test = 1.
 */
export type Subject = {
  companyId?: string | null;
  opportunityId?: string | null;
  projectId?: string | null;
  proposalId?: string | null;
  inquiryId?: string | null;
  kind?: string | null;
  id?: string | null;
};

export type RunStatus = "ok" | "invalid_output" | "failed" | "refused" | "budget_blocked" | "unavailable";

export type RunOutcome<O> = {
  runId: string;
  status: RunStatus;
  provider: ProviderName;
  model: string;
  prompt: string;
  output: O | null;
  error: string | null;
  notes: string[];
  costMicros: number;
  latencyMs: number;
  isTest: boolean;
};

export const TEST_MODEL = "test-fixture";

export function digest(v: unknown) {
  return createHash("sha256").update(typeof v === "string" ? v : JSON.stringify(v)).digest("hex");
}

export { monthStart, dayStart, monthSpendMicros } from "./budget";

/** Worst case for one call: the rendered input (≈ 1 token per 3 characters) plus every output token. */
/** The model a prompt runs on: its own override when priced, else its tier's. */
export function modelFor(prompt: { tier: Tier; model?: string }, models: Record<Tier, string>): string {
  const m = prompt.model?.trim();
  return m && PRICING[m] ? m : models[prompt.tier];
}

export function worstCaseMicros(model: string, chars: number, maxTokens: number) {
  return costMicros(model, { input: Math.ceil(chars / 3), output: maxTokens });
}

export async function runTask<I, O>(db: Db, actor: Actor | { kind: "public"; id: null; name: string }, prompt: PromptDef<I, O>, input: I, subject: Subject = {}): Promise<RunOutcome<O>> {
  const cfg = aiConfig();
  const ref = promptRef(prompt);
  const started = Date.now();
  const inputDigest = digest({ prompt: ref, input });
  const model = cfg.provider === "test" ? TEST_MODEL : modelFor(prompt, cfg.models);
  const base = { provider: cfg.provider, model, prompt: ref, isTest: cfg.provider === "test" };

  const finish = async (status: RunStatus, out: { output?: O | null; error?: string | null; usage?: Usage; attempts?: number; notes?: string[]; model?: string }): Promise<RunOutcome<O>> => {
    const usage = out.usage ?? { input: 0, output: 0 };
    const usedModel = out.model ?? model;
    const cost = cfg.provider === "anthropic" ? costMicros(usedModel, usage) : 0;
    const latency = Date.now() - started;
    const notes = [...(out.notes ?? [])];
    if (cfg.provider === "anthropic" && !priceFor(usedModel).known && (usage.input || usage.output)) notes.push(`No price listed for ${usedModel}; costed at the highest listed rate.`);
    const runId = id("air");
    await db.run(
      "INSERT INTO ai_runs (id, task, prompt_version, provider, model, status, input_tokens, output_tokens, cost_micros, latency_ms, attempts, input_digest, output, error, company_id, opportunity_id, project_id, subject_kind, subject_id, is_test, created_by, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
      [
        runId,
        prompt.task,
        ref,
        cfg.provider,
        usedModel,
        status,
        usage.input + (usage.cacheRead ?? 0) + (usage.cacheWrite ?? 0),
        usage.output,
        cost,
        latency,
        out.attempts ?? (status === "unavailable" || status === "budget_blocked" ? 0 : 1),
        inputDigest,
        out.output != null ? JSON.stringify({ data: out.output, notes }) : notes.length ? JSON.stringify({ data: null, notes }) : null,
        out.error ? out.error.slice(0, 500) : null,
        subject.companyId ?? null,
        subject.opportunityId ?? null,
        subject.projectId ?? null,
        subject.kind ?? null,
        subject.id ?? null,
        base.isTest ? 1 : 0,
        actor.kind === "staff" ? actor.id : null,
        now(),
      ],
    );
    const flagged = await classify(db, "ai_runs", runId, { companyId: subject.companyId, opportunityId: subject.opportunityId, projectId: subject.projectId, proposalId: subject.proposalId, inquiryId: subject.inquiryId });
    return { ...base, model: usedModel, runId, status, output: status === "ok" ? (out.output ?? null) : null, error: out.error ?? null, notes, costMicros: cost, latencyMs: latency, isTest: base.isTest || flagged };
  };

  if (cfg.provider === "none") return finish("unavailable", { error: cfg.reason });

  let user: string;
  try {
    user = prompt.render(input);
  } catch (e) {
    return finish("failed", { error: `Could not prepare the input: ${e instanceof Error ? e.message : String(e)}`, attempts: 0 });
  }
  const system = `${prompt.system}\n\n${DATA_RULES}`;

  let raw: unknown;
  let usage: Usage = { input: 0, output: 0 };
  let attempts = 1;
  let usedModel = model;
  const preNotes: string[] = [];
  if (cfg.provider === "test") {
    raw = prompt.fixture(input);
    // Deterministic, nominal token counts so the ledger shows the shape of a run. Test runs cost nothing.
    usage = { input: Math.ceil((system.length + user.length) / 4), output: Math.ceil(JSON.stringify(raw).length / 4) };
  } else {
    // Every attempt could be billed at worst, so the reservation covers all of them.
    const worst = worstCaseMicros(model, system.length + user.length, prompt.maxTokens);
    const held = await reserveBudget(db, worst * MAX_ATTEMPTS, cfg.budgetMicros);
    if (!held) {
      const spent = await monthSpendMicros(db);
      return finish("budget_blocked", { error: `Monthly AI budget reached: ${(spent / 1e6).toFixed(2)} of ${(cfg.budgetMicros / 1e6).toFixed(2)} USD recorded, with calls in flight; this call could cost up to ${((worst * MAX_ATTEMPTS) / 1e6).toFixed(2)} USD.` });
    }
    // An unexpected throw leaves the whole reservation held (never under-counts).
    const r = await callAnthropic({ model, system, user, schema: prompt.schema, maxTokens: prompt.maxTokens, effort: prompt.effort, deadlineMs: prompt.timeoutMs }, process.env.ANTHROPIC_API_KEY!.trim());
    usage = r.usage;
    attempts = r.attempts;
    usedModel = r.model;
    const uncertain = r.uncertain ?? 0;
    await settleBudget(db, held, costMicros(usedModel, usage) + uncertain * worst);
    const heldNotes = uncertain ? [`${uncertain} attempt(s) ended without a response; up to ${((uncertain * worst) / 1e6).toFixed(2)} USD is held against the budget in case the provider billed them.`] : [];
    if ("status" in r) return finish(r.status, { error: r.error, usage, attempts, model: usedModel, notes: heldNotes });
    raw = r.json;
    preNotes.push(...heldNotes);
  }

  const v = validate<O>(prompt.schema, raw);
  if ("errors" in v) return finish("invalid_output", { error: `Output failed the schema: ${v.errors.slice(0, 5).join("; ")}`, usage, attempts, model: usedModel, notes: preNotes });
  let output = v.value;
  const notes = [...preNotes, ...(v.trimmed.length ? [`Trimmed to length limits: ${v.trimmed.slice(0, 6).join(", ")}`] : [])];
  if (prompt.normalize) {
    const n = prompt.normalize(output, input);
    output = n.output;
    notes.push(...n.notes);
  }
  const problems = [...contentProblems(output, { promisesAllowedAt: prompt.promisesAllowedAt }), ...(prompt.check?.(output, input) ?? [])];
  if (problems.length) return finish("invalid_output", { error: `Output failed content checks: ${problems.slice(0, 5).join("; ")}`, usage, attempts, model: usedModel, notes });
  return finish("ok", { output, usage, attempts, model: usedModel, notes });
}

/** The stored output of a run, if it succeeded. */
export async function runOutput<O>(db: Db, runId: string): Promise<{ task: string; status: string; output: O | null; isTest: boolean; provider: string } | null> {
  const r = await db.get<{ task: string; status: string; output: string | null; is_test: number | string; provider: string }>("SELECT task, status, output, is_test, provider FROM ai_runs WHERE id = ?", [runId]);
  if (!r) return null;
  let output: O | null = null;
  try {
    output = r.output ? ((JSON.parse(r.output) as { data: O | null }).data ?? null) : null;
  } catch {}
  return { task: r.task, status: r.status, output, isTest: Number(r.is_test) === 1, provider: r.provider };
}
