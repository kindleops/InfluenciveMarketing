"use server";

import { revalidatePath } from "next/cache";
import { requireDb } from "@/server/db";
import { addFindingsToBrief, draftProposalWithAi, findingsToProposal, generateBrief, saveEditedBrief } from "@/server/intelligence";
import type { RunStatus } from "@/server/ai/run";
import type { ActionResult } from "@/components/workspace/forms";
import { errorMessage, idField, InputError, staffFor, textField } from "@/components/workspace/crm/server";

/**
 * Intelligence mutations. Authorization: requireStaff via staffFor, then the
 * domain service re-checks. Nothing here moves a stage, sends anything or
 * approves a proposal: generation creates drafts for people to review.
 */

const STATUS_TEXT: Record<RunStatus, string> = {
  ok: "Done.",
  unavailable: "No AI provider is configured, so nothing was generated. The rules-based qualification still applies.",
  budget_blocked: "This month's AI budget is used up, so nothing was generated. Raise AI_MONTHLY_BUDGET_USD or wait for next month.",
  failed: "The AI provider did not answer successfully. Nothing was saved; the attempt is in the runs ledger.",
  refused: "The model declined this request. Nothing was saved; the attempt is in the runs ledger.",
  invalid_output: "The model's output failed validation, so it was not saved. The attempt is in the runs ledger.",
};

const lines = (form: FormData, name: string, label: string, max = 60) => {
  const v = textField(form, name, { label, max: 12000 }) ?? "";
  const out = v
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*[-•*]\s*/, "").trim())
    .filter(Boolean);
  if (out.length > max) throw new InputError(`${label}: at most ${max} lines.`);
  if (out.some((l) => l.length > 600)) throw new InputError(`${label}: keep each line under 600 characters.`);
  return out;
};

export async function generateBriefAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("intelligence.run");
  if (!staff) return { error };
  try {
    const oppId = idField(form, "opportunityId", "opp");
    const db = await requireDb();
    const r = await generateBrief(db, staff, oppId);
    revalidatePath(`/workspace/opportunities/${oppId}`);
    revalidatePath(`/workspace/opportunities/${oppId}/intelligence`);
    revalidatePath("/workspace/intelligence");
    if (r.outcome.status !== "ok") return { error: STATUS_TEXT[r.outcome.status] };
    return { ok: true, message: `Brief v${r.version} generated${r.outcome.provider === "test" ? " by the TEST provider (fixture, not AI analysis)" : ""}. Review it before relying on it.` };
  } catch (e) {
    return { error: errorMessage(e) };
  }
}

export async function saveBriefAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("intelligence.run");
  if (!staff) return { error };
  try {
    const oppId = idField(form, "opportunityId", "opp");
    const base = Number(form.get("baseVersion"));
    if (!Number.isInteger(base) || base < 1) throw new InputError("That brief version is not valid.");
    const db = await requireDb();
    const v = await saveEditedBrief(
      db,
      staff,
      oppId,
      base,
      {
        summary: textField(form, "summary", { label: "Summary", max: 2000, required: true })!,
        requirements: lines(form, "requirements", "Requirements"),
        challenges: lines(form, "challenges", "Challenges"),
        missing: lines(form, "missing", "Missing information"),
        questions: lines(form, "questions", "Discovery questions"),
        engineering: lines(form, "engineering", "Engineering considerations"),
        nextAction: textField(form, "nextAction", { label: "Suggested next action", max: 500, required: true })!,
        nextReason: textField(form, "nextReason", { label: "Why", max: 600 }) ?? "",
      },
      textField(form, "note", { label: "Note", max: 300 }) ?? "",
    );
    revalidatePath(`/workspace/opportunities/${oppId}/intelligence`);
    revalidatePath(`/workspace/opportunities/${oppId}`);
    return { ok: true, message: `Saved as v${v}. The earlier version is kept.` };
  } catch (e) {
    return { error: errorMessage(e) };
  }
}

export async function sendFindingsAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const dest = String(form.get("destination") ?? "");
  const { staff, error } = await staffFor(dest.startsWith("pro_") ? "proposal.write" : "intelligence.run");
  if (!staff) return { error };
  try {
    const oppId = idField(form, "opportunityId", "opp");
    const auditId = idField(form, "auditId", "aud");
    const ids = form
      .getAll("finding")
      .filter((x): x is string => typeof x === "string" && /^[a-z0-9.-]{3,60}$/.test(x))
      .slice(0, 40);
    if (!ids.length) throw new InputError("Choose at least one finding.");
    const db = await requireDb();
    if (dest === "brief") {
      const v = await addFindingsToBrief(db, staff, oppId, auditId, ids);
      revalidatePath(`/workspace/opportunities/${oppId}/intelligence`);
      return { ok: true, message: `Added to the opportunity brief (v${v}).` };
    }
    if (/^pro_[A-Za-z0-9_-]{4,64}$/.test(dest)) {
      const p = await db.get<{ opportunity_id: string }>("SELECT opportunity_id FROM proposals WHERE id = ?", [dest]);
      if (!p || p.opportunity_id !== oppId) throw new InputError("Choose a proposal for this opportunity.");
      const v = await findingsToProposal(db, staff, dest, auditId, ids);
      revalidatePath(`/workspace/proposals/${dest}`);
      return { ok: true, message: `Copied into the proposal as scope suggestions (v${v}). Review before approval.` };
    }
    throw new InputError("Choose where to send the findings.");
  } catch (e) {
    return { error: errorMessage(e) };
  }
}

export async function draftProposalAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("intelligence.run");
  if (!staff) return { error };
  try {
    const proposalId = idField(form, "proposalId", "pro");
    const db = await requireDb();
    const r = await draftProposalWithAi(db, staff, proposalId);
    revalidatePath(`/workspace/proposals/${proposalId}`);
    revalidatePath("/workspace/intelligence");
    if (r.outcome.status !== "ok") return { error: STATUS_TEXT[r.outcome.status] };
    return {
      ok: true,
      message: `Saved as v${r.version}${r.outcome.provider === "test" ? " (TEST provider fixture, not AI writing)" : ""}.${r.pricing.length ? ` ${r.pricing.length} line(s) need commercial review before approval.` : ""} Review every section.`,
    };
  } catch (e) {
    return { error: errorMessage(e) };
  }
}
