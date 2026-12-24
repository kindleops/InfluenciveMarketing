import type { CSSProperties, ReactNode } from "react";
import o from "../optic.module.css";
import { DEFAULTS, usd, work } from "./model";
import s from "./cheapleads.module.css";

/*
 * What one customer cost, twice, as the leads that were paid for: fifty cards
 * at $150 and eight at $600, every card as thick as its price, the customer
 * on top in indigo. Both stacks are drawn to one scale, so the thread pulled
 * level at the $5,400 allowance settles the argument by itself.
 */
const CARD = 150; // the thickness of the thinnest card, in dollars: the unit everything is measured in
const CAMPAIGNS = [
  { leads: 50, price: 150 },
  { leads: 8, price: 600 },
];

/* How far each card was put down from true, in pixels, and how white it is. The same every time. */
const hand = (i: number, seed: number) => {
  const r = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453;
  return (r - Math.floor(r)) * 2 - 1;
};

function Stack({ leads, price, seed }: { leads: number; price: number; seed: number }) {
  return (
    <div className={s.stack} aria-hidden="true" style={{ "--n": price / CARD } as CSSProperties}>
      {Array.from({ length: leads }, (_, i) => (
        <i key={i} style={{ "--x": (hand(i, seed) * (hand(i, seed + 5) > 0.72 ? 7 : 3)).toFixed(1), "--l": Math.round((hand(i, seed + 9) + 1) * 9) } as CSSProperties} />
      ))}
    </div>
  );
}

export function CheapLeads({ children }: { children: ReactNode }) {
  const line = work(DEFAULTS).cost;
  return (
    <div className={s.scene} data-wide="" style={{ "--line": line / CARD } as CSSProperties}>
      <div className={`${o.wrap} ${s.set}`}>
        <div className={s.title}>{children}</div>
        <p className={s.allowance}>
          <b>{usd(line)}</b> <span>the allowance in our example</span>
        </p>
        {CAMPAIGNS.map((c, i) => (
          <figure key={c.price} className={s.campaign} data-i={i}>
            <Stack {...c} seed={i + 2} />
            <figcaption>
              <b className={o.headline}>{usd(c.leads * c.price)}</b>
              <span>
                {c.leads} leads at {usd(c.price)}, <em>one customer</em>
              </span>
            </figcaption>
          </figure>
        ))}
        <span className={s.thread} aria-hidden="true" />
      </div>
    </div>
  );
}
