"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { drainAll } from "@/server/handlers";
import { createInvoice, issueInvoice, recordPayment } from "@/server/billing";
import type { ActionResult } from "@/components/workspace/forms";
import { denied, dollarsToCents, Invalid, optionalDate, optionalRecordId, problem, recordId, text } from "@/components/workspace/delivery/parse";

/**
 * Billing actions. Nothing here moves money: invoices are records the
 * studio issues through its own accounting, and payments are recorded with
 * a reference. Issuing and recording payments are policy-gated in the
 * domain; a refusal comes back with the policy's reason.
 */

const refresh = (projectId?: string | null) => {
  revalidatePath("/workspace/billing");
  if (projectId) revalidatePath(`/workspace/projects/${projectId}`);
};

export async function createInvoiceAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("invoice.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const companyId = recordId(form, "companyId", "co");
    const projectId = optionalRecordId(form, "projectId", "prj");
    const description = text(form, "description", { max: 300, required: "Describe what the invoice is for." });
    const amountCents = dollarsToCents(form, "amount");
    const dueAt = optionalDate(form, "dueAt");
    const db = await requireDb();
    if (projectId) {
      const p = await db.get<{ company_id: string }>("SELECT company_id FROM projects WHERE id = ?", [projectId]);
      if (!p || p.company_id !== companyId) throw new Invalid("That project belongs to a different client.");
    }
    await createInvoice(db, staff, { companyId, projectId, description, amountCents, dueAt });
    refresh(projectId);
    return { ok: true, message: "Draft invoice recorded. Issue it when it has been sent through your accounting system." };
  } catch (e) {
    return problem(e);
  }
}

export async function issueInvoiceAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("invoice.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const invoiceId = recordId(form, "invoiceId", "inv");
    const db = await requireDb();
    await issueInvoice(db, staff, invoiceId);
    after(() => drainAll(db));
    const inv = await db.get<{ project_id: string | null }>("SELECT project_id FROM invoices WHERE id = ?", [invoiceId]);
    refresh(inv?.project_id);
    return { ok: true, message: "Marked issued. Nothing was sent or charged by this system." };
  } catch (e) {
    return problem(e);
  }
}

export async function recordPaymentAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("invoice.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const invoiceId = recordId(form, "invoiceId", "inv");
    const reference = text(form, "reference", { max: 80, required: "Add the payment reference from your bank or accounting system." });
    const db = await requireDb();
    await recordPayment(db, staff, invoiceId, reference);
    after(() => drainAll(db));
    const inv = await db.get<{ project_id: string | null }>("SELECT project_id FROM invoices WHERE id = ?", [invoiceId]);
    refresh(inv?.project_id);
    return { ok: true, message: "Payment recorded. Collected revenue now includes it." };
  } catch (e) {
    return problem(e);
  }
}
