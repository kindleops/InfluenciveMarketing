import type { Db } from "./db";
import { id, json, nextRef, now } from "./db";
import type { Actor } from "./auth/users";
import { clientCan, Forbidden } from "./auth/roles";
import { record } from "./activity";
import { emit } from "./events";
import { assertStaff } from "./crm";
import { decide } from "./policy";
import type { ProposalContent } from "./proposals";
import { proposalTotal } from "./proposals";
import { classify, isTestRecord } from "./classification";
import { notifyStaff } from "./comms";
import * as stripe from "./payments/stripe";
import type { StripeCharge, StripeEvent, StripeInvoice } from "./payments/stripe";
import { effectivePaymentMethods, offersBankTransfer, offersStripe, remittanceFor, type PaymentMethods, type Remittance } from "./payments/bank-transfer";
import { claimWebhook, finishWebhook, recordWebhookFailure, verifyStripeSignature } from "./webhooks";

/**
 * Billing.
 *
 * Two ways an invoice reaches a client:
 *   manual   the studio records the invoice here; the client pays by bank
 *            transfer using the remittance details from configuration
 *            (BANK_TRANSFER_INSTRUCTIONS, payments/bank-transfer.ts) and the
 *            invoice number as the reference; a person with authority
 *            records the payment with the bank reference.
 *   stripe   (when STRIPE_SECRET_KEY is configured; test mode unless
 *            PAYMENTS_LIVE=on) a hosted invoice the client pays on Stripe's
 *            page. Payment state comes back only through verified webhooks.
 *            By default it also offers bank transfer (`payment_methods`
 *            both); "stripe" offers the hosted page only.
 *
 * This system never charges a card, never stores card data and never
 * refunds. `payment.charge` and `payment.refund` stay policy-governed
 * (deny by default); creating a hosted invoice that the client chooses to
 * pay is issuing an invoice (`invoice.issue`), not charging. Refunds made by
 * a person in Stripe arrive as `charge.refunded` and are recorded.
 *
 * Invoice `provider`: manual | stripe (live) | stripe_test (test mode).
 * Test-mode invoices and test records never count as revenue.
 *
 * `payment_state`:
 *   open                awaiting payment on the provider's page
 *   recorded            payment recorded by a person (manual)
 *   paid                provider confirmed payment (webhook)
 *   failed              the provider reported a failed attempt; still open
 *   partially_refunded  part of a paid amount was refunded
 *   refunded            fully refunded
 *   void                cancelled
 *
 * Revenue is classified strictly:
 *   proposed     approved, shared proposals not yet accepted — NOT revenue
 *   accepted     commercially accepted, not yet signed — NOT revenue
 *   contracted   executed agreements (from the accepted proposal's lines)
 *   invoiced     issued or paid invoices
 *   collected    money received (provider-confirmed or recorded)
 *   outstanding  issued, unpaid remainder
 *   refunded     refunded amounts (reported separately, never netted silently)
 *   recurring    monthly lines of executed agreements
 */
export type PaymentState = "open" | "recorded" | "paid" | "failed" | "partially_refunded" | "refunded" | "void";
export type InvoiceKind = "one_time" | "milestone" | "retainer";

export const PAYMENT_STATE_LABEL: Record<PaymentState, string> = {
  open: "Awaiting payment",
  recorded: "Payment recorded",
  paid: "Paid (provider confirmed)",
  failed: "Payment attempt failed",
  partially_refunded: "Partially refunded",
  refunded: "Refunded",
  void: "Void",
};

export function paymentProvider() {
  const cfg = stripe.stripeConfig();
  if (cfg.ok) {
    return {
      connected: true,
      provider: "stripe" as const,
      mode: cfg.mode,
      webhook: Boolean(process.env.STRIPE_WEBHOOK_SECRET?.trim()),
      note:
        cfg.mode === "test"
          ? "Stripe test mode: hosted invoices use test data and no real money moves. Test-mode payments never count as revenue."
          : "Stripe live mode (authorized by PAYMENTS_LIVE). Hosted invoices are paid by the client on Stripe's page; this system never charges or refunds.",
    };
  }
  return { connected: false, provider: null, mode: cfg.mode, webhook: Boolean(process.env.STRIPE_WEBHOOK_SECRET?.trim()), note: cfg.reason };
}

type InvoiceRecord = {
  id: string;
  number: string;
  company_id: string;
  project_id: string | null;
  description: string;
  amount_cents: number;
  currency: string;
  status: "draft" | "issued" | "paid" | "void";
  provider: string;
  provider_ref: string | null;
  payment_url: string | null;
  payment_state: PaymentState | null;
  amount_paid_cents: number;
  amount_refunded_cents: number;
  kind: InvoiceKind;
  due_at: string | null;
  is_test: number;
  payment_methods: string | null;
};

async function loadInvoice(db: Db, invoiceId: string) {
  const r = await db.get<InvoiceRecord>("SELECT * FROM invoices WHERE id = ?", [invoiceId]);
  return r ? { ...r, amount_cents: Number(r.amount_cents), amount_paid_cents: Number(r.amount_paid_cents ?? 0), amount_refunded_cents: Number(r.amount_refunded_cents ?? 0), is_test: Number(r.is_test) } : undefined;
}

export type InvoiceInput = {
  companyId: string;
  projectId?: string | null;
  description: string;
  amountCents: number;
  currency?: string;
  dueAt?: string | null;
  kind?: InvoiceKind;
  agreementId?: string | null;
  /** Recurring billing plan and its period (payments/schedule.ts). */
  planId?: string | null;
  period?: string | null;
  /** Milestone billing schedule item (payments/schedule.ts). */
  scheduleItemId?: string | null;
};

