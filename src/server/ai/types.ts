import type { Schema } from "./schema";
import type { Tier } from "./config";
import type { Usage } from "./pricing";

/**
 * A versioned prompt. `id@version` is stored on every run, so a change to the
 * wording or the schema is a new version and old outputs stay explainable.
 *
 * The model is given no tools: it can only return JSON matching `schema`.
 * Its output is a proposal for a person to review — nothing it returns
 * moves a stage, sends a message or changes a price.
 */
export type PromptDef<I, O> = {
  id: string;
  version: number;
  task: string;
  title: string;
  /** What the output is used for, shown on the intelligence overview. */
  purpose: string;
  tier: Tier;
  /** Optional model for this prompt only (e.g. CONSULTANT_MODEL). Used only when it is in the pricing table, so its cost is always known; otherwise the tier's model runs. */
  model?: string;
  effort: "low" | "medium" | "high";
  maxTokens: number;
  timeoutMs: number;
  system: string;
  schema: Schema;
  /** The user turn. Untrusted text goes inside data blocks (see untrusted.ts). */
  render: (input: I) => string;
  /** Semantic checks after schema validation; any problem makes the run invalid_output. */
  check?: (output: O, input: I) => string[];
  /** Deterministic clean-up after validation (e.g. drop edges to unknown nodes). Returns notes for the ledger. */
  normalize?: (output: O, input: I) => { output: O; notes: string[] };
  /** Paths (JSON-path style, e.g. ^\$\.exclusions) where naming a guarantee is allowed because it is a refusal. */
  promisesAllowedAt?: RegExp;
  /** Deterministic output of the test provider. Must satisfy schema and check. */
  fixture: (input: I) => O;
};

export const promptRef = (p: { id: string; version: number }) => `${p.id}@${p.version}`;

export type ProviderCall = {
  model: string;
  system: string;
  user: string;
  schema: Schema;
  maxTokens: number;
  effort: "low" | "medium" | "high";
  /** Wall-clock budget for the whole call, retries included. */
  deadlineMs: number;
};

export type ProviderResult =
  /** uncertain: attempts that ended without a response (network error, deadline); the provider may have billed them. */
  | { ok: true; json: unknown; usage: Usage; attempts: number; model: string; uncertain?: number }
  | { ok: false; status: "refused" | "failed" | "invalid_output"; error: string; usage: Usage; attempts: number; model: string; uncertain?: number };
