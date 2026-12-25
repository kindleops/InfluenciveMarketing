import { Shot } from "@/components/optic/product/Shot";
import { GRINDS, PRODUCT } from "./model";
import s from "./pdp.module.css";

/*
 * The roaster's product page as its visitors see it: the bag, the coffee's
 * name and notes, the price with the shipping line under it, grind and
 * purchase options, the cart button, and the shipping table further down.
 * Drawn at a fixed design size (640 by 480) and scaled by its container, so the click
 * map's coordinates land on the same words at every width.
 */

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
          <Shot id="quenby-huila" />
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
