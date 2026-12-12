/**
 * Bank transfer: the second way a client pays an invoice.
 *
 * The remittance details (account holder, bank, routing/account or
 * IBAN/SWIFT) are configuration, never code: one secret environment
 * variable, BANK_TRANSFER_INSTRUCTIONS, holding a few short lines. They are
 * shown only to the client's billing roles in the portal and in the invoice
 * email, always with the invoice number as the payment reference. When the
 * variable is unset nothing is invented: the client is asked to contact us
 * for payment details.
 *
 * Test records (test companies, test invoices, Stripe test-mode invoices)
 * never show bank details: no real money is expected for them.
 *
 * Each issued invoice records which pathways it offers:
 *   bank_transfer  remittance instructions only (the manual issue)
 *   stripe         the Stripe hosted payment page only
 *   both           the hosted page and bank transfer
 * The default is bank transfer while Stripe is not configured, and both
 * once it is (test or live). Stripe is only ever offered when configured.
 */
import { stripeConfig } from "./stripe";

export type PaymentMethods = "bank_transfer" | "stripe" | "both";
export const PAYMENT_METHODS: readonly PaymentMethods[] = ["bank_transfer", "stripe", "both"];

export const PAYMENT_METHODS_LABEL: Record<PaymentMethods, string> = {
  bank_transfer: "Bank transfer",
  stripe: "Payment page",
  both: "Payment page and bank transfer",
};

export const CONTACT_FOR_PAYMENT = "Contact us for payment details.";

/** At most this many lines, each at most this long: a short block, not a document. */
export const MAX_LINES = 12;
export const MAX_LINE = 140;

export const isPaymentMethods = (v: unknown): v is PaymentMethods => typeof v === "string" && (PAYMENT_METHODS as readonly string[]).includes(v);
export const offersBankTransfer = (m: PaymentMethods) => m === "bank_transfer" || m === "both";
export const offersStripe = (m: PaymentMethods) => m === "stripe" || m === "both";

/**
 * Parse the configured instructions into display lines. Real newlines and a
 * literal "\n" (as many secret stores and .env files write them) both split
 * lines; control characters are dropped; blank lines are removed.
 */
export function parseInstructions(raw: string | null | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(/\r?\n|\\n/)
    .map((l) => l.replace(/\p{Cc}/gu, "").trim().slice(0, MAX_LINE))
    .filter(Boolean)
    .slice(0, MAX_LINES);
}

/** The configured remittance lines, or null when none are configured. Never logged. */
export function bankTransferInstructions(): string[] | null {
  const lines = parseInstructions(process.env.BANK_TRANSFER_INSTRUCTIONS);
  return lines.length ? lines : null;
}

/** Manifest format check: at least two lines (who and where), within the limits. */
export function validInstructions(raw: string): boolean {
  const lines = raw.split(/\r?\n|\\n/).map((l) => l.trim()).filter(Boolean);
  return lines.length >= 2 && lines.length <= MAX_LINES && lines.every((l) => l.length <= MAX_LINE);
}

/** What a new invoice offers unless someone chooses otherwise. */
export function defaultPaymentMethods(): PaymentMethods {
  return stripeConfig().ok ? "both" : "bank_transfer";
}

/** The pathways an existing invoice offers. Invoices issued before this column existed keep their behaviour. */
export function effectivePaymentMethods(stored: string | null | undefined, provider: string): PaymentMethods {
  if (isPaymentMethods(stored)) return stored;
  return provider.startsWith("stripe") ? "stripe" : "bank_transfer";
}

export type Remittance =
  /** Pay by bank transfer with these details, quoting `reference`. */
  | { kind: "instructions"; lines: string[]; reference: string }
  /** Bank transfer is offered but no details are configured. */
  | { kind: "contact"; reference: string; note: string }
  /** A test record: no payment is expected, so no bank details are shown. */
  | { kind: "test"; note: string };

/**
 * Remittance for one open invoice, or null when it does not offer bank
 * transfer or is no longer payable. The invoice number is the reference.
 */
export function remittanceFor(inv: { number: string; status: string; methods: PaymentMethods; testRecord: boolean }): Remittance | null {
  if (inv.status !== "issued" || !offersBankTransfer(inv.methods)) return null;
  if (inv.testRecord) return { kind: "test", note: "This is a test invoice: no payment is expected, so no bank details are shown." };
  const lines = bankTransferInstructions();
  if (!lines) return { kind: "contact", reference: inv.number, note: CONTACT_FOR_PAYMENT };
  return { kind: "instructions", lines, reference: inv.number };
}
