"use server";

import { revalidatePath } from "next/cache";
import { requireDb } from "@/server/db";
import { CLASSIFICATION_KEYS, type Classification, type Deliverability } from "@/server/commercial/register";
import { ROLES, type Level } from "@/server/commercial/authority";
import { activateGrant, approveBand, approveGrant, COST_LABEL, recordCost, saveBand, setSetting, specifyGrant, suspendGrant, verifyDeliverability, verifyGrant, type CostCategory } from "@/server/commercial/state";
import { setMarginPolicy } from "@/server/commercial/margin";
import type { ActionResult } from "@/components/workspace/forms";
import { choiceField, dollarsField, errorMessage, staffFor, textField } from "@/components/workspace/crm/server";

/**
 * Commercial architecture actions. The domain re-checks every authority rule
 * (founder-only decisions, price approvers) and states its reason when it refuses.
 */
const refresh = () => {
  revalidatePath("/workspace/commercial");
  revalidatePath("/workspace/revenue");
};
const run = async (cap: Parameters<typeof staffFor>[0], fn: (staff: NonNullable<Awaited<ReturnType<typeof staffFor>>["staff"]>) => Promise<string>): Promise<ActionResult> => {
  const { staff, error } = await staffFor(cap);
  if (!staff) return { error };
  try {
    const message = await fn(staff);
    refresh();
    return { ok: true, message };
  } catch (e) {
    return { error: errorMessage(e) };
  }
};

export async function saveBandAction(_: ActionResult, form: FormData) {
  return run("catalog.write", async (staff) => {
    const key = choiceField(form, "key", CLASSIFICATION_KEYS, "Classification") as Classification;
    await saveBand(await requireDb(), staff, key, { minCents: dollarsField(form, "min", "Minimum"), maxCents: dollarsField(form, "max", "Maximum"), notes: textField(form, "notes", { label: "Notes", max: 1000 }) ?? "" });
    return "Saved. The band needs approval before anyone may quote from it.";
  });
}

export async function approveBandAction(_: ActionResult, form: FormData) {
  return run("catalog.write", async (staff) => {
    await approveBand(await requireDb(), staff, choiceField(form, "key", CLASSIFICATION_KEYS, "Classification") as Classification);
    return "Band approved.";
  });
}

export async function verifyDeliverabilityAction(_: ActionResult, form: FormData) {
  return run("catalog.write", async (staff) => {
    const key = textField(form, "key", { label: "Service", max: 60, required: true })!;
    const d = choiceField(form, "deliverability", ["ready", "conditional", "arrangement", "not_ready"] as const, "Status") as Deliverability;
    await verifyDeliverability(await requireDb(), staff, key, d, textField(form, "note", { label: "Note", max: 600 }) ?? "");
    return "Deliverability confirmed.";
  });
}

const roleKeys = ROLES.map((r) => r.key);

export async function specifyGrantAction(_: ActionResult, form: FormData) {
  return run("policy.write", async (staff) => {
    const role = choiceField(form, "role", roleKeys, "Role");
    const level = Number(choiceField(form, "level", ["0", "1", "2", "3", "4"] as const, "Level")) as Level;
    await specifyGrant(await requireDb(), staff, role, level, textField(form, "limits", { label: "Limits", max: 1000 }) ?? "");
    return "Specified. It has no effect until verified, approved, activated and an agent workforce is connected.";
  });
}

export async function verifyGrantAction(_: ActionResult, form: FormData) {
  return run("policy.write", async (staff) => {
    await verifyGrant(await requireDb(), staff, choiceField(form, "role", roleKeys, "Role"), textField(form, "evidence", { label: "Evidence", max: 2000, required: true })!, textField(form, "monitoring", { label: "Monitoring", max: 600, required: true })!);
    return "Verification recorded. A founder approves next.";
  });
}

export async function grantStepAction(_: ActionResult, form: FormData) {
  return run("policy.write", async (staff) => {
    const role = choiceField(form, "role", roleKeys, "Role");
    const step = choiceField(form, "step", ["approve", "activate", "suspend"] as const, "Step");
    const db = await requireDb();
    if (step === "approve") await approveGrant(db, staff, role);
    else if (step === "activate") await activateGrant(db, staff, role);
    else await suspendGrant(db, staff, role, textField(form, "reason", { label: "Reason", max: 600, required: true })!);
    return step === "approve" ? "Approved. Activation is a separate step." : step === "activate" ? "Activated." : "Suspended.";
  });
}

export async function recordCostAction(_: ActionResult, form: FormData) {
  return run("invoice.write", async (staff) => {
    const cents = dollarsField(form, "amount", "Amount");
    if (cents == null) throw new Error("Enter an amount.");
    await recordCost(await requireDb(), staff, {
      incurredOn: textField(form, "on", { label: "Date", max: 10, required: true })!,
      category: choiceField(form, "category", Object.keys(COST_LABEL) as CostCategory[], "Category"),
      amountCents: cents,
      channel: textField(form, "channel", { label: "Channel", max: 80 }),
      note: textField(form, "note", { label: "Note", max: 400 }),
    });
    return "Cost recorded.";
  });
}

export async function setCapacityAction(_: ActionResult, form: FormData) {
  return run("policy.write", async (staff) => {
    const v = Number(textField(form, "hours", { label: "Hours", max: 6, required: true }));
    await setSetting(await requireDb(), staff, "delivery_hours_per_week", v);
    return "Capacity saved.";
  });
}

/** Blank keeps the stored value; a number replaces it. The domain validates the pair and records old → new. */
const pctField = (form: FormData, name: string, label: string): number | undefined => {
  const v = textField(form, name, { label, max: 8 });
  if (v === null) return undefined;
  const n = Number(v.replace(/%/g, "").trim());
  if (!Number.isFinite(n)) throw new Error(`${label}: enter a percentage, for example 42.5.`);
  return n;
};

export async function setMarginPolicyAction(_: ActionResult, form: FormData) {
  return run("policy.write", async (staff) => {
    const minimumPct = pctField(form, "minimum", "Minimum gross margin (floor)");
    const targetPct = pctField(form, "target", "Target gross margin");
    if (minimumPct === undefined && targetPct === undefined) throw new Error("Enter the minimum gross margin (floor), the target gross margin, or both.");
    const r = await setMarginPolicy(await requireDb(), staff, { minimumPct, targetPct });
    return r.changed ? "Margin policy saved and recorded on the timeline." : "No change: those are the current values.";
  });
}
