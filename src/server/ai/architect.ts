import type { Db } from "../db";
import { hit } from "../ratelimit";
import { aiConfig } from "./config";
import { runTask } from "./run";
import { releasePublicSlot, takePublicSlot } from "./budget";
import { ARCHITECT_LIMITS, architectPrompt, type ArchitectInput } from "./prompts/architect";
import type { AiBlueprint, ArchitectAvailability } from "../../components/architect/blueprintModel";

/**
 * Public Project Architect 2.0. Guards, in order: provider configured,
 * per-visitor rate limit (IP hash), global daily cap (AI_PUBLIC_DAILY_LIMIT),
 * monthly budget (inside runTask). Input is length-capped before it reaches
 * the prompt. The run is recorded with no company or opportunity; when the
 * visitor sends the blueprint with an inquiry, the CRM links the run.
 */
export const PER_VISITOR = { max: 5, windowSeconds: 3600 } as const;

export function architectAvailability(): ArchitectAvailability {
  const c = aiConfig();
  if (c.provider === "anthropic") return { available: true, mode: "ai", reason: "AI-assisted planning is available." };
  if (c.provider === "test") return { available: true, mode: "test", reason: "Test provider: output is a fixed fixture, not AI analysis." };
  return { available: false, mode: "none", reason: "No AI provider is configured. The rules-based planner is available." };
}

const cap = (v: unknown, n: number) =>
  typeof v === "string"
    ? v
        // eslint-disable-next-line no-control-regex
        .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]+/g, " ")
        .trim()
        .slice(0, n)
    : "";

export function cleanArchitectInput(body: Record<string, unknown>): { input: ArchitectInput; errors: string[] } {
  const input: ArchitectInput = {
    description: cap(body.description, ARCHITECT_LIMITS.description),
    objectives: cap(body.objectives, ARCHITECT_LIMITS.objectives),
    industry: cap(body.industry, ARCHITECT_LIMITS.industry),
    size: cap(body.size, ARCHITECT_LIMITS.size),
    systems: cap(body.systems, ARCHITECT_LIMITS.systems),
  };
  const errors: string[] = [];
  if (input.description.length < 40) errors.push("description");
  return { input, errors };
}

export type PublicBlueprintResult =
  | { ok: true; blueprint: AiBlueprint; runId: string; mode: "ai" | "test"; notes: string[] }
  | { ok: false; error: "unavailable" | "rate_limited" | "daily_limit" | "budget" | "failed" | "invalid_output" | "refused"; status: number };

export async function generatePublicBlueprint(db: Db, input: ArchitectInput, meta: { ipHash: string }): Promise<PublicBlueprintResult> {
  const avail = architectAvailability();
  if (!avail.available) return { ok: false, error: "unavailable", status: 503 };
  if (!(await hit(db, `architect:${meta.ipHash}`, PER_VISITOR.max, PER_VISITOR.windowSeconds))) return { ok: false, error: "rate_limited", status: 429 };
  // Atomic: concurrent visitors cannot pass the daily cap together.
  const slot = await takePublicSlot(db, aiConfig().publicDailyLimit);
  if (!slot) return { ok: false, error: "daily_limit", status: 429 };
  let out: Awaited<ReturnType<typeof runTask<ArchitectInput, AiBlueprint>>>;
  try {
    out = await runTask(db, { kind: "public", id: null, name: "Website visitor" }, architectPrompt, input, { kind: "public", id: null });
  } catch (e) {
    await releasePublicSlot(db, slot);
    throw e;
  }
  if (out.status === "unavailable" || out.status === "budget_blocked") await releasePublicSlot(db, slot);
  if (out.status === "ok" && out.output) return { ok: true, blueprint: out.output, runId: out.runId, mode: out.provider === "test" ? "test" : "ai", notes: out.notes };
  if (out.status === "budget_blocked") return { ok: false, error: "budget", status: 503 };
  if (out.status === "unavailable") return { ok: false, error: "unavailable", status: 503 };
  return { ok: false, error: out.status === "refused" ? "refused" : out.status === "invalid_output" ? "invalid_output" : "failed", status: 502 };
}
