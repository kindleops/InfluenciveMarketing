"use client";

import { useId, useRef, useState } from "react";
import type { EditionId, LicenceScope } from "@/content/labs/products";
import type { PriceWords } from "@/content/labs/price-source";
import { checkoutAdapter } from "./checkout-adapter";
import { LicenceCard } from "./LicenceCard";
import s from "./pro.module.css";

/* The order review: the order on the left, the licence to accept on the
   right, one action. Acceptance is required before the action does
   anything, and the error says so next to the box. Without a commerce
   backend (checkoutAdapter is null) the action reports "Test checkout not
   connected" and nothing else happens: no request, no storage, no charge. */

export type ReviewOrder = {
  product: string;
  productName: string;
  kind: string;
  edition: EditionId;
  editionName: string;
  editionScope: string;
  seats: string;
  version: string;
  updates: string;
  price: PriceWords;
  scope: LicenceScope;
  alternatives: LicenceScope[];
};

const TERMS = "No licence text drafted yet (counsel review)";

export function CheckoutReview({ order }: { order: ReviewOrder }) {
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState("");
  const [said, setSaid] = useState("");
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLInputElement>(null);
  const id = useId();

  const submit = async () => {
    setSaid("");
    if (!accepted) {
      setError("Accept the licence first: tick the box above.");
      box.current?.focus();
      return;
    }
    setError("");
    if (!checkoutAdapter) {
      setSaid("Test checkout not connected. Nothing was charged, stored or sent.");
      return;
    }
    setBusy(true);
    try {
      const r = await checkoutAdapter({ product: order.product, edition: order.edition, licenceTerms: TERMS, acceptedAt: new Date().toISOString() });
      if ("redirect" in r) window.location.assign(r.redirect);
      else setSaid(r.error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={s.review}>
      <section className={s.order} aria-labelledby="order-h">
        <h2 id="order-h" className={s.reviewHead}>
          Your order
        </h2>
        <p className={s.orderProduct}>{order.productName}</p>
        <p className={s.orderKind}>{order.kind}</p>
        <dl className={s.orderList}>
          <div>
            <dt>Edition</dt>
            <dd>
              {order.editionName}
              <span>{order.editionScope}</span>
            </dd>
          </div>
          <div>
            <dt>Seats</dt>
            <dd>{order.seats}</dd>
          </div>
          <div>
            <dt>Version</dt>
            <dd>{order.version}</dd>
          </div>
          <div>
            <dt>Updates</dt>
            <dd>{order.updates}</dd>
          </div>
          <div>
            <dt>Licence</dt>
            <dd>{order.scope.name}</dd>
          </div>
          <div className={s.orderTotal}>
            <dt>Price</dt>
            <dd>
              {order.price.label}
              <span>{order.price.note}</span>
            </dd>
          </div>
        </dl>
        <p className={s.orderSmall}>Tax, where it applies, is shown by the payment page before you pay. Nothing is charged until you confirm there.</p>
      </section>

      <section className={s.accept} aria-labelledby="accept-h">
        <h2 id="accept-h" className={s.reviewHead}>
          The licence
        </h2>
        <LicenceCard scope={order.scope} alternatives={order.alternatives} headingLevel={3} id="review-licence" />
        <p className={s.terms}>
          Licence text: <span>{TERMS}</span>
        </p>
        <div className={s.acceptBox} data-error={error ? "" : undefined}>
          <label className={s.consent}>
            <input
              ref={box}
              type="checkbox"
              checked={accepted}
              onChange={(e) => {
                setAccepted(e.target.checked);
                if (e.target.checked) setError("");
              }}
              aria-describedby={error ? `${id}-err` : undefined}
              aria-invalid={error ? true : undefined}
            />
            <span>I have read the licence for the {order.editionName.toLowerCase()} edition and accept it.</span>
          </label>
          {error ? (
            <p id={`${id}-err`} className={s.acceptError}>
              {error}
            </p>
          ) : null}
        </div>
        <button type="button" className={s.primary} onClick={submit} disabled={busy}>
          Continue to payment
        </button>
        <p className={s.reviewSaid} role="status" aria-live="polite">
          {said}
        </p>
        <p className={s.orderSmall}>Payment would happen on the payment provider&rsquo;s own page. Access is granted only when the provider confirms the payment to our server, never from this page.</p>
      </section>
    </div>
  );
}
