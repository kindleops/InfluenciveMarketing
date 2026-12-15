/* Server-side helpers for the Labs Pro pages: resolve a product's editions,
   licences and prices into plain, serialisable options for the client
   components, and its free resources through the generated catalogue (so a
   renamed resource is dropped rather than linked dead). */

import { EDITIONS, LICENCE_SCOPES, type Edition, type FreeRef, type LicenceScope, type Product } from "@/content/labs/products";
import { priceFor, priceWords } from "@/content/labs/price-source";
import { ENTRIES, type Entry } from "../discovery/catalog";

export type EditionOption = {
  edition: Edition;
  scope: LicenceScope;
  alternatives: LicenceScope[];
  price: { figure: string | null; note: string };
};

export function editionOptions(p: Product): EditionOption[] {
  return EDITIONS.filter((e) => p.editions.includes(e.id)).map((edition) => ({
    edition,
    scope: LICENCE_SCOPES[edition.licence],
    alternatives: (edition.alternatives ?? []).map((a) => LICENCE_SCOPES[a]),
    price: priceWords(priceFor(p.slug, edition.id)),
  }));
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
