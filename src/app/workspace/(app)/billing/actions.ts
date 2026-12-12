"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { drainAll } from "@/server/handlers";
import { createInvoice, createMilestoneInvoice, createRetainerInvoice, creditInvoice, issueInvoice, recordPayment, sendHostedInvoice, syncInvoice, voidInvoice } from "@/server/billing";
import { CADENCES, cancelScheduleItem, createBillingPlan, linkScheduleItem, raiseScheduleItem, setPlanStatus, type Cadence } from "@/server/payments/schedule";
import type { ActionResult } from "@/components/workspace/forms";
import { denied, dollarsToCents, Invalid, oneOf, optionalDate, optionalRecordId, problem, recordId, text } from "@/components/workspace/delivery/parse";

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
    return { ok: true, message: "Marked issued for payment by bank transfer. Nothing was charged; the client is emailed only if outbound email is on." };
  } catch (e) {
    return problem(e);
  }
}

export async function sendHostedInvoiceAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("invoice.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const invoiceId = recordId(form, "invoiceId", "inv");
    const methods = form.get("methods") ? oneOf(form, "methods", ["both", "stripe"] as const, "Choose how the client can pay.") : undefined;
    const db = await requireDb();
    const r = await sendHostedInvoice(db, staff, invoiceId, { methods });
    after(() => drainAll(db));
    refresh(await projectOf(invoiceId));
    return { ok: true, message: `Issued with a secure payment page${r.methods === "both" ? " and bank transfer" : ""}${r.mode === "test" ? " (Stripe test mode: no real payment possible)" : ""}. The client is emailed only if outbound email is on.` };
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

export async function creditInvoiceAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("invoice.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const invoiceId = recordId(form, "invoiceId", "inv");
    const amountCents = dollarsToCents(form, "amount");
    const reason = text(form, "reason", { max: 200, required: "Say why the invoice is credited." });
    const db = await requireDb();
    const r = await creditInvoice(db, staff, invoiceId, { amountCents, reason });
    refresh(await projectOf(invoiceId));
    return { ok: true, message: r.providerRef ? `Credit note ${r.number} issued in Stripe. No money moved; refunds stay in Stripe.` : `Credit note ${r.number} recorded. Issue the matching credit note from your accounting system.` };
  } catch (e) {
    return problem(e);
  }
}

/* ---- Billing schedules and recurring plans ---- */

const BILLING_DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function createPlanAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("invoice.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const companyId = recordId(form, "companyId", "co");
    const projectId = optionalRecordId(form, "projectId", "prj");
    const label = text(form, "label", { max: 200, required: "Name what the plan is for." });
    const amountCents = dollarsToCents(form, "amount");
    const cadence = text(form, "cadence", { max: 12, required: "Choose a cadence." }) as Cadence;
    if (!CADENCES.includes(cadence)) throw new Invalid("Choose monthly, quarterly or annual.");
    const startOn = text(form, "startOn", { max: 10, required: "Choose the first invoice date." });
    if (!BILLING_DATE.test(startOn)) throw new Invalid("Use a valid date.");
    const db = await requireDb();
    await createBillingPlan(db, staff, { companyId, projectId, label, amountCents, cadence, startOn });
    after(() => drainAll(db));
    refresh(projectId);
    return { ok: true, message: "Billing plan created. Each cycle drafts an invoice for someone with authority to issue; nothing is charged." };
  } catch (e) {
    return problem(e);
  }
}

export async function setPlanStatusAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("invoice.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const planId = recordId(form, "planId", "bpl");
    const status = text(form, "status", { max: 12, required: "Choose an action." });
    if (status !== "active" && status !== "paused" && status !== "cancelled") throw new Invalid("Choose pause, resume or cancel.");
    const reason = text(form, "reason", { max: 200 });
    const db = await requireDb();
    await setPlanStatus(db, staff, planId, status, reason);
    after(() => drainAll(db));
    refresh();
    return { ok: true, message: status === "active" ? "Plan resumed from its next cycle date; paused periods are not billed." : status === "paused" ? "Plan paused. No invoices are drafted until it resumes." : "Plan cancelled." };
  } catch (e) {
    return problem(e);
  }
}

export async function raiseScheduleItemAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("invoice.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const itemId = recordId(form, "itemId", "bsi");
    const amount = text(form, "amount", { max: 20 });
    const db = await requireDb();
    const invoiceId = await raiseScheduleItem(db, staff, itemId, amount ? dollarsToCents(form, "amount") : undefined);
    refresh(await projectOf(invoiceId));
    return { ok: true, message: "Draft invoice raised from the billing schedule. Issue it when ready." };
  } catch (e) {
    return problem(e);
  }
}

export async function linkScheduleItemAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("invoice.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const itemId = recordId(form, "itemId", "bsi");
    const milestoneId = recordId(form, "milestoneId", "mls");
    const db = await requireDb();
    const r = await linkScheduleItem(db, staff, itemId, milestoneId);
    refresh();
    return { ok: true, message: r === "linked" ? "Linked. The draft invoice is raised when the client accepts that milestone." : `The milestone was already accepted: ${r}.` };
  } catch (e) {
    return problem(e);
  }
}

export async function cancelScheduleItemAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("invoice.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const itemId = recordId(form, "itemId", "bsi");
    const reason = text(form, "reason", { max: 200, required: "Say why this charge is cancelled." });
    const db = await requireDb();
    await cancelScheduleItem(db, staff, itemId, reason);
    refresh();
    return { ok: true, message: "Scheduled charge cancelled." };
  } catch (e) {
    return problem(e);
  }
}
