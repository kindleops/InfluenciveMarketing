"use server";

import { revalidatePath } from "next/cache";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { integrationHealth, probeIntegration, type IntegrationKey } from "@/server/config";
import type { ActionResult } from "@/components/workspace/forms";

/** Runs the read-only live check for one integration (no messages, charges or writes). */
export async function runCheckAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("integrations.read");
  const db = await requireDb();
  const key = String(form.get("key") ?? "");
  // Only integrations that declare a probe may be checked.
  const { integrations } = await integrationHealth(db, staff);
  const target = integrations.find((i) => i.key === key && i.probe);
  if (!target) return { error: "There is no live check for that integration." };
  const r = await probeIntegration(db, staff, target.key as IntegrationKey);
  revalidatePath("/workspace/integrations");
  return r.ok ? { ok: true, message: `Check passed: ${r.detail}` } : { error: `Check failed: ${r.detail}` };
}