export async function createInvoice(db: Db, actor: Actor, i: InvoiceInput) {
  assertStaff(actor, "invoice.write");
  return draftInvoice(db, actor, i);
}

/**
 * The validated draft insert behind createInvoice. Callers own the authority
 * check: a staff action checks `invoice.write`; the billing schedule raises
 * drafts as the system from an executed agreement's own lines. A draft is
 * internal until someone with `invoice.issue` authority issues it.
 */
export async function draftInvoice(db: Db, actor: Actor, i: InvoiceInput) {
  if (!Number.isInteger(i.amountCents) || i.amountCents <= 0) throw new Error("Amount must be a positive number.");
  const c = await db.get<{ currency: string }>("SELECT currency FROM companies WHERE id = ? AND status = 'client'", [i.companyId]);
  if (!c) throw new Error("Invoices are for client organizations.");
  if (i.projectId) {
    const p = await db.get<{ company_id: string }>("SELECT company_id FROM projects WHERE id = ?", [i.projectId]);
    if (!p || p.company_id !== i.companyId) throw new Error("That project belongs to a different client.");
  }
  const kind: InvoiceKind = i.kind ?? "one_time";
  const invId = id("inv");
  await db.tx(async (tx) => {
    const number = await nextRef(tx, "invoice", "INV");
    await tx.run(
      "INSERT INTO invoices (id, number, company_id, project_id, agreement_id, description, amount_cents, currency, status, due_at, kind, plan_id, period, schedule_item_id, created_by, created_at) VALUES (?,?,?,?,?,?,?,?, 'draft', ?, ?, ?, ?, ?, ?, ?)",
      [invId, number, i.companyId, i.projectId ?? null, i.agreementId ?? null, i.description.trim().slice(0, 300), i.amountCents, i.currency ?? c.currency, i.dueAt ?? null, kind, i.planId ?? null, i.period ?? null, i.scheduleItemId ?? null, actor.id, now()],
    );
    await classify(tx, "invoices", invId, { companyId: i.companyId, projectId: i.projectId, agreementId: i.agreementId });
    await record(tx, actor, { kind: "invoice.drafted", summary: `Invoice ${number} drafted${kind !== "one_time" ? ` (${kind})` : ""}.`, companyId: i.companyId, projectId: i.projectId, entity: { kind: "invoice", id: invId } });
  });
  return invId;
}

/** A draft invoice for a project milestone. One open milestone invoice per milestone. */
export async function createMilestoneInvoice(db: Db, actor: Actor, m: { milestoneId: string; amountCents: number; dueAt?: string | null }) {
  assertStaff(actor, "invoice.write");
  const ms = await db.get<{ id: string; name: string; project_id: string; company_id: string; ref: string }>(
    "SELECT m.id, m.name, m.project_id, p.company_id, p.ref FROM milestones m JOIN projects p ON p.id = m.project_id WHERE m.id = ?",
    [m.milestoneId],
  );
  if (!ms) throw new Error("Milestone not found.");
  const description = `${ms.ref} milestone: ${ms.name}`;
  const existing = await db.get<{ number: string }>("SELECT number FROM invoices WHERE project_id = ? AND kind = 'milestone' AND description = ? AND status <> 'void'", [ms.project_id, description]);
  if (existing) throw new Error(`This milestone is already invoiced (${existing.number}).`);
  return createInvoice(db, actor, { companyId: ms.company_id, projectId: ms.project_id, description, amountCents: m.amountCents, dueAt: m.dueAt, kind: "milestone" });
}

/**
 * Recurring retainers, kept minimal: one invoice per client, project and
 * calendar month, created by a person (or a scheduled job calling this) and
 * idempotent per period. Each period's invoice is issued like any other —
 * manually, or as a Stripe hosted invoice. No Stripe subscription is created,
 * so no card is ever stored or charged automatically.
 */
export async function createRetainerInvoice(db: Db, actor: Actor, r: { companyId: string; projectId?: string | null; amountCents: number; period: string; label?: string; dueAt?: string | null }) {
  assertStaff(actor, "invoice.write");
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(r.period)) throw new Error("Period must be a month, e.g. 2027-01.");
  const description = `Retainer ${r.period}${r.label ? ` — ${r.label.trim().slice(0, 200)}` : ""}`;
  const existing = await db.get<{ id: string; number: string }>(
    "SELECT id, number FROM invoices WHERE company_id = ? AND kind = 'retainer' AND COALESCE(project_id, '') = ? AND description LIKE ? AND status <> 'void'",
    [r.companyId, r.projectId ?? "", `Retainer ${r.period}%`],
  );
  if (existing) return { id: existing.id, created: false, number: existing.number };
  const invId = await createInvoice(db, actor, { companyId: r.companyId, projectId: r.projectId, description, amountCents: r.amountCents, dueAt: r.dueAt, kind: "retainer" });
  return { id: invId, created: true, number: null };
}

export async function issueInvoice(db: Db, actor: Actor, invoiceId: string) {
  assertStaff(actor, "invoice.write");
  const d = await decide(db, "invoice.issue", actor.role);
  if (!d.allowed) throw new Error(d.reason);
  await markIssued(db, actor, invoiceId);
}

/**
 * Issue a draft the billing schedule raised, as the system, only when the
 * founder has set `invoice.issue` to auto. With the default (approval), the
 * draft waits for a person and this returns false.
 */
