/**
 * Stripe over its REST API (form-encoded, `fetch`, no SDK).
 *
 * Boundaries this module keeps:
 *   - Test mode by default. A live key (sk_live_ / rk_live_) is refused unless
 *     PAYMENTS_LIVE=on — an explicit authorization, not a side effect of a
 *     key being present.
 *   - Test records (`is_test`) never reach Stripe live mode.
 *   - Every POST carries an `Idempotency-Key` derived from our own record id
 *     and the action, so a retry (ours or the network's) never creates a
 *     second customer, invoice or line.
 *   - We create hosted invoices the client pays on Stripe's page. We never
 *     charge a card, never see or store card data, and never refund: refunds
 *     happen in the Stripe dashboard by a person and reach us as webhooks.
 *   - Requests pin `Stripe-Version` so response and webhook shapes are
 *     stable. Configure the webhook endpoint with the same API version.
 */

export const STRIPE_API = "https://api.stripe.com/v1";
export const STRIPE_VERSION = "2024-06-20";

export type StripeMode = "test" | "live";
export type StripeConfig = { ok: true; key: string; mode: StripeMode; reason?: undefined } | { ok: false; mode: StripeMode | null; reason: string };

/** Replaceable transport, so tests can assert request shape without a network. */
export const transport: { fetch: (url: string, init: RequestInit) => Promise<Response> } = {
  fetch: (url, init) => fetch(url, init),
};

export function stripeConfig(): StripeConfig {
  const key = process.env.STRIPE_SECRET_KEY?.trim() ?? "";
  if (!key) return { ok: false, mode: null, reason: "No payment provider: STRIPE_SECRET_KEY is not set. Invoices are recorded here and sent through your accounting system." };
  const m = key.match(/^(sk|rk)_(test|live)_/);
  if (!m) return { ok: false, mode: null, reason: "STRIPE_SECRET_KEY is not a Stripe secret or restricted key." };
  const mode = m[2] as StripeMode;
  if (mode === "live" && process.env.PAYMENTS_LIVE !== "on") return { ok: false, mode, reason: "A live Stripe key is configured but live payments are not authorized (PAYMENTS_LIVE is not on). Nothing is sent to Stripe." };
  return { ok: true, key, mode };
}

export class StripeError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
    readonly retryable = status === 429 || status >= 500 || status === 0,
  ) {
    super(message);
  }
}

/** Stripe's form encoding: nested objects as a[b], arrays as a[0][b]. */
export function formEncode(params: Record<string, unknown>): string {
  const out: string[] = [];
  const walk = (prefix: string, v: unknown) => {
    if (v === undefined || v === null) return;
    if (Array.isArray(v)) v.forEach((x, i) => walk(`${prefix}[${i}]`, x));
    else if (typeof v === "object") for (const [k, x] of Object.entries(v as Record<string, unknown>)) walk(prefix ? `${prefix}[${k}]` : k, x);
    else out.push(`${encodeURIComponent(prefix)}=${encodeURIComponent(String(v))}`);
  };
  walk("", params);
  return out.join("&");
}

export async function stripeRequest<T = Record<string, unknown>>(
  method: "GET" | "POST",
  path: string,
  params: Record<string, unknown> | null,
  opts: { idempotencyKey?: string; testRecord?: boolean } = {},
): Promise<T> {
  const cfg = stripeConfig();
  if (!cfg.ok) throw new StripeError(cfg.reason, 0, "not_configured", false);
  if (opts.testRecord && cfg.mode === "live") throw new StripeError("Test records never reach Stripe live mode.", 0, "test_record_live", false);
  if (method === "POST" && !opts.idempotencyKey) throw new StripeError("Every Stripe POST needs an idempotency key.", 0, "no_idempotency_key", false);
  const body = params ? formEncode(params) : "";
  const url = method === "GET" && body ? `${STRIPE_API}${path}?${body}` : `${STRIPE_API}${path}`;
  const headers: Record<string, string> = { Authorization: `Bearer ${cfg.key}`, "Stripe-Version": STRIPE_VERSION };
  if (method === "POST") {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    headers["Idempotency-Key"] = opts.idempotencyKey!;
  }
  let res: Response;
  try {
    res = await transport.fetch(url, { method, headers, body: method === "POST" ? body : undefined, signal: AbortSignal.timeout(15_000), cache: "no-store" });
  } catch (e) {
    throw new StripeError(`Stripe could not be reached: ${e instanceof Error ? e.message : String(e)}`, 0, "network", true);
  }
  const data = (await res.json().catch(() => ({}))) as { error?: { message?: string; code?: string } } & T;
  if (!res.ok) throw new StripeError(data.error?.message ?? `Stripe answered ${res.status}.`, res.status, data.error?.code);
  return data;
}

/* ---- Objects we use -------------------------------------------------------- */

export type StripeInvoice = {
  id: string;
  object: "invoice";
  status: "draft" | "open" | "paid" | "uncollectible" | "void";
  number: string | null;
  hosted_invoice_url: string | null;
  invoice_pdf: string | null;
  amount_due: number;
  amount_paid: number;
  amount_remaining: number;
  currency: string;
  livemode: boolean;
  metadata: Record<string, string>;
  status_transitions?: { paid_at?: number | null; voided_at?: number | null; finalized_at?: number | null };
  /** True when the invoice was marked paid outside Stripe (e.g. a bank transfer we recorded). */
  paid_out_of_band?: boolean;
};

