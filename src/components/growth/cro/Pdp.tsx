import { GRINDS, PRODUCT } from "./model";
import s from "./pdp.module.css";

/*
 * The roaster's product page as its visitors see it: the bag, the coffee's
 * name and notes, the price with the shipping line under it, grind and
 * purchase options, the cart button, and the shipping table further down.
 * Drawn at a fixed design size (640 by 480) and scaled by its container, so the click
 * map's coordinates land on the same words at every width.
 */

export function Bag({ small }: { small?: boolean }) {
  return (
    <svg viewBox="0 0 120 150" className={small ? s.bagSmall : s.bag} aria-hidden="true" focusable="false">
      <rect width="120" height="150" fill="#efe9df" />
      <ellipse cx="60" cy="136" rx="38" ry="5" fill="#000" opacity="0.12" />
      <path d="M30 34h60l6 98a4 4 0 0 1-4 4H28a4 4 0 0 1-4-4z" fill="#2f4a3c" />
      <path d="M30 34l4-12h52l4 12z" fill="#263d31" />
      <rect x="40" y="62" width="40" height="44" rx="2" fill="#f3ead8" />
      <path d="M48 76h24M48 84h18M48 92h22" stroke="#7a4b2a" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="60" cy="70" r="0" />
      <path d="M52 50c4-6 12-6 16 0" fill="none" stroke="#f3ead8" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function Pdp({ shipping, picked = 1 }: { shipping: string; picked?: number }) {
  return (
    <div className={s.page}>
      <div className={s.nav} data-part="nav">
        <b>Quenby</b>
        <span>Shop</span>
        <span>Subscriptions</span>
        <span>Brew guides</span>
        <span className={s.cart}>Cart (0)</span>
      </div>
      <div className={s.main}>
        <div className={s.photo}>
          <Bag />
        </div>
        <div className={s.buy}>
          <p className={s.crumb}>Shop / Single origin</p>
          <p className={s.name}>{PRODUCT.name}</p>
          <p className={s.notes}>{PRODUCT.notes}</p>
          <p className={s.price}>{PRODUCT.price}</p>
          <p className={s.ship} data-ship="">
            {shipping}
          </p>
          <p className={s.optLabel}>Grind</p>
          <div className={s.grinds}>
            {GRINDS.map((g, i) => (
              <span key={g} data-on={i === picked ? "" : undefined}>
                {g}
              </span>
            ))}
          </div>
          <div className={s.plans}>
            <span data-on="">
              <i /> One-time purchase
            </span>
            <span>
              <i /> Subscribe, every 2 weeks
            </span>
          </div>
          <span className={s.add}>Add to cart</span>
        </div>
      </div>
      <div className={s.table} data-part="table">
        <b>Shipping and returns</b>
        <span>Orders over $35</span>
        <span>Free</span>
        <span>Orders under $35</span>
        <span>$5.00</span>
      </div>
    </div>
  );
}
