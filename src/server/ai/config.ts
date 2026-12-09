/**
 * AI configuration, read from the variables declared in src/server/config.ts
 * (AI_PROVIDER, ANTHROPIC_API_KEY, AI_MODEL_FAST, AI_MODEL_REASONING,
 * AI_MONTHLY_BUDGET_USD, AI_PUBLIC_DAILY_LIMIT). Values are never returned
 * to callers that render them — only whether a key is present.
 *
 * ANTHROPIC_BASE_URL is deliberately ignored: requests always go to the
 * public Anthropic API.
 */
import { isProductionDeployment } from "../env-guard";
export type ProviderName = "anthropic" | "test" | "none";
export type Tier = "fast" | "reasoning";

export type AiConfig = {
  /** What is configured. */
  requested: ProviderName;
  /** What will actually run ("anthropic" without a key becomes "none"). */
  provider: ProviderName;
  reason: string;
  models: Record<Tier, string>;
  budgetMicros: number;
  publicDailyLimit: number;
  keyPresent: boolean;
};

export const DEFAULT_MODELS: Record<Tier, string> = { fast: "claude-haiku-5-5", reasoning: "claude-sonnet-5-5" };

const env = (k: string) => process.env[k]?.trim() || "";

export function aiConfig(): AiConfig {
  const key = env("ANTHROPIC_API_KEY");
  // The deterministic test provider is never served by a production deployment.
  const raw = env("AI_PROVIDER") === "test" && isProductionDeployment() ? "" : env("AI_PROVIDER");
  const requested: ProviderName = raw === "anthropic" || raw === "test" || raw === "none" ? raw : key ? "anthropic" : "none";
  const budget = Number(env("AI_MONTHLY_BUDGET_USD") || "25");
  const daily = Number(env("AI_PUBLIC_DAILY_LIMIT") || "100");
  let provider = requested;
  let reason: string;
  if (requested === "anthropic" && !key) {
    provider = "none";
    reason = "AI_PROVIDER is anthropic but ANTHROPIC_API_KEY is not set.";
  } else if (requested === "anthropic") reason = "Anthropic API.";
  else if (requested === "test") reason = "Deterministic test provider: fixed fixture output, labelled as test, never presented as AI analysis.";
  else reason = "No AI provider configured. Rules-based features only.";
  return {
    requested,
    provider,
    reason,
    models: { fast: env("AI_MODEL_FAST") || DEFAULT_MODELS.fast, reasoning: env("AI_MODEL_REASONING") || DEFAULT_MODELS.reasoning },
    budgetMicros: Number.isFinite(budget) && budget >= 0 ? Math.round(budget * 1_000_000) : 25_000_000,
    publicDailyLimit: Number.isFinite(daily) && daily >= 0 ? Math.floor(daily) : 100,
    keyPresent: Boolean(key),
  };
}

/** True when model calls (real or test) can run. */
export const aiAvailable = () => aiConfig().provider !== "none";

/** The provider that will actually run: "anthropic" (with a key), "test" or "none". No integrations.read needed. */
export const aiProviderName = (): ProviderName => aiConfig().provider;
