/* Server-side helpers for the Labs Pro pages: resolve a product's editions,
   licences and prices into plain, serialisable options for the client
   components, and its free resources through the generated catalogue (so a
   renamed resource is dropped rather than linked dead). */

import { EDITIONS, LICENCE_SCOPES, PRODUCTS, type Edition, type FreeRef, type LicenceScope, type Product } from "@/content/labs/products";
import { priceFor, priceWords, type PriceWords } from "@/content/labs/price-source";
import { checkoutAdapter } from "./checkout-adapter";
import { ENTRIES, type Entry } from "../discovery/catalog";

export type EditionOption = {
  edition: Edition;
  scope: LicenceScope;
  alternatives: LicenceScope[];
  price: PriceWords;
};

export function editionOptions(p: Product): EditionOption[] {
  return EDITIONS.filter((e) => p.editions.includes(e.id)).map((edition) => ({
    edition,
    scope: LICENCE_SCOPES[edition.licence],
    alternatives: (edition.alternatives ?? []).map((a) => LICENCE_SCOPES[a]),
    price: priceWords(priceFor(p.slug, edition.id)),
  }));
}

/** The price slot in a product's header: one figure when every edition shares
    it, "set per edition" when they differ, the missing-price words when none is set. */
export function priceSummary(options: EditionOption[]): string {
  const figures = options.filter((o) => !o.edition.byAgreement).map((o) => o.price.figure);
  if (figures.every((f) => f === null)) return priceWords(null).label;
  const set = new Set(figures);
  return set.size === 1 && figures[0] ? figures[0] : "Set per edition, below";
}

/** What the store index says about selling, read from the price source and
    the checkout seam rather than written by hand. */
export function sellingState(): { anyPrice: boolean; connected: boolean; line: string } {
  const anyPrice = PRODUCTS.some((p) => EDITIONS.some((e) => p.editions.includes(e.id) && priceFor(p.slug, e.id) !== null));
  const connected = checkoutAdapter !== null;
  const parts = [anyPrice ? "Prices shown are test prices" : "No prices are set", "the licences are with counsel", connected ? "checkout runs in test mode only" : "checkout is not connected"];
  return { anyPrice, connected, line: `Nothing here is on sale. ${parts[0]}, ${parts[1]}, and ${parts[2]}.` };
}

export function resolveRefs(refs: FreeRef[]): Entry[] {
  return refs.flatMap((r) => {
    const e = ENTRIES.find((x) => x.kind === r.kind && x.slug === r.slug);
    return e ? [e] : [];
  });
}

export const PRO = "/preview/labs/pro";
export const productHref = (slug: string) => `${PRO}/${slug}`;
export const checkoutHref = (slug: string, edition?: string) => `${PRO}/checkout?product=${slug}${edition ? `&edition=${edition}` : ""}`;

export const NUMERALS = ["I", "II", "III", "IV", "V", "VI"];
