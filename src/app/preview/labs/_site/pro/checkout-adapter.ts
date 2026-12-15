/* The seam between the checkout review and a commerce backend.

   The review page builds a CheckoutRequest and hands it to the adapter. In
   this repository there is no adapter (null): the page says the test
   checkout is not connected and does nothing else. The shared commerce core
   (Phase II; doc 31 step LS3) supplies one that creates a hosted Checkout
   session on the server and returns its address. Entitlements are never
   granted here or anywhere in the browser: only the server's verified
   payment webhook grants them (F-18D §5, decision G5). */

import type { EditionId } from "@/content/labs/products";

export type CheckoutRequest = {
  product: string;
  edition: EditionId;
  /** The licence text version the buyer accepted (recorded before payment). */
  licenceTerms: string;
  /** ISO time of acceptance, as the browser saw it; the server records its own. */
  acceptedAt: string;
};

export type CheckoutResult = { redirect: string } | { error: string };

export type CheckoutAdapter = (request: CheckoutRequest) => Promise<CheckoutResult>;

/** No commerce backend in this repository. */
export const checkoutAdapter: CheckoutAdapter | null = null;
