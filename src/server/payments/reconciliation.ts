import type { Db } from "../db";
import type { Actor } from "../auth/users";
import { assertStaff } from "../crm";
import * as stripe from "./stripe";

/**
 * Payment reconciliation: every issued invoice against what was collected,
 * credited and refunded, and (on request) against the payment provider's own
 * record. Read-only: it never changes an invoice. A discrepancy is fixed by a
 * person (sync from Stripe, record a payment, credit or void), and every
 * provider-side change still arrives only through a verified, de-duplicated
 * webhook (billing.receiveStripeWebhook).
 *
 * Test records, test companies and Stripe test-mode invoices are listed so
 * they can be checked, and are never part of the totals: test money is not
 * revenue.
 */
export type ReconCategory = "paid" | "unpaid" | "overdue" | "mismatched";
export type ReconRow = {
  id: string;
  number: string;
  companyId: string;
  company: string;
  kind: string;
  provider: string;
  providerRef: string | null;
  status: string;
  paymentState: string | null;
  amountCents: number;
  paidCents: number;
  refundedCents: number;
  creditedCents: number;
  balanceCents: number;
  currency: string;
  dueAt: string | null;
  issuedAt: string | null;
  paidAt: string | null;
  test: boolean;
  category: ReconCategory;
  issues: string[];
  providerStatus: string | null;
};
export type ReconTotals = { count: number; amountCents: number };
export type Reconciliation = {
  rows: ReconRow[];
  totals: Record<ReconCategory, ReconTotals> & { collectedCents: number; creditedCents: number; refundedCents: number };
  excludedTest: number;
  /** Verified provider events that matched no invoice we issued, or failed to apply. */
  providerEvents: { externalId: string; type: string; status: string; detail: string | null; receivedAt: string }[];
  providerChecked: number;
  providerNote: string | null;
};

type Row = {
  id: string;
  number: string;
  company_id: string;
  company: string;
  co_test: number | string;
  kind: string;
  provider: string;
  provider_ref: string | null;
  payment_url: string | null;
  status: string;
  payment_state: string | null;
  amount_cents: number | string;
  amount_paid_cents: number | string | null;
  amount_refunded_cents: number | string | null;
  credited: number | string | null;
  currency: string;
  due_at: string | null;
  issued_at: string | null;
  paid_at: string | null;
  is_test: number | string;
};

export function reconcileRow(r: Row, today = Date.now()): Omit<ReconRow, "providerStatus"> {
  const amount = Number(r.amount_cents);
  const paid = Number(r.amount_paid_cents ?? 0);
  const refunded = Number(r.amount_refunded_cents ?? 0);
  const credited = Number(r.credited ?? 0);
  const issues: string[] = [];
  const hosted = r.provider.startsWith("stripe");
  // A manual payment recorded before amounts were tracked counts as the full amount.
  const collected = r.status === "paid" && paid === 0 && r.provider === "manual" ? amount : paid;
  const balance = r.status === "void" ? 0 : Math.max(0, amount - collected - credited);
  if (r.status === "paid" && collected + credited < amount) issues.push(`Marked paid, but only ${money(collected, r.currency)} collected${credited ? ` and ${money(credited, r.currency)} credited` : ""} of ${money(amount, r.currency)}.`);
  if (collected > amount) issues.push(`Collected ${money(collected, r.currency)}, more than the ${money(amount, r.currency)} invoiced.`);
  if (r.status === "void" && collected > 0) issues.push("Void, but money was received against it.");
  if (refunded > collected && collected > 0) issues.push("Refunded more than was collected.");
  if (hosted && r.status !== "void" && (!r.provider_ref || !r.payment_url)) issues.push("Issued for the payment provider, but no hosted invoice was created (resume “Issue payment page”).");
  if (r.status === "issued" && paid > 0 && paid < amount && !credited) issues.push(`Part-paid: ${money(paid, r.currency)} of ${money(amount, r.currency)}.`);
  const overdue = r.status === "issued" && balance > 0 && Boolean(r.due_at) && Date.parse(r.due_at!) < today;
  const category: ReconCategory = issues.length ? "mismatched" : r.status === "paid" || (r.status === "issued" && balance === 0) ? "paid" : overdue ? "overdue" : "unpaid";
  return {
    id: r.id,
    number: r.number,
    companyId: r.company_id,
    company: r.company,
    kind: r.kind,
    provider: r.provider,
    providerRef: r.provider_ref,
    status: r.status,
    paymentState: r.payment_state,
    amountCents: amount,
    paidCents: collected,
    refundedCents: refunded,
    creditedCents: credited,
    balanceCents: balance,
    currency: r.currency,
    dueAt: r.due_at,
    issuedAt: r.issued_at,
    paidAt: r.paid_at,
    test: Number(r.is_test) === 1 || Number(r.co_test) === 1 || r.provider === "stripe_test",
    category,
    issues,
  };
}

