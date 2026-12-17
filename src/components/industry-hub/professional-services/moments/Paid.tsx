import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./paid.module.css";

/*
 * Paid media for a firm: the search terms that actually triggered the ads
 * last week, read line by line. The ones that came from people who will
 * never hire a CPA firm are added as negatives, so the budget goes to the
 * owners asking for a fractional CFO. Wexcombe is fictional; the figures
 * are its fictional working data.
 */

const TERMS = [
  { term: "outsourced cfo minneapolis", clicks: 31, cost: "$412", leads: 4, keep: true },
  { term: "fractional cfo for manufacturing company", clicks: 18, cost: "$266", leads: 3, keep: true },
  { term: "free tax filing", clicks: 22, cost: "$118", leads: 0, keep: false },
  { term: "cpa exam requirements minnesota", clicks: 14, cost: "$71", leads: 0, keep: false },
];

export function Paid() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Search terms · Advisory · CFO services</span>
        <span className={k.soft}>Last 7 days</span>
      </div>
      <div className={s.body}>
        <div className={s.table}>
          <div className={s.head}>
            <span>Search term</span>
            <span>Clicks</span>
            <span>Cost</span>
            <span>Consults</span>
          </div>
          {TERMS.map((t, i) => (
            <div key={t.term} className={`${s.row} ${m.rise}`} style={at(150 + i * 90)} data-bad={t.keep ? undefined : ""}>
              <span className={s.term}>
                {t.term}
                {!t.keep && (
                  <span className={`${s.neg} ${m.pop}`} style={at(1900 + (i - 2) * 120, 260)}>
                    Negative
                  </span>
                )}
              </span>
              <span>{t.clicks}</span>
              <span>{t.cost}</span>
              <span>{t.leads}</span>
            </div>
          ))}
          <div className={s.actions}>
            <span className={k.stack}>
              <span className={`${s.note} ${m.out}`} style={at(2100, 160)}>2 terms selected · $189 with no consults</span>
              <span className={`${s.note} ${s.ok} ${m.swap}`} style={at(2160)}>Added as negatives to the campaign</span>
            </span>
            <span className={k.btn} {...cue(1750)}>
              <span className={m.press} style={at(1750)}>
                Add as negative
              </span>
            </span>
          </div>
        </div>
        <div className={`${s.ad} ${m.rise}`} style={at(600)}>
          <p className={s.sponsored}>Sponsored · wexcombe.example</p>
          <p className={s.headline}>Outsourced CFO for Twin Cities Companies | Wexcombe</p>
          <p className={s.desc}>Monthly close, cash forecasts and a CFO in the room for owner-led companies. Offices in Minneapolis and St. Paul.</p>
        </div>
      </div>
    </div>
  );
}
