import type { CSSProperties } from "react";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import { DutchOven } from "../Art";
import s from "./cro.module.css";

/*
 * Conversion: where phone shoppers leave Hartwold's product page, read from
 * the funnel by device, and the change designed for it: shipping and
 * returns moved up beside the price, on phones only. The test plan names
 * the figure that decides it and the guardrail; the pointer starts it.
 * There is no result here, only the design. Hartwold is fictional.
 */

const FUNNEL = [
  { step: "Product page", desk: 1, phone: 1 },
  { step: "Added to cart", desk: 0.21, phone: 0.11, flag: true },
  { step: "Checkout", desk: 0.12, phone: 0.07 },
  { step: "Paid", desk: 0.09, phone: 0.05 },
];

export function Cro() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={k.top}>
        <span className={k.brand}>Phone product page: shipping by the price</span>
        <span className={`${k.chip} ${k.push}`}>
          <span className={k.stack}>
            <span className={m.out} style={at(2600, 160)}>Draft</span>
            <span className={m.swap} style={at(2660)}>Running on phones</span>
          </span>
        </span>
      </div>
      <div className={s.body}>
        <section className={s.funnel}>
          <p className={s.legend}>
            <span data-k="desk">Desktop</span>
            <span data-k="phone">Phone</span>
            <span className={k.soft}>Out of every product-page visit, last 30 days</span>
          </p>
          {FUNNEL.map((f, i) => (
            <div key={f.step} className={s.row} data-flag={f.flag ? "" : undefined}>
              <span className={s.step}>{f.step}</span>
              <span className={s.bars}>
                <span className={`${s.bar} ${m.grow}`} data-k="desk" style={{ ...at(200 + i * 80, 600), "--v": f.desk } as CSSProperties} />
                <span className={`${s.bar} ${m.grow}`} data-k="phone" style={{ ...at(260 + i * 80, 600), "--v": f.phone } as CSSProperties} />
              </span>
            </div>
          ))}
          <p className={`${s.finding} ${m.rise}`} style={at(1000)}>
            On phones, half as many add to cart. Shipping and returns sit below the fold there.
          </p>
        </section>

        <section className={s.variant}>
          <div className={s.phone}>
            <span className={s.pImg}>
              <DutchOven id="qcr-v" enamel="juniper" />
            </span>
            <b>The Dutch Oven, 5.5 qt</b>
            <span className={s.price}>$245</span>
            <span className={`${s.ship} ${m.rise}`} style={at(1400, 380)}>
              Ships tomorrow · Free returns for 30 days
            </span>
            <span className={s.add}>Add to cart</span>
          </div>
          <dl className={s.plan}>
            <div>
              <dt>Decides it</dt>
              <dd>Orders per 1,000 phone visits</dd>
            </div>
            <div>
              <dt>Guardrail</dt>
              <dd>Returns must not rise</dd>
            </div>
          </dl>
          <span className={`${k.btn} ${m.out}`} style={at(2600, 200)} {...cue(2450)}>
            <span className={m.press} style={at(2450)}>Start test</span>
          </span>
        </section>
      </div>
    </div>
  );
}
