import type { Template } from "./types";
import { first, formatDay, formatMoney } from "./types";

export type InvoiceAvailableData = { name: string; number: string; description: string; amountCents: number; currency: string; dueAt?: string | null; url?: string | null; testMode?: boolean };

export const invoiceAvailable: Template<InvoiceAvailableData> = {
  name: "invoice_available",
  label: "Invoice available",
  when: "When an invoice with a secure payment page is issued.",
  sample: { name: "Dana Sample", number: "INV-0000", description: "Sample milestone: discovery and architecture", amountCents: 250000, currency: "USD", dueAt: "2027-01-31T00:00:00.000Z", url: "https://example.com/invoice/sample", testMode: true },
  render: (d) => ({
    subject: `${d.testMode ? "[Test] " : ""}Invoice ${d.number}: ${formatMoney(d.amountCents, d.currency)}`,
    preheader: `Invoice ${d.number} for ${formatMoney(d.amountCents, d.currency)}${d.dueAt ? `, due ${formatDay(d.dueAt)}` : ""}.`,
    heading: `${first(d.name)}, invoice ${d.number} is ready.`,
    paragraphs: [
      d.url ? "You can view, download and pay it on the secure payment page. Card details are entered on the payment provider's page and never reach us." : "Payment instructions follow from our accounting team.",
      ...(d.testMode ? ["This is a test-mode invoice. No real payment can be made and none is expected."] : []),
    ],
    facts: [["Invoice", d.number], ["For", d.description], ["Amount", formatMoney(d.amountCents, d.currency)], ...(d.dueAt ? ([["Due", formatDay(d.dueAt)]] as [string, string][]) : [])],
    action: d.url ? { label: "View and pay", url: d.url } : undefined,
    footnote: "After payment, the same page shows your receipt.",
  }),
};
