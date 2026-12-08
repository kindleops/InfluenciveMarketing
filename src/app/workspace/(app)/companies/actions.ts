"use server";

import { revalidatePath } from "next/cache";
import { requireDb } from "@/server/db";
import { updateCompany } from "@/server/crm";
import type { CompanyRow } from "@/server/crm";
import { companySizes } from "@/content/intake";
import type { ActionResult } from "@/components/workspace/forms";
import { errorMessage, idField, InputError, staffFor, textField } from "@/components/workspace/crm/server";

const SIZE_IDS = companySizes.map((s) => s.id as string);

/** Edit a company's profile. Only fields that changed are sent, so the timeline stays readable. */
export async function updateCompanyAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("crm.write");
  if (!staff) return { error };
  let companyId: string;
  let changed = 0;
  try {
    companyId = idField(form, "companyId", "co");
    const db = await requireDb();
    const c = await db.get<CompanyRow>("SELECT * FROM companies WHERE id = ?", [companyId]);
    if (!c) throw new InputError("Company not found.");
    const name = textField(form, "name", { label: "Name", max: 200, required: true })!;
    const website = textField(form, "website", { label: "Website", max: 300 });
    if (website) {
      try {
        const u = new URL(/^https?:\/\//i.test(website) ? website : `https://${website}`);
        if (!/^https?:$/.test(u.protocol) || !u.hostname.includes(".")) throw new Error();
      } catch {
        throw new InputError("Website: enter a valid web address, e.g. example.com.");
      }
    }
    const industry = textField(form, "industry", { label: "Industry", max: 120 });
    const business_model = textField(form, "businessModel", { label: "Business model", max: 200 });
    const size_band = textField(form, "sizeBand", { label: "Size", max: 20 });
    if (size_band && !SIZE_IDS.includes(size_band)) throw new InputError("Choose a valid company size.");

    const patch: Parameters<typeof updateCompany>[3] = {};
    if (name !== c.name) patch.name = name;
    if (website !== (c.website ?? null)) patch.website = website;
    if (industry !== (c.industry ?? null)) patch.industry = industry;
    if (business_model !== (c.business_model ?? null)) patch.business_model = business_model;
    if (size_band !== (c.size_band ?? null)) patch.size_band = size_band;
    changed = Object.keys(patch).length;
    if (changed) await updateCompany(db, staff, companyId, patch);
  } catch (e) {
    return { error: errorMessage(e) };
  }
  revalidatePath(`/workspace/companies/${companyId}`);
  revalidatePath("/workspace/companies");
  return { ok: true, message: changed ? "Saved." : "No changes to save." };
}