export async function issueIfAutomatic(db: Db, invoiceId: string): Promise<boolean> {
  const d = await decide(db, "invoice.issue", null);
  if (!d.allowed) return false;
  await markIssued(db, { kind: "system", id: null, name: "Billing schedule" }, invoiceId);
  return true;
}

async function markIssued(db: Db, actor: Actor, invoiceId: string) {
  const inv = await db.get<{ number: string; company_id: string; project_id: string | null; status: string }>("SELECT * FROM invoices WHERE id = ?", [invoiceId]);
  if (!inv || inv.status !== "draft") throw new Error("Only a draft invoice can be issued.");
  await db.tx(async (tx) => {
    const r = await tx.run("UPDATE invoices SET status = 'issued', issued_at = ?, payment_state = 'open', payment_methods = 'bank_transfer' WHERE id = ? AND status = 'draft'", [now(), invoiceId]);
    if (!r.changes) throw new Error("Only a draft invoice can be issued.");
    await record(tx, actor, { kind: "invoice.issued", summary: `Invoice ${inv.number} issued for payment by bank transfer (recorded; nothing was charged).`, companyId: inv.company_id, projectId: inv.project_id, visibility: "client", entity: { kind: "invoice", id: invoiceId } });
    await emit(tx, { type: "invoice.issued", key: invoiceId, payload: { invoiceId, companyId: inv.company_id } });
  });
}

/**
 * Issue a draft as a Stripe hosted invoice. Needs `invoice.issue` authority.
 * Resumable: a call that failed halfway can be repeated; Stripe idempotency
 * keys return the objects already created instead of making new ones.
 * `methods`: "both" (default) also offers bank transfer; "stripe" offers the
 * hosted page only. Bank transfer alone is the manual issue (issueInvoice).
 */
export async function sendHostedInvoice(db: Db, actor: Actor, invoiceId: string, opts: { methods?: PaymentMethods } = {}) {
  assertStaff(actor, "invoice.write");
  const d = await decide(db, "invoice.issue", actor.role);
  if (!d.allowed) throw new Error(d.reason);
  const inv = await loadInvoice(db, invoiceId);
  if (!inv) throw new Error("Invoice not found.");
  const resumable = inv.status === "issued" && inv.provider.startsWith("stripe") && !inv.payment_url;
  if (inv.status !== "draft" && !resumable) throw new Error("Only a draft invoice can be sent through the payment provider.");
  const methods: PaymentMethods = opts.methods ?? (resumable && inv.payment_methods ? effectivePaymentMethods(inv.payment_methods, inv.provider) : "both");
  if (!offersStripe(methods)) throw new Error("Bank transfer only: issue the invoice without a payment page (Mark issued).");
  const cfg = stripe.stripeConfig();
  if (!cfg.ok) throw new Error(cfg.reason);
  const company = await db.get<{ name: string; billing_ref: string | null; is_test: number | string }>("SELECT name, billing_ref, is_test FROM companies WHERE id = ?", [inv.company_id]);
  if (!company) throw new Error("Client not found.");
  const testRecord = inv.is_test === 1 || Number(company.is_test) === 1 || (await isTestRecord(db, { companyId: inv.company_id, projectId: inv.project_id }));
  if (testRecord && cfg.mode === "live") throw new Error("Test invoices never reach Stripe live mode.");
  try {
    let customer = company.billing_ref;
    if (!customer) {
      const contact = await db.get<{ email: string }>("SELECT email FROM contacts WHERE company_id = ? ORDER BY created_at LIMIT 1", [inv.company_id]);
      customer = (await stripe.createCustomer({ companyId: inv.company_id, name: company.name, email: contact?.email, testRecord })).id;
      await db.run("UPDATE companies SET billing_ref = ? WHERE id = ? AND billing_ref IS NULL", [customer, inv.company_id]);
    }
    const days = inv.due_at ? Math.ceil((Date.parse(inv.due_at) - Date.now()) / 864e5) : 14;
    const s = await stripe.createHostedInvoice({
      invoiceId: inv.id,
      number: inv.number,
      customer,
      currency: inv.currency,
      lines: [{ description: inv.description, amountCents: inv.amount_cents }],
      daysUntilDue: days > 0 ? days : 1,
      testRecord,
      kind: inv.kind,
    });
    const provider = cfg.mode === "live" ? "stripe" : "stripe_test";
    await db.tx(async (tx) => {
      await tx.run(
        "UPDATE invoices SET status = 'issued', issued_at = COALESCE(issued_at, ?), provider = ?, provider_ref = ?, payment_url = ?, payment_state = 'open', payment_methods = ? WHERE id = ? AND status IN ('draft','issued')",
        [now(), provider, s.id, s.hosted_invoice_url, methods, inv.id],
      );
      await record(tx, actor, {
        kind: "invoice.issued",
        summary: `Invoice ${inv.number} issued with a secure payment page${methods === "both" ? " and bank transfer" : ""}${cfg.mode === "test" ? " (Stripe test mode)" : ""}.`,
        companyId: inv.company_id,
        projectId: inv.project_id,
        visibility: "client",
        entity: { kind: "invoice", id: inv.id },
        detail: { provider, providerRef: s.id, paymentMethods: methods },
      });
      await emit(tx, { type: "invoice.issued", key: inv.id, payload: { invoiceId: inv.id, companyId: inv.company_id } });
    });
    return { providerRef: s.id, paymentUrl: s.hosted_invoice_url, mode: cfg.mode, methods };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    await record(db, actor, { kind: "invoice.provider_error", summary: `Stripe did not issue ${inv.number}: ${msg.slice(0, 200)}`, companyId: inv.company_id, projectId: inv.project_id, entity: { kind: "invoice", id: inv.id } });
    throw new Error(`The payment provider refused: ${msg}`);
  }
}

