import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import { Logo } from "../../screen-kit/Logo";
import { Braiser, DutchOven, Skillet } from "../Art";
import s from "./wholesale.module.css";

/*
 * Apps & platforms: the wholesale portal Quenby's stockists reorder from,
 * and the service behind it. A kitchen shop adds a case and places the
 * order; on the right the back end does its work in order: stock reserved
 * at the warehouse, the invoice raised on terms in the accounting system,
 * the shipment requested, and the storefront's stock brought down so the
 * website never sells what the shop has taken. Quenby and Pell & Larch
 * are fictional.
 */

const LINES = [
  { name: "The Dutch Oven, 5.5 qt · Juniper", pack: "Case of 4", from: 2, to: 3, art: <DutchOven id="qws-a" enamel="juniper" />, cue: true },
  { name: "The Braiser, 3.5 qt · Oat", pack: "Case of 4", from: 1, to: 1, art: <Braiser id="qws-b" enamel="oat" /> },
  { name: "Carbon Steel Skillet, 10 in", pack: "Case of 6", from: 2, to: 2, art: <Skillet id="qws-c" /> },
];

const EVENTS = [
  { t: "order.created", d: "Pell & Larch · 6 cases · $2,964", at: 1650 },
  { t: "stock.reserved", d: "Reno warehouse · 30 units held", at: 1900 },
  { t: "invoice.created", d: "Net 30 · due Jun 3", at: 2150, logo: "quickbooks" as const },
  { t: "shipment.requested", d: "Pickup Wed, May 5", at: 2400 },
  { t: "storefront.stock", d: "Dutch Oven · Juniper: 412 → 400", at: 2650, logo: "shopify" as const },
];

export function Wholesale() {
  return (
    <div className={s.app}>
      <section className={s.portal}>
        <header className={s.pHead}>
          <span className={s.word}>Quenby</span>
          <span className={s.who}>Wholesale · Pell &amp; Larch Kitchen Supply</span>
        </header>
        <p className={s.pTitle}>Reorder</p>
        <ul className={s.lines} role="list">
          {LINES.map((l) => (
            <li key={l.name} className={s.line}>
              <span className={s.img}>{l.art}</span>
              <span className={s.lText}>
                <b>{l.name}</b>
                <span>{l.pack}</span>
              </span>
              <span className={s.qty}>
                <span aria-hidden="true">−</span>
                <span className={`${s.n} ${k.stack}`}>
                  {l.cue ? (
                    <>
                      <span className={m.out} style={at(900, 140)}>{l.from}</span>
                      <span className={m.swap} style={at(950)}>{l.to}</span>
                    </>
                  ) : (
                    <span>{l.to}</span>
                  )}
                </span>
                <span aria-hidden="true" {...(l.cue ? cue(850) : {})}>
                  +
                </span>
              </span>
            </li>
          ))}
        </ul>
        <div className={s.pFoot}>
          <span className={k.num}>
            6 cases ·{" "}
            <span className={k.stack}>
              <span className={m.out} style={at(950, 140)}>$2,474</span>
              <span className={m.swap} style={at(1000)}>$2,964</span>
            </span>
          </span>
          <span className={s.place} {...cue(1500)}>
            <span className={m.press} style={at(1500)}>
              <span className={k.stack}>
                <span className={m.out} style={at(1620, 140)}>Place order</span>
                <span className={m.swap} style={at(1680)}>Order placed</span>
              </span>
            </span>
          </span>
        </div>
      </section>

      <section className={s.ops} aria-label="What the back end did">
        <p className={s.oHead}>
          Order service <span>Events, newest last</span>
        </p>
        <ol className={s.events}>
          {EVENTS.map((e) => (
            <li key={e.t} className={`${s.event} ${m.rise}`} style={at(e.at, 320)}>
              <code>{e.t}</code>
              <span>{e.d}</span>
              {e.logo && <Logo slug={e.logo} size={13} />}
            </li>
          ))}
        </ol>
        <p className={`${s.oFoot} ${m.fade}`} style={at(2900)}>
          Five systems updated from one order, in order.
        </p>
      </section>
    </div>
  );
}
