/* Ascervon Labs: where a product page gets a price from.

   This public repository holds no prices (HANDOFF §3; F-18D §6: prices stay
   configurable and unpublished). priceFor() is the one place a page asks for
   one, and here it always answers null: the pages then say that pricing is to
   not set. The commerce module (Phase II's catalogue, with amounts in the
   database only) replaces this implementation and supplies test-mode prices
   for the test checkout; it never writes an amount into this file.

   The page code must handle null everywhere. */

import type { EditionId } from "./products";

/** A sellable price, shaped like doc 40's product_prices row (amounts live
    in the database only; none is ever written in this repository). */
export type Price = {
  /** Integer amount in the currency's minor unit (amount_minor). */
  amountMinor: number;
  /** ISO 4217 code. */
  currency: string;
  /** One-time, or the renewal cadence of a subscription (cadence). */
  cadence: "one_time" | "month" | "year";
  /** True while payments are in test mode (is_test); live prices need the founder's decision (act.stripe_live). */
  isTest: boolean;
  /** How long updates are included, in months, if the price includes them. */
  updatesMonths?: number;
};

/** The price of one edition of one product, or null when none is set. Null in
    this repository. Asynchronous because the real source is the commerce
    module's database query. */
export async function priceFor(slug: string, edition: EditionId): Promise<Price | null> {
  void slug;
  void edition;
  return null;
}

/** The one phrasing for a missing price, everywhere on Labs Pro. */
export const PRICE_NOT_SET = "Price not set";

export type PriceWords = {
  /** The formatted amount, or null when no price is set. */
  figure: string | null;
  /** What to show in a price slot: the figure, or the words for a missing price. */
  label: string;
  note: string;
};

/** The words a page shows for a price: honest about null and about test mode. */
export function priceWords(price: Price | null): PriceWords {
  if (!price) return { figure: null, label: PRICE_NOT_SET, note: "Prices are set before release and shown here before anyone can buy." };
  const fmt = new Intl.NumberFormat("en-GB", { style: "currency", currency: price.currency });
  const figure = fmt.format(price.amountMinor / 10 ** (fmt.resolvedOptions().maximumFractionDigits ?? 2));
  const per = price.cadence === "one_time" ? "one-time" : `per ${price.cadence}`;
  return { figure, label: figure, note: price.isTest ? `Test price, ${per}: not an offer, nothing can be charged` : per };
}