/** Pull the current state of a hosted invoice from Stripe (reconciliation when a webhook was missed). */
export async function syncInvoice(db: Db, actor: Actor, invoiceId: string) {
  assertStaff(actor, "invoice.write");
  const inv = await loadInvoice(db, invoiceId);
  if (!inv?.provider_ref || !inv.provider.startsWith("stripe")) throw new Error("Only provider-hosted invoices can be synchronized.");
  const s = await stripe.retrieveInvoice(inv.provider_ref);
  const type = s.status === "paid" ? "invoice.paid" : s.status === "void" ? "invoice.voided" : null;
  if (!type) return { changed: false, status: s.status };
  const changed = await db.tx((tx) => applyInvoiceObject(tx, type, s, { source: "sync" }));
  return { changed, status: s.status };
}

export async function recordPayment(db: Db, actor: Actor, invoiceId: string, reference: string) {
  assertStaff(actor, "invoice.write");
  const d = await decide(db, "invoice.record_payment", actor.role);
  if (!d.allowed) throw new Error(d.reason);
  const inv = await loadInvoice(db, invoiceId);
  if (!inv || inv.status !== "issued") throw new Error("Only an issued invoice can be marked paid.");
  if (!reference.trim()) throw new Error("Add the payment reference from your bank or accounting system.");
  // An invoice that also has a Stripe page (bank transfer and Stripe both offered):
  // close the page as paid out of band first, so the client cannot pay twice.
  let note = "";
  if (inv.provider.startsWith("stripe") && inv.provider_ref) {
    const cfg = stripe.stripeConfig();
    if (cfg.ok && (cfg.mode === "live") === (inv.provider === "stripe")) {
      const testRecord = inv.is_test === 1 || (await isTestRecord(db, { companyId: inv.company_id, projectId: inv.project_id }));
      try {
        await stripe.markPaidOutOfBand(inv.id, inv.provider_ref, testRecord);
      } catch (e) {
        throw new Error(`Stripe did not accept the payment record: ${e instanceof Error ? e.message : String(e)}. If the client paid on the Stripe page, use Sync from Stripe instead.`);
      }
      note = " Its Stripe payment page was closed as paid out of band.";
    } else {
      note = " Its Stripe payment page could not be closed from here (Stripe is not configured in this mode): mark it paid out of band in the Stripe Dashboard.";
    }
  }
  await db.tx(async (tx) => {
    const r = await tx.run("UPDATE invoices SET status = 'paid', paid_at = ?, payment_state = 'recorded', amount_paid_cents = amount_cents WHERE id = ? AND status = 'issued'", [now(), invoiceId]);
    if (!r.changes) throw new Error("Only an issued invoice can be marked paid.");
    await record(tx, actor, { kind: "payment.recorded", summary: `Payment recorded for ${inv.number} (ref ${reference.trim().slice(0, 80)}).${note}`, companyId: inv.company_id, projectId: inv.project_id, visibility: "client", entity: { kind: "invoice", id: invoiceId } });
    await emit(tx, { type: "payment.recorded", key: invoiceId, payload: { invoiceId, companyId: inv.company_id } });
  });
}

/** Void an unpaid invoice (and its hosted page). Needs `invoice.issue` authority. */
export async function voidInvoice(db: Db, actor: Actor, invoiceId: string, reason: string) {
  assertStaff(actor, "invoice.write");
  const d = await decide(db, "invoice.issue", actor.role);
  if (!d.allowed) throw new Error(d.reason);
  if (!reason.trim()) throw new Error("Say why the invoice is void.");
  const inv = await loadInvoice(db, invoiceId);
  if (!inv || !["draft", "issued"].includes(inv.status) || inv.amount_paid_cents > 0) throw new Error("Only an unpaid draft or issued invoice can be voided.");
  if (inv.provider_ref && inv.provider.startsWith("stripe")) await stripe.voidInvoice(inv.id, inv.provider_ref, inv.is_test === 1);
  await db.tx(async (tx) => {
    await tx.run("UPDATE invoices SET status = 'void', payment_state = 'void' WHERE id = ? AND status IN ('draft','issued')", [invoiceId]);
    await record(tx, actor, { kind: "invoice.voided", summary: `Invoice ${inv.number} voided: ${reason.trim().slice(0, 200)}`, companyId: inv.company_id, projectId: inv.project_id, visibility: inv.status === "issued" ? "client" : "internal", entity: { kind: "invoice", id: invoiceId } });
  });
}

/* ---- Credit notes ------------------------------------------------------------ */

/** Credits already issued against an invoice, in cents. */
export async function creditedCents(db: Db, invoiceId: string) {
  const r = await db.get<{ n: number | string | null }>("SELECT SUM(amount_cents) AS n FROM credit_notes WHERE invoice_id = ?", [invoiceId]);
  return Number(r?.n ?? 0);
}

/**
 * Credit part or all of an issued or paid invoice. Needs `invoice.issue`
 * authority (a credit changes what the client owes). Never moves money:
 *   manual        recorded here; the matching credit note is issued from the
 *                 accounting system, as manual invoices are
 *   stripe        a Stripe credit note on the hosted invoice (adapter, test
 *                 mode unless PAYMENTS_LIVE): on an open invoice it lowers
 *                 the amount due; on a paid invoice it credits the customer's
 *                 balance. No refund is created; refunds stay in Stripe's
 *                 dashboard, made by a person.
 * The total credited never exceeds the invoice amount less refunds.
 */