export type StripeCharge = {
  id: string;
  object: "charge";
  amount: number;
  amount_refunded: number;
  invoice?: string | null;
  refunded: boolean;
  livemode: boolean;
  metadata?: Record<string, string>;
};

export type StripeEvent = { id: string; type: string; livemode: boolean; created: number; data: { object: Record<string, unknown> } };

export type InvoiceLine = { description: string; amountCents: number };

export async function createCustomer(c: { companyId: string; name: string; email?: string | null; testRecord: boolean }) {
  return stripeRequest<{ id: string }>(
    "POST",
    "/customers",
    { name: c.name.slice(0, 250), email: c.email || undefined, metadata: { company_id: c.companyId, is_test: c.testRecord ? "1" : "0" } },
    { idempotencyKey: `customer:${c.companyId}`, testRecord: c.testRecord },
  );
}

/**
 * A hosted invoice: draft → lines → finalize. `collection_method:
 * send_invoice` means Stripe hosts a payment page for the client; we do not
 * call /send, so Stripe emails nobody — we deliver the link ourselves.
 */
export async function createHostedInvoice(i: { invoiceId: string; number: string; customer: string; currency: string; lines: InvoiceLine[]; daysUntilDue: number; testRecord: boolean; kind: string }) {
  if (!i.lines.length) throw new StripeError("An invoice needs at least one line.", 0, "no_lines", false);
  const opts = (action: string) => ({ idempotencyKey: `${i.invoiceId}:${action}`, testRecord: i.testRecord });
  const draft = await stripeRequest<StripeInvoice>(
    "POST",
    "/invoices",
    {
      customer: i.customer,
      currency: i.currency.toLowerCase(),
      collection_method: "send_invoice",
      days_until_due: Math.max(1, Math.min(365, Math.round(i.daysUntilDue))),
      auto_advance: false,
      pending_invoice_items_behavior: "exclude",
      description: `Invoice ${i.number}`,
      metadata: { invoice_id: i.invoiceId, number: i.number, kind: i.kind, is_test: i.testRecord ? "1" : "0" },
    },
    opts("invoice.create"),
  );
  for (const [n, line] of i.lines.entries()) {
    await stripeRequest("POST", "/invoiceitems", { customer: i.customer, invoice: draft.id, currency: i.currency.toLowerCase(), amount: line.amountCents, description: line.description.slice(0, 500), metadata: { invoice_id: i.invoiceId } }, opts(`line:${n}`));
  }
  return stripeRequest<StripeInvoice>("POST", `/invoices/${encodeURIComponent(draft.id)}/finalize`, { auto_advance: false }, opts("invoice.finalize"));
}

export async function retrieveInvoice(providerRef: string) {
  return stripeRequest<StripeInvoice>("GET", `/invoices/${encodeURIComponent(providerRef)}`, null);
}

export async function voidInvoice(invoiceId: string, providerRef: string, testRecord: boolean) {
  return stripeRequest<StripeInvoice>("POST", `/invoices/${encodeURIComponent(providerRef)}/void`, null, { idempotencyKey: `${invoiceId}:invoice.void`, testRecord });
}

/**
 * Close a hosted invoice that the client paid another way (a bank transfer a
 * person recorded), so its payment page can no longer take a second payment.
 * Moves no money and touches no card: Stripe only records the invoice as
 * paid out of band. Idempotent on our invoice id.
 */
export async function markPaidOutOfBand(invoiceId: string, providerRef: string, testRecord: boolean) {
  return stripeRequest<StripeInvoice>("POST", `/invoices/${encodeURIComponent(providerRef)}/pay`, { paid_out_of_band: true }, { idempotencyKey: `${invoiceId}:invoice.paid_out_of_band`, testRecord });
}

export type StripeCreditNote = { id: string; object: "credit_note"; amount: number; invoice: string; livemode: boolean; status?: string };

/**
 * A credit note against a finalized hosted invoice. Never moves money:
 *   open invoice  `amount` lowers what the client still owes
 *   paid invoice  `credit_amount` goes to the customer's Stripe balance and
 *                 is used against their next invoice; no refund is created
 * Idempotent on our own credit note id.
 */
export async function createCreditNote(c: { creditId: string; invoiceProviderRef: string; amountCents: number; invoicePaid: boolean; reason: string; testRecord: boolean }) {
  if (!Number.isInteger(c.amountCents) || c.amountCents <= 0) throw new StripeError("A credit note needs a positive amount.", 0, "bad_amount", false);
  const params: Record<string, unknown> = {
    invoice: c.invoiceProviderRef,
    memo: c.reason.slice(0, 500),
    metadata: { credit_note_id: c.creditId, is_test: c.testRecord ? "1" : "0" },
  };
  if (c.invoicePaid) params.credit_amount = c.amountCents;
  else params.amount = c.amountCents;
  return stripeRequest<StripeCreditNote>("POST", "/credit_notes", params, { idempotencyKey: `${c.creditId}:credit_note.create`, testRecord: c.testRecord });
}
