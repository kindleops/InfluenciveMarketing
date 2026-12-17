import type { CSSProperties } from "react";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./margin.module.css";

/*
 * Analytics: what an average Dutch oven order leaves Hartwold, as a
 * waterfall from revenue down to contribution margin. The pointer switches
 * from first orders to repeat orders: product cost and shipping hold, the
 * cost of acquiring the customer all but goes, and the margin grows to
 * match. Bars and totals are the same dollars. The figures are working
 * data in a fictional store's report, not a result.
 */

type Step = { name: string; first: number; repeat: number };
const STEPS: Step[] = [
  { name: "Revenue", first: 245, repeat: 245 },
  { name: "Product cost", first: -84, repeat: -84 },
  { name: "Shipping", first: -19, repeat: -19 },
  { name: "Fees", first: -8, repeat: -8 },
  { name: "Discount", first: -12, repeat: 0 },
  { name: "Acquisition", first: -64, repeat: -6 },
];
const total = (k: "first" | "repeat") => STEPS.reduce((a, s) => a + s[k], 0);
const MAX = 245;

/** Where each bar starts and how tall it is, as fractions of the revenue. */
function layout(key: "first" | "repeat") {
  let run = 0;
  const bars = STEPS.map((st) => {
    const v = st[key];
    const top = v >= 0 ? run + v : run;
    const h = Math.abs(v);
    run += v;
    return { top: 1 - top / MAX, h: h / MAX, v };
  });
  bars.push({ top: 1 - run / MAX, h: run / MAX, v: run });
  return bars;
}

export function Margin() {
  const a = layout("first");
  const b = layout("repeat");
  const names = [...STEPS.map((x) => x.name), "Margin"];
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Contribution margin per order</span>
        <span className={k.soft}>Hartwold · The Dutch Oven · this quarter</span>
        <span className={`${s.seg} ${k.push}`}>
          <span>
            <i className={m.out} style={at(1500, 260)} aria-hidden="true" />
            <span className={s.off}>First orders</span>
          </span>
          <span {...cue(1400)}>
            <i className={m.fade} style={at(1500, 260)} aria-hidden="true" />
            Repeat orders
          </span>
        </span>
      </div>
      <div className={s.body}>
        <div className={s.chart} role="img" aria-label={`Repeat orders: $245 revenue leaves $${total("repeat")} after product cost, shipping, fees and acquisition.`}>
          {names.map((n, i) => (
            <div key={n} className={s.col} data-total={i === names.length - 1 ? "" : undefined} data-neg={i > 0 && i < names.length - 1 ? "" : undefined}>
              <span className={s.plot}>
                <span
                  className={s.bar}
                  style={{ ...at(150 + i * 70, 600), "--t1": a[i].top, "--h1": a[i].h, "--t2": b[i].top, "--h2": b[i].h, "--sw": `${1500 + i * 40}ms` } as CSSProperties}
                />
              </span>
              <span className={`${s.value} ${k.block} ${k.num}`}>
                {a[i].v === b[i].v ? (
                  <span>{a[i].v < 0 ? `\u2212$${-a[i].v}` : `$${a[i].v}`}</span>
                ) : (
                  <>
                    <span className={m.out} style={at(1500 + i * 40, 160)}>{a[i].v < 0 ? `\u2212$${-a[i].v}` : `$${a[i].v}`}</span>
                    <span className={m.swap} style={at(1560 + i * 40)}>{b[i].v < 0 ? `\u2212$${-b[i].v}` : `$${b[i].v}`}</span>
                  </>
                )}
              </span>
              <span className={s.name}>{n}</span>
            </div>
          ))}
        </div>
        <p className={s.note}>
          <span className={k.block}>
            <span className={m.out} style={at(1500, 160)}>A first order pays for the customer it brought in.</span>
            <span className={m.swap} style={at(1580)}>The second order keeps what the first one spent.</span>
          </span>
          <span className={k.soft}>Store, ad accounts and shipping invoices, joined nightly</span>
        </p>
      </div>
    </div>
  );
}
