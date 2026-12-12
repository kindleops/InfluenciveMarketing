/**
 * Margin policy: two founder-set values, never one.
 *
 *   minimum gross margin (floor)   the lowest margin any quote may carry
 *                                  without a recorded founder exception.
 *   target gross margin            what pricing aims for.
 *
 * This file is in a PUBLIC repository, so it holds no values: both live in
 * `commercial_settings` and are "not set" until a founder enters them.
 */
import type { Db } from "../db";
import { now } from "../db";
import type { Actor } from "../auth/users";
import { Forbidden } from "../auth/roles";
import { record } from "../activity";

export type MarginPolicy = { minimumPct: number | null; targetPct: number | null };
export const MARGIN_KEYS = { minimumPct: "margin_minimum_pct", targetPct: "margin_target_pct" } as const;
export const MARGIN_LABEL = { minimumPct: "Minimum gross margin (floor)", targetPct: "Target gross margin" } as const;
export const MARGIN_HELP = {
  minimumPct: "The lowest margin any quote may carry without a recorded founder exception.",
  targetPct: "The margin pricing aims for.",
} as const;

/* ---- Pure rules ------------------------------------------------------------------- */

const inRange = (v: number) => Number.isFinite(v) && v > 0 && v < 100;

/** Problems with a policy as a whole. Each value is a percentage strictly between 0 and 100; the floor never exceeds the target. */
export function marginPolicyProblems(p: MarginPolicy): string[] {
  const out: string[] = [];
  if (p.minimumPct != null && !inRange(p.minimumPct)) out.push(`${MARGIN_LABEL.minimumPct} must be a percentage above 0 and below 100.`);
  if (p.targetPct != null && !inRange(p.targetPct)) out.push(`${MARGIN_LABEL.targetPct} must be a percentage above 0 and below 100.`);
  if (p.minimumPct != null && p.targetPct != null && inRange(p.minimumPct) && inRange(p.targetPct) && p.minimumPct > p.targetPct)
    out.push("The minimum gross margin (floor) cannot be above the target gross margin.");
  return out;
}

/**
 * Gross margin in percent, one decimal, rounded DOWN so a margin just under the
 * floor (54.96 against 55) is never rounded up past it. Null when there is
 * nothing to divide by.
 */
export function grossMarginPct(totalCents: number, costCents: number): number | null {
  if (!(totalCents > 0)) return null;
  return Math.floor(((totalCents - costCents) / totalCents) * 1000 + 1e-9) / 10;
}

/**
 * Where a margin sits against the policy.
 *   below_floor   under the minimum (flagged; blocks a quote without an exception)
 *   below_target  at or above the floor, under the target (a warning)
 *   on_target     at or above the target
 *   above_floor   at or above the floor while no target is set
 *   policy_not_set neither value is set: nothing to compare with
 */
export type MarginBand = "below_floor" | "below_target" | "on_target" | "above_floor" | "policy_not_set";

export function marginBand(pct: number, p: MarginPolicy): MarginBand {
  if (p.minimumPct == null && p.targetPct == null) return "policy_not_set";
  if (p.minimumPct != null && pct < p.minimumPct) return "below_floor";
  if (p.targetPct != null) return pct < p.targetPct ? "below_target" : "on_target";
  return "above_floor";
}

/** The revenue center's reading of measured gross margin. "not_measured" stays as is. */
export function classifyMeasuredMargin(measuredPct: number | null, p: MarginPolicy): MarginBand | "not_measured" {
  return measuredPct == null ? "not_measured" : marginBand(measuredPct, p);
}

export const BAND_LABEL: Record<MarginBand | "not_measured" | "not_checked", string> = {
  below_floor: "Below the minimum gross margin (floor)",
  below_target: "Below target",
  on_target: "On target",
  above_floor: "Above the floor (no target set)",
  policy_not_set: "Margin policy not set",
  not_measured: "Not measured",
  not_checked: "Margin not checked",
};

export type MarginException = { reason: string; by: string | null; at: string | null; totalCents: number; costCents: number };

export type ProposalMarginCheck = {
  status: MarginBand | "not_checked";
  totalCents: number;
  costCents: number | null;
  marginPct: number | null;
  policy: MarginPolicy;
  /** A founder exception that still matches this total and cost. */
  exception: MarginException | null;
  /** True when issuing must stop: below the floor with no matching exception. */
  blocked: boolean;
  message: string;
};

/**
 * The check a proposal passes before it is approved or shared. It uses the
 * final total (after any line-level reduction), so a discount is covered.
 * An exception counts only while the total and cost it was recorded
 * against are unchanged.
 */
