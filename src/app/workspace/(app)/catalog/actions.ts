"use server";

import { revalidatePath } from "next/cache";
import { requireDb } from "@/server/db";
import { approvePolicy, approveServicePricing, createService, POLICY_KEYS, revokeServicePricing, updatePolicy, updateService } from "@/server/catalog";
import type { PolicyKey, ServiceInput } from "@/server/catalog";
import type { StaffRole } from "@/server/auth/roles";
import { ENGAGEMENT_LABEL } from "@/server/lifecycle";
import type { EngagementType } from "@/server/lifecycle";
import { MODULES } from "@/server/proposals";
import type { ModuleId } from "@/server/proposals";
import type { ActionResult } from "@/components/workspace/forms";
import { choiceField, dollarsField, errorMessage, idField, staffFor, textField } from "@/components/workspace/crm/server";

/**
 * Catalog and commercial policy. Editing needs catalog.write; approving
 * prices and policies needs founder or executive authority (checked again
 * in the domain, which states its reason when it refuses).
 */

const lines = (form: FormData, k: string) =>
  String(form.get(k) ?? "")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.replace(/^\s*(?:[-*•–]|\d+[.)])\s+/, "").trim())
    .filter(Boolean)
    .slice(0, 40)
    .map((l) => l.slice(0, 400));

const refresh = () => {
  revalidatePath("/workspace/catalog");
};

function parseService(form: FormData): ServiceInput {
  const template = textField(form, "template", { label: "Proposal module", max: 40 });
  return {
    name: textField(form, "name", { label: "Name", max: 160, required: true })!,
    pillar: choiceField(form, "pillar", ["build", "automate", "grow"] as const, "Pillar"),
    description: textField(form, "description", { label: "Description", max: 2000, required: true })!,
    engagement_type: choiceField(form, "engagementType", Object.keys(ENGAGEMENT_LABEL) as EngagementType[], "Engagement type"),
    deliverables: lines(form, "deliverables"),
    discovery: lines(form, "discovery"),
    dependencies: lines(form, "dependencies"),
    boundaries: lines(form, "boundaries"),
    pricing_method: choiceField(form, "pricingMethod", POLICY_KEYS, "Pricing model"),
    cost_notes: textField(form, "costNotes", { label: "Cost notes", max: 1000 }),
    template: template ? choiceField(form, "template", Object.keys(MODULES) as ModuleId[], "Proposal module") : null,
    approval: textField(form, "approval", { label: "Approval", max: 300 }),
    price_low_cents: dollarsField(form, "priceLow", "Low price"),
    price_high_cents: dollarsField(form, "priceHigh", "High price"),
    active: form.get("active") === "on",
    position: Math.max(0, Math.min(999, Math.round(Number(form.get("position") ?? 0)) || 0)),
  };
}

export async function saveServiceAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("catalog.write");
  if (!staff) return { error };
  let message = "Saved.";
  try {
    const input = parseService(form);
    const db = await requireDb();
    const raw = form.get("serviceId");
    if (raw) {
      const r = await updateService(db, staff, idField(form, "serviceId", "svc"), input);
      message = r.approvalCleared ? "Saved. The price changed, so its approval was cleared." : "Saved.";
    } else {
      await createService(db, staff, input);
      message = "Service added. Its pricing is unapproved until a founder or executive approves it.";
    }
  } catch (e) {
    return { error: errorMessage(e) };
  }
  refresh();
  return { ok: true, message };
}

export async function approvePricingAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("catalog.write");
  if (!staff) return { error };
  try {
    const db = await requireDb();
    const id = idField(form, "serviceId", "svc");
    if (form.get("revoke") === "1") await revokeServicePricing(db, staff, id);
    else await approveServicePricing(db, staff, id);
  } catch (e) {
    return { error: errorMessage(e) };
  }
  refresh();
  return { ok: true, message: form.get("revoke") === "1" ? "Price approval withdrawn." : "Pricing approved." };
}

const ROLES: StaffRole[] = ["operator", "sales", "engineer", "designer"];

export async function savePolicyAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("catalog.write");
  if (!staff) return { error };
  try {
    const key = choiceField(form, "key", POLICY_KEYS, "Policy") as PolicyKey;
    await updatePolicy(await requireDb(), staff, key, {
      minCents: dollarsField(form, "min", "Minimum"),
      maxCents: dollarsField(form, "max", "Maximum"),
      delegateRoles: ROLES.filter((r) => form.get(`role_${r}`) === "on"),
      delegateMaxCents: dollarsField(form, "delegateMax", "Delegated limit"),
      notes: textField(form, "notes", { label: "Notes", max: 1000 }) ?? "",
    });
  } catch (e) {
    return { error: errorMessage(e) };
  }
  refresh();
  return { ok: true, message: "Saved. The policy needs approval before it applies." };
}

export async function approvePolicyAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("catalog.write");
  if (!staff) return { error };
  try {
    await approvePolicy(await requireDb(), staff, choiceField(form, "key", POLICY_KEYS, "Policy") as PolicyKey);
  } catch (e) {
    return { error: errorMessage(e) };
  }
  refresh();
  return { ok: true, message: "Policy approved. It now applies to proposal approvals." };
}