const money = (cents: number, cur: string) => `${(cents / 100).toFixed(2)} ${cur}`;

/**
 * The report. With `compareProvider`, open and paid hosted invoices in the
 * configured Stripe mode (at most `providerLimit`) are read back from Stripe
 * (GET only) and any disagreement is listed — typically a missed webhook.
 */
export async function reconciliation(db: Db, actor: Actor, opts: { compareProvider?: boolean; providerLimit?: number; limit?: number } = {}): Promise<Reconciliation> {
  assertStaff(actor, "invoice.read");
  const rows = await db.all<Row>(
    `SELECT i.id, i.number, i.company_id, c.name AS company, c.is_test AS co_test, i.kind, i.provider, i.provider_ref, i.payment_url, i.status, i.payment_state,
            i.amount_cents, i.amount_paid_cents, i.amount_refunded_cents, i.currency, i.due_at, i.issued_at, i.paid_at, i.is_test,
            (SELECT SUM(cn.amount_cents) FROM credit_notes cn WHERE cn.invoice_id = i.id) AS credited
     FROM invoices i JOIN companies c ON c.id = i.company_id
     WHERE i.status <> 'draft'
     ORDER BY COALESCE(i.issued_at, i.created_at) DESC, i.id LIMIT ${Math.max(1, Math.min(2000, opts.limit ?? 500))}`,
  );
  const out: ReconRow[] = rows.map((r) => ({ ...reconcileRow(r), providerStatus: null }));

  let providerChecked = 0;
  let providerNote: string | null = null;
  if (opts.compareProvider) {
    const cfg = stripe.stripeConfig();
    if (!cfg.ok) providerNote = cfg.reason;
    else {
      const mine = cfg.mode === "live" ? "stripe" : "stripe_test";
      const candidates = out.filter((r) => r.provider === mine && r.providerRef && (r.status === "issued" || r.status === "paid")).slice(0, opts.providerLimit ?? 50);
      for (const r of candidates) {
        try {
          const s = await stripe.retrieveInvoice(r.providerRef!);
          providerChecked++;
          r.providerStatus = s.status;
          const disagree =
            s.status === "paid" && r.status !== "paid"
              ? "Stripe reports this invoice paid; no payment webhook was applied here. Use “Sync from Stripe”."
              : s.status === "void" && r.status !== "void"
                ? "Stripe reports this invoice void; it is still open here."
                : s.status === "open" && r.status === "paid"
                  ? "Recorded as paid here, but still open in Stripe."
                  : s.status === "paid" && r.status === "paid" && Number(s.amount_paid) !== r.paidCents
                    ? `Stripe collected ${money(Number(s.amount_paid), r.currency)}; ${money(r.paidCents, r.currency)} is recorded here.`
                    : null;
          if (disagree) {
            r.issues.push(disagree);
            r.category = "mismatched";
          }
        } catch (e) {
          r.providerStatus = "unreachable";
          providerNote = `Some invoices could not be read from Stripe: ${e instanceof Error ? e.message.slice(0, 160) : String(e)}`;
        }
      }
    }
  }

  const providerEvents = (
    await db.all<{ external_id: string; type: string; status: string; detail: string | null; received_at: string }>(
      "SELECT external_id, type, status, detail, received_at FROM webhook_events WHERE provider = 'stripe' AND (status = 'failed' OR (status = 'ignored' AND detail LIKE 'no invoice%') OR (status = 'ignored' AND detail LIKE 'charge % is not linked%')) ORDER BY received_at DESC LIMIT 50",
    )
  ).map((e) => ({ externalId: e.external_id, type: e.type, status: e.status, detail: e.detail, receivedAt: e.received_at }));

  const live = out.filter((r) => !r.test);
  const sum = (cat: ReconCategory): ReconTotals => {
    const xs = live.filter((r) => r.category === cat);
    return { count: xs.length, amountCents: xs.reduce((s, r) => s + (cat === "paid" ? r.paidCents : r.balanceCents || r.amountCents), 0) };
  };
  return {
    rows: out,
    totals: {
      paid: sum("paid"),
      unpaid: sum("unpaid"),
      overdue: sum("overdue"),
      mismatched: sum("mismatched"),
      collectedCents: live.reduce((s, r) => s + r.paidCents, 0),
      creditedCents: live.reduce((s, r) => s + r.creditedCents, 0),
      refundedCents: live.reduce((s, r) => s + r.refundedCents, 0),
    },
    excludedTest: out.length - live.length,
    providerEvents,
    providerChecked,
    providerNote,
  };
}