export function checkProposalMargin(input: { totalCents: number; costCents: number | null; policy: MarginPolicy; exception: MarginException | null }): ProposalMarginCheck {
  const { totalCents, costCents, policy } = input;
  const exception = input.exception && costCents != null && input.exception.totalCents === totalCents && input.exception.costCents === costCents ? input.exception : null;
  const base = { totalCents, costCents, policy, exception };
  if (costCents == null) return { ...base, status: "not_checked", marginPct: null, blocked: false, message: "Margin not checked: no estimated delivery cost is entered." };
  const pct = grossMarginPct(totalCents, costCents);
  if (pct == null && costCents === 0) return { ...base, status: "not_checked", marginPct: null, blocked: false, message: "Margin not checked: nothing is priced yet." };
  // Nothing priced but a cost to deliver: no revenue covers it, so it sits below any value set.
  const status: MarginBand = pct == null ? marginBand(-Infinity, policy) : marginBand(pct, policy);
  if (status === "policy_not_set") return { ...base, status, marginPct: pct, blocked: false, message: "Margin policy not set: a founder sets the minimum and target gross margin on the Commercial model." };
  if (status === "below_floor")
    return exception
      ? { ...base, status, marginPct: pct, blocked: false, message: "Below the minimum gross margin (floor), allowed by a recorded founder exception." }
      : { ...base, status, marginPct: pct, blocked: true, message: "Below the minimum gross margin (floor). It cannot be approved or shared until the price or cost changes, or a founder records a margin exception." };
  if (status === "below_target") return { ...base, status, marginPct: pct, blocked: false, message: "Above the floor but below the target gross margin." };
  return { ...base, status, marginPct: pct, blocked: false, message: status === "on_target" ? "At or above the target gross margin." : "At or above the minimum gross margin (floor); no target is set." };
}

/* ---- Stored policy ------------------------------------------------------------------ */

async function readPct(db: Db, key: string): Promise<number | null> {
  const r = await db.get<{ value: string }>("SELECT value FROM commercial_settings WHERE key = ?", [key]);
  if (!r) return null;
  try {
    const v = JSON.parse(r.value) as unknown;
    return typeof v === "number" && Number.isFinite(v) ? v : null;
  } catch {
    return null;
  }
}

export async function getMarginPolicy(db: Db): Promise<MarginPolicy> {
  return { minimumPct: await readPct(db, MARGIN_KEYS.minimumPct), targetPct: await readPct(db, MARGIN_KEYS.targetPct) };
}

const show = (v: number | null) => (v == null ? "not set" : `${v}%`);

/**
 * Founder only. Each value left undefined keeps its current setting; the
 * resulting pair is validated as a whole. Every change is on the timeline
 * with its old and new value.
 */
export async function setMarginPolicy(db: Db, actor: Actor, input: { minimumPct?: number; targetPct?: number }) {
  if (actor.kind !== "staff" || actor.role !== "founder") throw new Forbidden("The margin policy is a founder decision.");
  for (const v of [input.minimumPct, input.targetPct]) if (v !== undefined && (typeof v !== "number" || !Number.isFinite(v))) throw new Error("Enter each margin as a number.");
  const round = (v: number) => Math.round(v * 100) / 100;
  return db.tx(async (tx) => {
    const before = await getMarginPolicy(tx);
    const after: MarginPolicy = {
      minimumPct: input.minimumPct === undefined ? before.minimumPct : round(input.minimumPct),
      targetPct: input.targetPct === undefined ? before.targetPct : round(input.targetPct),
    };
    const problems = marginPolicyProblems(after);
    if (problems.length) throw new Error(problems.join(" "));
    const changed = (["minimumPct", "targetPct"] as const).filter((k) => after[k] !== before[k]);
    if (!changed.length) return { changed: false as const, policy: after };
    const t = now();
    for (const k of changed) {
      const key = MARGIN_KEYS[k];
      const exists = await tx.get<{ key: string }>("SELECT key FROM commercial_settings WHERE key = ?", [key]);
      if (exists) await tx.run("UPDATE commercial_settings SET value = ?, updated_by = ?, updated_at = ? WHERE key = ?", [JSON.stringify(after[k]), actor.id, t, key]);
      else await tx.run("INSERT INTO commercial_settings (key, value, updated_by, updated_at) VALUES (?,?,?,?)", [key, JSON.stringify(after[k]), actor.id, t]);
    }
    await record(tx, actor, {
      kind: "commercial.margin_policy_set",
      summary: changed.map((k) => `${MARGIN_LABEL[k]}: ${show(before[k])} → ${show(after[k])}`).join("; ") + ".",
      detail: Object.fromEntries(changed.map((k) => [MARGIN_KEYS[k], { from: before[k], to: after[k] }])),
      entity: { kind: "margin_policy", id: "margin" },
    });
    return { changed: true as const, policy: after };
  });
}
