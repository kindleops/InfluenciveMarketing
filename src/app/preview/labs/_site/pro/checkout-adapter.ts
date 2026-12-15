/* The seam between the checkout review and a commerce backend.

   The review page builds a CheckoutRequest and hands it to the adapter. In
   this repository there is no adapter (null): the page says the test
   checkout is not connected and does nothing else. The shared commerce core
   (Phase II; doc 31 step LS3) supplies one that creates a hosted Checkout
   session on the server and returns its address. Entitlements are never
   granted here or anywhere in the browser: only the server's verified
   payment webhook grants them (F-18D §5, decision G5). */

import type { EditionId } from "@/content/labs/products";

/** What the browser may say: which product and edition, and that the box
    was ticked. Which licence terms version was shown, and when it was
    accepted, are decided and recorded by the server, never taken from the
    client. */
export type CheckoutRequest = {
  product: string;
  edition: EditionId;
  accepted: true;
};

export type CheckoutResult = { redirect: string } | { error: string };

export type CheckoutAdapter = (request: CheckoutRequest) => Promise<CheckoutResult>;

/** No commerce backend in this repository. */
export const checkoutAdapter: CheckoutAdapter | null = null;
