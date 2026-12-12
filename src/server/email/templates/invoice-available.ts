import type { Template } from "./types";
import { first, formatDay, formatMoney } from "./types";
import type { Remittance } from "../../payments/bank-transfer";

export type InvoiceAvailableData = {
  name: string;
  number: string;
  description: string;
  amountCents: number;
  currency: string;
  dueAt?: string | null;
  /** Stripe's hosted payment page, when the invoice offers one. */
  url?: string | null;
  testMode?: boolean;
  /** Bank transfer, when the invoice offers it (payments/bank-transfer.ts). */
  remittance?: Remittance | null;
};

/** The lines a client needs to pay by bank transfer, or a note when there are none to show. */
function bankTransfer(r: Remittance | null | undefined): { paragraph?: string; block?: { title: string; lines: string[] } } {
  if (!r) return {};
  if (r.kind === "test") return { paragraph: r.note };
  if (r.kind === "contact") return { paragraph: `To pay by bank transfer, quote ${r.reference} as the payment reference. ${r.note}` };
  return {
    paragraph: `To pay by bank transfer, use the details below and quote ${r.reference} as the payment reference so we can match your payment.`,
    block: { title: "Bank transfer", lines: [...r.lines, `Payment reference: ${r.reference}`] },
  };
}

export const invoiceAvailable: Template<InvoiceAvailableData> = {
  name: "invoice_available",
  label: "Invoice available",
  when: "When an invoice is issued with a secure payment page, bank-transfer details, or both.",
  sample: {
    name: "Dana Sample",
    number: "INV-0000",
    description: "Sample milestone: discovery and architecture",
    amountCents: 250000,
    currency: "USD",
    dueAt: "2027-01-31T00:00:00.000Z",
    url: "https://example.com/invoice/sample",
    testMode: false,
    remittance: { kind: "instructions", lines: ["Account holder: Sample Company LLC", "Bank: Example Bank", "Routing: 000000000 · Account: 000000000"], reference: "INV-0000" },
  },
  render: (d) => {
    const bank = bankTransfer(d.remittance);
    const bankOffered = !!d.remittance && d.remittance.kind !== "test";
    const how = d.url
      ? bankOffered
        ? "You can view, download and pay it on the secure payment page, or pay by bank transfer. Card details are entered on the payment provider's page and never reach us."
        : "You can view, download and pay it on the secure payment page. Card details are entered on the payment provider's page and never reach us."
      : bank.paragraph
        ? null
        : "Payment instructions follow from our accounting team.";
    return {
      subject: `${d.testMode ? "[Test] " : ""}Invoice ${d.number}: ${formatMoney(d.amountCents, d.currency)}`,
      preheader: `Invoice ${d.number} for ${formatMoney(d.amountCents, d.currency)}${d.dueAt ? `, due ${formatDay(d.dueAt)}` : ""}.`,
      heading: `${first(d.name)}, invoice ${d.number} is ready.`,
      paragraphs: [...(how ? [how] : []), ...(bank.paragraph ? [bank.paragraph] : []), ...(d.testMode ? ["This is a test-mode invoice. No real payment can be made and none is expected."] : [])],
      facts: [["Invoice", d.number], ["For", d.description], ["Amount", formatMoney(d.amountCents, d.currency)], ...(d.dueAt ? ([["Due", formatDay(d.dueAt)]] as [string, string][]) : [])],
      block: bank.block,
      action: d.url ? { label: "View and pay", url: d.url } : undefined,
      footnote: d.url ? "After payment, the same page shows your receipt." : "We confirm here once your payment is matched.",
    };
  },
};
