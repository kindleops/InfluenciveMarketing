import { Tally } from "../../ServiceMap";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import { Braiser, DutchOven, Skillet } from "../Art";
import s from "./paid.module.css";

/*
 * Paid media for a store: Hartwold's shopping campaign being set to bid on
 * what an order leaves after product cost and shipping rather than on its
 * revenue, so the budget follows the pots that pay for themselves and a
 * spare knob stops buying clicks. Nothing here has run: the moment is the
 * set-up. Hartwold is fictional.
 */

const ROWS = [
  { name: "The Dutch Oven, 5.5 qt", price: 245, margin: 118, group: "Lead" },
  { name: "The Braiser, 3.5 qt", price: 210, margin: 96, group: "Lead" },
  { name: "Carbon Steel Skillet, 10 in", price: 95, margin: 41, group: "Support" },
  { name: "Brass knob, spare", price: 18, margin: 3, group: "Lead", out: true },
];

export function Paid() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={k.top}>
        <span className={k.brand}>
          <span className={k.mark}>H</span>
          Hartwold
        </span>
        <span className={s.crumb}>Shopping · Cookware, all colors</span>
        <span className={`${k.chip} ${k.push}`}>Draft</span>
      </div>

      <div className={s.body}>
        <div className={s.main}>
          <section className={`${k.panel} ${s.goal}`}>
            <p className={k.label}>Bid for</p>
            <span className={s.seg}>
              <span>
                <i className={m.out} style={at(600, 240)} aria-hidden="true" />
                <span className={s.optOff}>Revenue</span>
              </span>
              <span {...cue(500)}>
                <i className={m.fade} style={at(600, 240)} aria-hidden="true" />
                Margin after shipping
              </span>
            </span>
          </section>

          <section className={`${k.panel} ${s.feed}`}>
            <p className={s.feedHead}>
              <span className={k.label}>Products</span>
              <span className={k.soft}>
                Lead products: $<Tally moment="paid" value={1120} from={1050} at={1750} length={500} /> a day
              </span>
            </p>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th className={m.mark} style={at(700, 320, { "--mark-from": "transparent" })}>Margin</th>
                  <th>Group</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr key={r.name} data-out={r.out ? "" : undefined}>
                    <td>{r.name}</td>
                    <td className={k.num}>${r.price}</td>
                    <td className={`${k.num} ${s.margin}`}>${r.margin}</td>
                    <td {...(r.out ? cue(1500) : {})}>
                      {r.out ? (
                        <span className={k.stack}>
                          <span className={`${s.group} ${m.out}`} style={at(1620, 140)}>Lead</span>
                          <span className={`${s.group} ${s.excluded} ${m.swap}`} style={at(1680)}>Excluded</span>
                        </span>
                      ) : (
                        <span className={s.group} data-g={r.group}>{r.group}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>

        <div className={s.side}>
          <p className={k.label}>Previews</p>
          <div className={s.shop}>
            <span className={s.shopImg}>
              <DutchOven id="qpd-a" enamel="juniper" />
            </span>
            <span className={s.shopText}>
              <b>The Dutch Oven, 5.5 qt</b>
              <span className={s.shopPrice}>$245</span>
              <span>Hartwold · Free returns</span>
            </span>
          </div>
          <div className={s.feedAd}>
            <p className={s.adHead}>
              <span className={k.mark}>H</span>
              <span>
                <b>hartwold</b>
                <small>Sponsored</small>
              </span>
            </p>
            <div className={s.carousel}>
              <span>
                <DutchOven id="qpd-b" enamel="clay" />
                <small>Dutch Oven · $245</small>
              </span>
              <span>
                <Braiser id="qpd-c" enamel="oat" />
                <small>Braiser · $210</small>
              </span>
              <span>
                <Skillet id="qpd-d" />
                <small>Skillet · $95</small>
              </span>
            </div>
          </div>
          <p className={`${s.note} ${m.rise}`} style={at(2300)}>
            Spare parts stay in search for people who ask for them, not in ads.
          </p>
        </div>
      </div>
    </div>
  );
}