export async function creditInvoice(db: Db, actor: Actor, invoiceId: string, c: { amountCents: number; reason: string }) {
  assertStaff(actor, "invoice.write");
  const d = await decide(db, "invoice.issue", actor.role);
  if (!d.allowed) throw new Error(d.reason);
  const reason = c.reason.trim();
  if (!reason) throw new Error("Say why the invoice is credited.");
  if (!Number.isInteger(c.amountCents) || c.amountCents <= 0) throw new Error("Amount must be a positive number.");
  const inv = await loadInvoice(db, invoiceId);
  if (!inv || !["issued", "paid"].includes(inv.status)) throw new Error("Only an issued or paid invoice can be credited.");
  const already = await creditedCents(db, invoiceId);
  const room = inv.amount_cents - already - inv.amount_refunded_cents;
  if (c.amountCents > room) throw new Error(`That is more than can be credited (at most ${(Math.max(0, room) / 100).toFixed(2)} ${inv.currency}).`);
  const testRecord = inv.is_test === 1 || (await isTestRecord(db, { companyId: inv.company_id, projectId: inv.project_id }));
  const creditId = id("crn");
  let provider = "manual";
  let providerRef: string | null = null;
  if (inv.provider.startsWith("stripe") && inv.provider_ref) {
    const cfg = stripe.stripeConfig();
    if (!cfg.ok) throw new Error(`${cfg.reason} A credit on a Stripe-hosted invoice is made through Stripe.`);
    if ((cfg.mode === "live") !== (inv.provider === "stripe")) throw new Error("This invoice was issued in a different Stripe mode than the one configured now.");
    if (testRecord && cfg.mode === "live") throw new Error("Test invoices never reach Stripe live mode.");
    try {
      const cn = await stripe.createCreditNote({ creditId, invoiceProviderRef: inv.provider_ref, amountCents: c.amountCents, invoicePaid: inv.status === "paid", reason, testRecord });
      provider = inv.provider;
      providerRef = cn.id;
    } catch (e) {
      throw new Error(`The payment provider refused the credit: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  return db.tx(async (tx) => {
    const number = await nextRef(tx, "credit_note", "CRN");
    await tx.run("INSERT INTO credit_notes (id, number, invoice_id, company_id, amount_cents, currency, reason, provider, provider_ref, is_test, created_by, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)", [
      creditId,
      number,
      inv.id,
      inv.company_id,
      c.amountCents,
      inv.currency,
      reason.slice(0, 300),
      provider,
      providerRef,
      testRecord ? 1 : 0,
      actor.id,
      now(),
    ]);
    await record(tx, actor, {
      kind: "invoice.credited",
      summary: `Credit note ${number} issued against ${inv.number}: ${(c.amountCents / 100).toFixed(2)} ${inv.currency}${provider === "stripe_test" ? " (Stripe test mode)" : provider === "manual" ? " (recorded; issue it from your accounting system)" : ""}. ${reason.slice(0, 200)}`,
      companyId: inv.company_id,
      projectId: inv.project_id,
      visibility: "client",
      entity: { kind: "invoice", id: inv.id },
      detail: { creditNoteId: creditId, provider, providerRef },
    });
    return { id: creditId, number, providerRef };
  });
}

/* ---- Stripe webhooks ------------------------------------------------------- */

const HANDLED = new Set(["invoice.paid", "invoice.payment_failed", "invoice.voided", "charge.refunded"]);

/** Verify, de-duplicate and apply one Stripe webhook delivery. The route stays a thin wrapper. */
export async function receiveStripeWebhook(db: Db, rawBody: string, signature: string | null, opts: { secret?: string | null; nowSec?: number } = {}): Promise<{ status: number; body: Record<string, unknown> }> {
  const secret = opts.secret === undefined ? process.env.STRIPE_WEBHOOK_SECRET?.trim() : opts.secret;
  const v = verifyStripeSignature(rawBody, signature, secret, { nowSec: opts.nowSec });
  if (!v.ok) return { status: v.reason === "not_configured" ? 503 : 400, body: { ok: false, error: v.reason } };
  let event: StripeEvent;
  try {
    event = JSON.parse(rawBody) as StripeEvent;
    if (typeof event?.id !== "string" || typeof event.type !== "string" || !event.data?.object) throw new Error("shape");
  } catch {
    return { status: 400, body: { ok: false, error: "malformed" } };
  }
  const meta = { provider: "stripe", externalId: event.id, type: event.type, signedAt: v.timestamp };
  try {
    const outcome = await db.tx(async (tx) => {
      const claim = await claimWebhook(tx, meta);
      if (claim.result === "duplicate") return { duplicate: true, status: "duplicate", detail: "already processed" };
      const r = await applyStripeEvent(tx, event);
      await finishWebhook(tx, claim.ledgerId, r.status, r.detail);
      return { duplicate: false, ...r };
    });
    return { status: 200, body: { ok: true, ...outcome } };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    await recordWebhookFailure(db, meta, msg).catch(() => undefined);
    // 500 makes Stripe retry; the ledger row marked failed lets the retry through.
    return { status: 500, body: { ok: false, error: "processing_failed" } };
  }
}

/** Apply a verified Stripe event. Idempotent: state is set from the object, never incremented. */
export async function applyStripeEvent(db: Db, event: StripeEvent): Promise<{ status: "processed" | "ignored"; detail: string }> {
  if (!HANDLED.has(event.type)) return { status: "ignored", detail: `unhandled type ${event.type}` };
  const cfg = stripe.stripeConfig();
  if (event.livemode && !(cfg.ok && cfg.mode === "live")) return { status: "ignored", detail: "live-mode event without live payments authorized" };
  if (event.type === "charge.refunded") return applyRefund(db, event.data.object as unknown as StripeCharge, event.livemode);
  const obj = event.data.object as unknown as StripeInvoice;
  const changed = await applyInvoiceObject(db, event.type, obj, { source: "webhook", livemode: event.livemode });
  if (changed === null) return { status: "ignored", detail: `no invoice for ${obj.id}` };
  return { status: "processed", detail: changed ? `${event.type} applied` : `${event.type}: already in this state` };
}

async function invoiceForProviderRef(db: Db, ref: string | null | undefined, metaId?: string | null) {
  if (ref) {
    const r = await db.get<{ id: string }>("SELECT id FROM invoices WHERE provider_ref = ?", [ref]);
    if (r) return loadInvoice(db, r.id);
  }
  if (metaId) {
    const inv = await loadInvoice(db, metaId);
    // Metadata alone is only trusted for an invoice we pushed to this exact object.
    if (inv && (!inv.provider_ref || inv.provider_ref === ref) && inv.provider.startsWith("stripe")) return inv;
  }
  return undefined;
}

/** Returns true when something changed, false when already applied, null when no invoice matches. */
async function applyInvoiceObject(db: Db, type: string, obj: StripeInvoice, ctx: { source: "webhook" | "sync"; livemode?: boolean }): Promise<boolean | null> {
  const inv = await invoiceForProviderRef(db, obj.id, obj.metadata?.invoice_id);
  if (!inv) return null;
  if (ctx.livemode === false && inv.provider === "stripe") return null; // a test-mode event never settles a live invoice
  const label = inv.provider === "stripe_test" ? " (Stripe test mode)" : "";
  const sys = { kind: "workforce" as const, id: null, name: "Stripe" };
  if (type === "invoice.paid") {
    if (inv.status === "void") return false;
    if (inv.status === "paid" && inv.payment_state === "recorded") {
      // A person recorded a bank transfer and we closed the page out of band: Stripe is confirming that, nothing more.
      if (obj.paid_out_of_band) return false;
      await notifyStaff(db, ["founder", "executive"], { kind: "billing", title: `Possible double payment: ${inv.number}`, body: "A payment was recorded here, and the client also paid on the Stripe page. Check both and refund one in Stripe if so.", href: "/workspace/billing" });
    }
    const paid = Math.max(inv.amount_paid_cents, Number(obj.amount_paid ?? 0));
    const state: PaymentState = inv.amount_refunded_cents > 0 ? (inv.amount_refunded_cents >= paid ? "refunded" : "partially_refunded") : "paid";
    if (inv.status === "paid" && inv.amount_paid_cents === paid && inv.payment_state === state) return false;
    const paidAt = obj.status_transitions?.paid_at ? new Date(obj.status_transitions.paid_at * 1000).toISOString() : now();
    await db.run("UPDATE invoices SET status = 'paid', payment_state = ?, amount_paid_cents = ?, paid_at = COALESCE(paid_at, ?) WHERE id = ?", [state, paid, paidAt, inv.id]);
    await record(db, sys, { kind: "payment.received", summary: `Payment received for ${inv.number}${label}.`, companyId: inv.company_id, projectId: inv.project_id, visibility: "client", entity: { kind: "invoice", id: inv.id } });
    await emit(db, { type: "payment.recorded", key: inv.id, payload: { invoiceId: inv.id, companyId: inv.company_id, source: ctx.source } });
    return true;
  }
  if (type === "invoice.payment_failed") {
    if (inv.status !== "issued" || inv.payment_state === "failed") return false;
    await db.run("UPDATE invoices SET payment_state = 'failed' WHERE id = ? AND status = 'issued'", [inv.id]);
    await record(db, sys, { kind: "payment.failed", summary: `A payment attempt for ${inv.number} failed${label}. The invoice stays open.`, companyId: inv.company_id, projectId: inv.project_id, entity: { kind: "invoice", id: inv.id } });
    await notifyStaff(db, ["founder", "executive"], { kind: "billing", title: `Payment failed: ${inv.number}`, body: "The client's payment attempt failed on the hosted invoice page. The invoice remains open.", href: "/workspace/billing" });
    return true;
  }
  if (type === "invoice.voided") {
    if (inv.status === "void") return false;
    if (inv.status === "paid") return false; // never un-pay from a late event
    await db.run("UPDATE invoices SET status = 'void', payment_state = 'void' WHERE id = ?", [inv.id]);
    await record(db, sys, { kind: "invoice.voided", summary: `Invoice ${inv.number} voided in Stripe${label}.`, companyId: inv.company_id, projectId: inv.project_id, visibility: "client", entity: { kind: "invoice", id: inv.id } });
    return true;
  }
  return false;
}

async function applyRefund(db: Db, ch: StripeCharge, livemode: boolean): Promise<{ status: "processed" | "ignored"; detail: string }> {
  const inv = await invoiceForProviderRef(db, ch.invoice ?? null, ch.metadata?.invoice_id);
  if (!inv) return { status: "ignored", detail: `charge ${ch.id} is not linked to an invoice we issued` };
  if (!livemode && inv.provider === "stripe") return { status: "ignored", detail: "test-mode refund for a live invoice" };
  const refunded = Math.max(inv.amount_refunded_cents, Number(ch.amount_refunded ?? 0));
  if (refunded === inv.amount_refunded_cents) return { status: "processed", detail: "refund already recorded" };
  const paidBase = inv.amount_paid_cents || Number(ch.amount ?? 0);
  const state: PaymentState = refunded >= paidBase ? "refunded" : "partially_refunded";
  await db.run("UPDATE invoices SET amount_refunded_cents = ?, payment_state = ? WHERE id = ?", [refunded, state, inv.id]);
  const money = `${(refunded / 100).toFixed(2)} ${inv.currency}`;
  await record(db, { kind: "workforce", id: null, name: "Stripe" }, { kind: "payment.refunded", summary: `Refund recorded for ${inv.number}: ${money} in total${inv.provider === "stripe_test" ? " (Stripe test mode)" : ""}.`, companyId: inv.company_id, projectId: inv.project_id, visibility: "client", entity: { kind: "invoice", id: inv.id } });
  await notifyStaff(db, ["founder", "executive"], { kind: "billing", title: `Refund recorded: ${inv.number}`, body: `A refund made in Stripe brings the refunded total to ${money}.`, href: "/workspace/billing" });
  return { status: "processed", detail: `refunded ${refunded}` };
}

/* ---- Revenue ---------------------------------------------------------------- */

export type Revenue = {
  proposed: number;
  accepted: number;
  contracted: number;
  invoiced: number;
  collected: number;
  outstanding: number;
  refunded: number;
  recurring: number;
  /** Same as `recurring`; kept for existing callers. */
  recurringMonthly: number;
  currency: string;
  testExcluded: boolean;
  /** Invoices left out because they are test records or Stripe test mode. */
  excludedInvoices: number;
  /** Credit notes issued against live invoices (reported separately; outstanding is net of credits on open invoices). */
  credited: number;
};

/** Every figure is computed from records; test rows, test companies and Stripe test-mode invoices are excluded. */
export async function revenue(db: Db): Promise<Revenue> {
  const versionContent = async (rows: { id: string; approved_version: number | null }[]) => {
    const out: ProposalContent[] = [];
    for (const r of rows) {
      if (r.approved_version == null) continue;
      const v = await db.get<{ content: string }>("SELECT content FROM proposal_versions WHERE proposal_id = ? AND version = ?", [r.id, r.approved_version]);
      const c = json<ProposalContent | null>(v?.content, null);
      if (c) out.push(c);
    }
    return out;
  };
  const sum = (cs: ProposalContent[]) => cs.reduce((s, c) => s + proposalTotal(c).oneTime, 0);
  const live = "c.is_test = 0 AND p.is_test = 0";
  const proposedRows = await db.all<{ id: string; approved_version: number | null }>(`SELECT p.id, COALESCE(p.shared_version, p.approved_version) AS approved_version FROM proposals p JOIN companies c ON c.id = p.company_id WHERE ${live} AND p.status IN ('shared','viewed','changes_requested')`);
  const acceptedRows = await db.all<{ id: string; approved_version: number | null }>(
    `SELECT p.id, COALESCE(p.shared_version, p.approved_version) AS approved_version FROM proposals p JOIN companies c ON c.id = p.company_id WHERE ${live} AND p.status = 'accepted' AND NOT EXISTS (SELECT 1 FROM agreements a WHERE a.proposal_id = p.id AND a.status = 'executed')`,
  );
  const contractedRows = await db.all<{ id: string; approved_version: number | null }>(
    `SELECT p.id, COALESCE(p.shared_version, p.approved_version) AS approved_version FROM proposals p JOIN agreements a ON a.proposal_id = p.id JOIN companies c ON c.id = p.company_id WHERE ${live} AND a.is_test = 0 AND a.status = 'executed'`,
  );
  const contracted = await versionContent(contractedRows);
  const inv = await db.all<{ status: string; amount: number | string | null; paid: number | string | null; collected: number | string | null; refunded: number | string | null }>(
    `SELECT i.status,
            SUM(i.amount_cents) AS amount,
            SUM(i.amount_paid_cents) AS paid,
            SUM(CASE WHEN i.status = 'paid' AND i.amount_paid_cents = 0 AND i.provider = 'manual' THEN i.amount_cents ELSE i.amount_paid_cents END) AS collected,
            SUM(i.amount_refunded_cents) AS refunded
     FROM invoices i JOIN companies c ON c.id = i.company_id
     WHERE c.is_test = 0 AND i.is_test = 0 AND i.provider <> 'stripe_test'
     GROUP BY i.status`,
  );
  const excluded = await db.get<{ n: number | string }>("SELECT COUNT(*) AS n FROM invoices i JOIN companies c ON c.id = i.company_id WHERE c.is_test = 1 OR i.is_test = 1 OR i.provider = 'stripe_test'");
  const f = (s: string, k: "amount" | "paid" | "collected" | "refunded") => Number(inv.find((r) => r.status === s)?.[k] ?? 0);
  const recurring = contracted.reduce((s, c) => s + proposalTotal(c).monthly, 0);
  const credits = await db.all<{ status: string; n: number | string | null }>(
    `SELECT i.status, SUM(cn.amount_cents) AS n FROM credit_notes cn JOIN invoices i ON i.id = cn.invoice_id JOIN companies c ON c.id = i.company_id
     WHERE c.is_test = 0 AND i.is_test = 0 AND cn.is_test = 0 AND i.provider <> 'stripe_test' GROUP BY i.status`,
  );
  const credit = (st: string) => Number(credits.find((x) => x.status === st)?.n ?? 0);
  return {
    proposed: sum(await versionContent(proposedRows)),
    accepted: sum(await versionContent(acceptedRows)),
    contracted: sum(contracted),
    invoiced: f("issued", "amount") + f("paid", "amount"),
    collected: f("paid", "collected") + f("issued", "collected"),
    outstanding: Math.max(0, f("issued", "amount") - f("issued", "paid") - credit("issued")),
    refunded: f("paid", "refunded") + f("issued", "refunded") + f("void", "refunded"),
    recurring,
    recurringMonthly: recurring,
    currency: "USD",
    testExcluded: true,
    excludedInvoices: Number(excluded?.n ?? 0),
    credited: credits.reduce((a, x) => a + Number(x.n ?? 0), 0),
  };
}

/* ---- Client portal ------------------------------------------------------------- */

export type ClientInvoice = {
  id: string;
  number: string;
  description: string;
  kind: InvoiceKind;
  amountCents: number;
  amountPaidCents: number;
  amountRefundedCents: number;
  /** Credit notes issued against this invoice. */
  amountCreditedCents: number;
  currency: string;
  status: "issued" | "paid" | "void";
  paymentState: PaymentState | null;
  paymentStateLabel: string | null;
  issuedAt: string | null;
  dueAt: string | null;
  paidAt: string | null;
  overdue: boolean;
  /** Stripe's hosted page: pay while open; the receipt once paid. Null for manual invoices. */
  paymentUrl: string | null;
  testMode: boolean;
  isTest: boolean;
  /** The pathways this invoice offers. */
  paymentMethods: PaymentMethods;
  /** How to pay by bank transfer, while open and payable that way; null otherwise. */
  remittance: Remittance | null;
};

/** Invoices for the signed-in client's company only (tenant-scoped; needs the `billing` capability). Drafts are never shown. */
export async function clientInvoices(db: Db, actor: Actor): Promise<ClientInvoice[]> {
  if (actor.kind !== "client") throw new Forbidden("Only client accounts can view client invoices.");
  if (!clientCan(actor.role, "billing")) throw new Forbidden("Billing is visible to owners and admins.");
  const rows = await db.all<InvoiceRecord & { issued_at: string | null; paid_at: string | null; credited: number | string | null }>(
    "SELECT i.*, (SELECT SUM(cn.amount_cents) FROM credit_notes cn WHERE cn.invoice_id = i.id) AS credited FROM invoices i WHERE i.company_id = ? AND i.status IN ('issued','paid','void') ORDER BY COALESCE(i.issued_at, i.created_at) DESC LIMIT 200",
    [actor.companyId],
  );
  const company = await db.get<{ is_test: number | string }>("SELECT is_test FROM companies WHERE id = ?", [actor.companyId]);
  const testCompany = Number(company?.is_test ?? 0) === 1;
  const today = Date.now();
  return rows.map((r) => {
    const methods = effectivePaymentMethods(r.payment_methods, r.provider);
    const testRecord = testCompany || Number(r.is_test) === 1 || r.provider === "stripe_test";
    return {
    id: r.id,
    number: r.number,
    description: r.description,
    kind: (r.kind ?? "one_time") as InvoiceKind,
    amountCents: Number(r.amount_cents),
    amountPaidCents: Number(r.amount_paid_cents ?? 0),
    amountRefundedCents: Number(r.amount_refunded_cents ?? 0),
    amountCreditedCents: Number(r.credited ?? 0),
    currency: r.currency,
    status: r.status as ClientInvoice["status"],
    paymentState: r.payment_state,
    paymentStateLabel: creditLabel(r.payment_state ? PAYMENT_STATE_LABEL[r.payment_state] ?? null : null, Number(r.credited ?? 0), r.currency),
    issuedAt: r.issued_at,
    dueAt: r.due_at,
    paidAt: r.paid_at,
    overdue: r.status === "issued" && Boolean(r.due_at) && Date.parse(r.due_at!) < today && Number(r.amount_cents) - Number(r.amount_paid_cents ?? 0) - Number(r.credited ?? 0) > 0,
    paymentUrl: r.status === "void" || !offersStripe(methods) ? null : r.payment_url,
    testMode: r.provider === "stripe_test",
    isTest: Number(r.is_test) === 1,
    paymentMethods: methods,
    remittance: remittanceFor({ number: r.number, status: r.status, methods, testRecord }),
    };
  });
}

/** The payment state as the client reads it, with any credit applied (shown in the portal's payment note). */
function creditLabel(label: string | null, credited: number, currency: string) {
  if (!credited) return label;
  const c = `${new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: 2 }).format(credited / 100)} credited`;
  return label ? `${label} · ${c}` : c;
}

/**
 * System hook used by the invoice.issued handler: the hosted link, the
 * bank-transfer remittance (when the invoice offers it) and who to send
 * them to.
 */
export async function invoiceNotice(db: Db, invoiceId: string) {
  const inv = await loadInvoice(db, invoiceId);
  if (!inv) return null;
  const contact = await db.get<{ name: string; email: string }>("SELECT name, email FROM contacts WHERE company_id = ? ORDER BY created_at LIMIT 1", [inv.company_id]);
  const company = await db.get<{ name: string; is_test: number | string }>("SELECT name, is_test FROM companies WHERE id = ?", [inv.company_id]);
  const methods = effectivePaymentMethods(inv.payment_methods, inv.provider);
  const testRecord = inv.is_test === 1 || Number(company?.is_test ?? 0) === 1 || inv.provider === "stripe_test";
  return {
    invoice: inv,
    contact: contact ?? null,
    companyName: company?.name ?? "",
    methods,
    paymentUrl: offersStripe(methods) ? inv.payment_url : null,
    remittance: offersBankTransfer(methods) ? remittanceFor({ number: inv.number, status: inv.status, methods, testRecord }) : null,
  };
}
