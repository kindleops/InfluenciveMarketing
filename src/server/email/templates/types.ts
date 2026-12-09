import type { EmailContent } from "../layout";

export type Template<D> = {
  name: string;
  label: string;
  /** When the system sends it. */
  when: string;
  /** Fictional sample data for the staff preview; clearly a sample. */
  sample: D;
  render: (d: D) => EmailContent;
};

export const first = (name: string | null | undefined) => (name?.trim().split(/\s+/)[0] || "there");

export const formatMoney = (cents: number, currency = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: 2 }).format(cents / 100);

export const formatDay = (iso: string | null | undefined) =>
  iso ? new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(iso)) : "";
