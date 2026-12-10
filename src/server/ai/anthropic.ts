import { toProviderSchema } from "./schema";
import type { ProviderCall, ProviderResult } from "./types";
import type { Usage } from "./pricing";

/**
 * Anthropic Messages API over fetch (no SDK dependency).
 *
 *   POST https://api.anthropic.com/v1/messages
 *   x-api-key: ANTHROPIC_API_KEY, anthropic-version: 2023-06-01
 *
 * Structured output through `output_config.format` (JSON schema); no tools
 * are declared, so the model cannot act — it can only answer. Thinking is
 * left at the model default; depth is set with `output_config.effort`.
 *
 * Reliability: one AbortController deadline for the whole call; up to three
 * attempts, retried only on 408/409/429/5xx/529 and network errors, with
 * exponential backoff (honouring retry-after, capped). 4xx other than those
 * are not retried. The endpoint is fixed: ANTHROPIC_BASE_URL is ignored.
 */
export const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";
export const ANTHROPIC_VERSION = "2023-06-01";
export const MAX_ATTEMPTS = 3;

type Deps = { fetch: typeof fetch; sleep: (ms: number) => Promise<void> };
const realDeps = (): Deps => ({ fetch: (u, init) => fetch(u, init), sleep: (ms) => new Promise((r) => setTimeout(r, ms)) });
const g = globalThis as unknown as { __asxAiDeps?: Partial<Deps> };

/** Tests only: replace fetch/sleep. Pass null to restore. */
export function setAnthropicTestDeps(d: Partial<Deps> | null) {
  g.__asxAiDeps = d ?? undefined;
}
const deps = (): Deps => ({ ...realDeps(), ...(g.__asxAiDeps ?? {}) });

const RETRYABLE = new Set([408, 409, 429, 500, 502, 503, 504, 529]);

type ApiResponse = {
  content?: { type: string; text?: string }[];
  stop_reason?: string;
  stop_details?: { category?: string | null; explanation?: string | null } | null;
  usage?: { input_tokens?: number; output_tokens?: number; cache_read_input_tokens?: number; cache_creation_input_tokens?: number };
  model?: string;
  error?: { type?: string; message?: string };
};

const toUsage = (u: ApiResponse["usage"]): Usage => ({ input: u?.input_tokens ?? 0, output: u?.output_tokens ?? 0, cacheRead: u?.cache_read_input_tokens ?? 0, cacheWrite: u?.cache_creation_input_tokens ?? 0 });
const addUsage = (a: Usage, b: Usage): Usage => ({ input: a.input + b.input, output: a.output + b.output, cacheRead: (a.cacheRead ?? 0) + (b.cacheRead ?? 0), cacheWrite: (a.cacheWrite ?? 0) + (b.cacheWrite ?? 0) });

/** Never let a credential reach a stored error message. */
const scrub = (s: string) => s.replace(/sk-ant-[A-Za-z0-9_-]+/g, "[redacted]").slice(0, 400);

export function buildRequest(call: ProviderCall) {
  return {
    model: call.model,
    max_tokens: call.maxTokens,
    system: call.system,
    messages: [{ role: "user", content: call.user }],
    output_config: { effort: call.effort, format: { type: "json_schema", schema: toProviderSchema(call.schema) } },
  };
}

export async function callAnthropic(call: ProviderCall, apiKey: string): Promise<ProviderResult> {
  const d = deps();
  const started = Date.now();
  const body = JSON.stringify(buildRequest(call));
  let usage: Usage = { input: 0, output: 0 };
  let lastError = "No attempt was made.";
  let attempts = 0;
  let uncertain = 0;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const remaining = call.deadlineMs - (Date.now() - started);
    if (remaining <= 250) {
      lastError = `Timed out after ${attempts} attempt(s).`;
      break;
    }
    attempts = attempt;
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), remaining);
    let res: Response;
    try {
      res = await d.fetch(ANTHROPIC_URL, {
        method: "POST",
        headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": ANTHROPIC_VERSION },
        body,
        signal: ctl.signal,
        cache: "no-store",
      });
    } catch (e) {
      clearTimeout(timer);
      uncertain++;
      lastError = ctl.signal.aborted ? "The provider did not answer before the deadline." : `Network error: ${scrub(e instanceof Error ? e.message : String(e))}`;
      if (ctl.signal.aborted) break;
      await d.sleep(backoff(attempt, null));
      continue;
    }
    clearTimeout(timer);
    let data: ApiResponse = {};
    const text = await res.text().catch(() => "");
    try {
      data = text ? (JSON.parse(text) as ApiResponse) : {};
    } catch {
      data = {};
    }
    if (!res.ok) {
      lastError = `Provider answered ${res.status}${data.error?.type ? ` (${data.error.type})` : ""}${data.error?.message ? `: ${scrub(data.error.message)}` : ""}`;
      if (RETRYABLE.has(res.status) && attempt < MAX_ATTEMPTS) {
        await d.sleep(backoff(attempt, res.headers.get("retry-after")));
        continue;
      }
      return { ok: false, status: "failed", error: lastError, usage, attempts, model: call.model, uncertain };
    }
    usage = addUsage(usage, toUsage(data.usage));
    const model = data.model || call.model;
    if (data.stop_reason === "refusal") {
      const why = [data.stop_details?.category, data.stop_details?.explanation].filter(Boolean).join(": ");
      return { ok: false, status: "refused", error: `The model declined${why ? ` (${scrub(why)})` : ""}.`, usage, attempts, model, uncertain };
    }
    if (data.stop_reason === "max_tokens") return { ok: false, status: "invalid_output", error: "The output was cut off at the token limit.", usage, attempts, model, uncertain };
    const out = (data.content ?? []).filter((b) => b.type === "text" && typeof b.text === "string").map((b) => b.text).join("");
    try {
      return { ok: true, json: JSON.parse(out), usage, attempts, model, uncertain };
    } catch {
      return { ok: false, status: "invalid_output", error: "The output was not valid JSON.", usage, attempts, model, uncertain };
    }
  }
  return { ok: false, status: "failed", error: lastError, usage, attempts, model: call.model, uncertain };
}

function backoff(attempt: number, retryAfter: string | null) {
  const ra = retryAfter ? Number(retryAfter) : NaN;
  if (Number.isFinite(ra) && ra >= 0) return Math.min(ra * 1000, 10_000);
  return Math.min(500 * 2 ** (attempt - 1), 4000) + Math.floor(Math.random() * 200);
}
