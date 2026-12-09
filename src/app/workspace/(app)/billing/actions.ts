"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { drainAll } from "@/server/handlers";
import { createInvoice, createMilestoneInvoice, createRetainerInvoice, issueInvoice, recordPayment, sendHostedInvoice, syncInvoice, voidInvoice } from "@/server/billing";
import type { ActionResult } from "@/components/workspace/forms";
import { denied, dollarsToCents, Invalid, optionalDate, optionalRecordId, problem, recordId, text } from "@/components/workspace/delivery/parse";

/**
 * Billing actions. Nothing here charges a card or refunds: invoices are
 * either recorded (manual) or issued as a hosted page the client pays on
 * the provider's site. Issuing, voiding and recording payments are
 * policy-gated in the domain; a refusal comes back with the policy's reason.
 */

const refresh = (projectId?: string | null) => {
  revalidatePath("/workspace/billing");
  if (projectId) revalidatePath(`/workspace/projects/${projectId}`);
};

async function projectOf(invoiceId: string) {
  const db = await requireDb();
  return (await db.get<{ project_id: string | null }>("SELECT project_id FROM invoices WHERE id = ?", [invoiceId]))?.project_id ?? null;
}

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
    return { ok: true, message: "Draft invoice recorded. Issue it manually, or send it as a secure payment page when a provider is connected." };
  } catch (e) {
    return problem(e);
  }
}

export async function createMilestoneInvoiceAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("invoice.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const milestoneId = recordId(form, "milestoneId", "mls");
    const amountCents = dollarsToCents(form, "amount");
    const dueAt = optionalDate(form, "dueAt");
    const db = await requireDb();
    const id = await createMilestoneInvoice(db, staff, { milestoneId, amountCents, dueAt });
    refresh(await projectOf(id));
    return { ok: true, message: "Draft milestone invoice recorded." };
  } catch (e) {
    return problem(e);
  }
}

export async function createRetainerInvoiceAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("invoice.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const companyId = recordId(form, "companyId", "co");
    const projectId = optionalRecordId(form, "projectId", "prj");
    const period = text(form, "period", { max: 7, required: "Choose the month." });
    const amountCents = dollarsToCents(form, "amount");
    const label = text(form, "label", { max: 200 });
    const db = await requireDb();
    const r = await createRetainerInvoice(db, staff, { companyId, projectId, period, amountCents, label: label || undefined });
    refresh(projectId);
    return { ok: true, message: r.created ? `Draft retainer invoice for ${period} recorded.` : `A retainer invoice for ${period} already exists (${r.number}); nothing new was created.` };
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
    refresh(await projectOf(invoiceId));
    return { ok: true, message: "Marked issued. Nothing was sent or charged by this system." };
  } catch (e) {
    return problem(e);
  }
}

export async function sendHostedInvoiceAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("invoice.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const invoiceId = recordId(form, "invoiceId", "inv");
    const db = await requireDb();
    const r = await sendHostedInvoice(db, staff, invoiceId);
    after(() => drainAll(db));
    refresh(await projectOf(invoiceId));
    return { ok: true, message: `Issued with a secure payment page${r.mode === "test" ? " (Stripe test mode: no real payment possible)" : ""}. The client is emailed the link only if outbound email is on.` };
  } catch (e) {
    return problem(e);
  }
}

export async function syncInvoiceAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("invoice.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const invoiceId = recordId(form, "invoiceId", "inv");
    const db = await requireDb();
    const r = await syncInvoice(db, staff, invoiceId);
    after(() => drainAll(db));
    refresh(await projectOf(invoiceId));
    return { ok: true, message: r.changed ? `Updated from Stripe: ${r.status}.` : `No change; Stripe reports ${r.status}.` };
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
    refresh(await projectOf(invoiceId));
    return { ok: true, message: "Payment recorded. Collected revenue now includes it." };
  } catch (e) {
    return problem(e);
  }
}

export async function voidInvoiceAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("invoice.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const invoiceId = recordId(form, "invoiceId", "inv");
    const reason = text(form, "reason", { max: 200, required: "Say why the invoice is void." });
    const db = await requireDb();
    await voidInvoice(db, staff, invoiceId, reason);
    refresh(await projectOf(invoiceId));
    return { ok: true, message: "Invoice voided." };
  } catch (e) {
    return problem(e);
  }
}
