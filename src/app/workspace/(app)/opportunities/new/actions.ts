"use server";

import { redirect } from "next/navigation";
import { requireDb } from "@/server/db";
import { createProspect } from "@/server/crm";
import { PATHS } from "@/server/lifecycle";
import type { EngagementType } from "@/server/lifecycle";
import type { ActionResult } from "@/components/workspace/forms";
import { errorMessage, staffFor, textField } from "@/components/workspace/crm/server";

export async function createProspectAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const who = await staffFor("crm.write");
  if (!who.staff) return { ok: false, error: who.error };
  let target = "";
  try {
    const engagement = String(form.get("engagementType") ?? "general") as EngagementType;
    const source = String(form.get("source") ?? "research");
    if (!PATHS[engagement]) return { ok: false, error: "Choose an engagement type." };
    if (!["research", "referral", "direct"].includes(source)) return { ok: false, error: "Choose a source." };
    const r = await createProspect(await requireDb(), who.staff, {
      company: textField(form, "company", { label: "Company", max: 160, required: true }) ?? "",
      website: textField(form, "website", { label: "Website", max: 300 }),
      contactName: textField(form, "contactName", { label: "Contact name", max: 120 }),
      contactEmail: textField(form, "contactEmail", { label: "Contact email", max: 200 }),
      contactRole: textField(form, "contactRole", { label: "Role", max: 120 }),
      engagementType: engagement,
      source: source as "research" | "referral" | "direct",
      summary: textField(form, "summary", { label: "Why this business", max: 600, required: true }) ?? "",
      evidence: textField(form, "evidence", { label: "Public evidence", max: 8000 }),
      outreachDraft: textField(form, "outreachDraft", { label: "Outreach draft", max: 8000 }),
      isTest: form.get("isTest") === "on",
    });
    target = `/workspace/opportunities/${r.opportunityId}${r.existing ? "?existing=1" : ""}`;
  } catch (e) {
    return { ok: false, error: errorMessage(e) };
  }
  redirect(target);
}
