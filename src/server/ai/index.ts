import type { Db } from "../db";
import { aiConfig } from "./config";

export { aiConfig, aiAvailable, aiProviderName } from "./config";
export type { AiConfig, ProviderName, Tier } from "./config";
export { runTask, runOutput, monthSpendMicros } from "./run";
export type { RunOutcome, RunStatus, Subject } from "./run";
export { formatUsd, costMicros, PRICING } from "./pricing";

/**
 * Provider status for any staff screen, without exposing configuration
 * values: what is configured, and whether a live check has succeeded
 * (checks are run from Settings → Integrations by leadership).
 */
export type AiStatus = { provider: "anthropic" | "test" | "none"; state: "connected" | "awaiting_verification" | "degraded" | "test" | "missing"; label: string; detail: string; models: { fast: string; reasoning: string }; lastCheck: { status: string; at: string; detail: string | null } | null };

export async function aiStatus(db: Db | null): Promise<AiStatus> {
  const cfg = aiConfig();
  const c = db ? await db.get<{ status: string; detail: string | null; checked_at: string }>("SELECT status, detail, checked_at FROM integration_checks WHERE integration = 'ai'") : undefined;
  const lastCheck = c ? { status: c.status, at: c.checked_at, detail: c.detail } : null;
  if (cfg.provider === "none") return { provider: "none", state: "missing", label: "Not configured", detail: cfg.reason, models: cfg.models, lastCheck };
  if (cfg.provider === "test") return { provider: "test", state: "test", label: "Test provider", detail: cfg.reason, models: cfg.models, lastCheck };
  const state = !c ? "awaiting_verification" : c.status === "ok" ? "connected" : "degraded";
  return { provider: "anthropic", state, label: state === "connected" ? "Connected" : state === "degraded" ? "Degraded" : "Awaiting verification", detail: state === "connected" ? "Anthropic API; the last live check succeeded." : state === "degraded" ? `The last live check failed${c?.detail ? `: ${c.detail}` : "."}` : "Key present; no live check has been recorded yet.", models: cfg.models, lastCheck };
}
