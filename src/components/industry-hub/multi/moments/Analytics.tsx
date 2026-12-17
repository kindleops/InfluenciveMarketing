import { Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { Tally } from "../../ServiceMap";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./analytics.module.css";

/*
 * Analytics and conversion for a franchise system: the monthly report an
 * owner gets for their own pool, in their terms (trials, enrollments, what
 * the brand fund and their local spend bought) beside the median of the
 * system, and a test on every location page at once. Halcyra Swim School
 * and its figures are fictional; none of them is a result.
 */

const KPI = [
  { label: "Trial lessons", v: 64, med: "41" },
  { label: "Enrollments", v: 38, med: "24" },
  { label: "Cost per enrollment", v: 74, med: "$96", money: true },
];
const WEEKS = [9, 12, 8, 14, 11, 16, 13, 18];

export function Analytics() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <header className={u.bar}>
        <span className={u.brand}>
          <Ic n="chart" size={15} /> Owner report
        </span>
        <span className={s.loc}>Halcyra South Lamar · April</span>
        <span className={`${u.push} ${s.vs}`}>Against the system median</span>
      </header>
      <div className={s.body}>
        <section className={s.kpis}>
          {KPI.map((k, i) => (
            <div key={k.label} className={`${s.kpi} ${m.rise}`} style={at(150 + i * 120)}>
              <span className={s.kl}>{k.label}</span>
              <b>
                <Tally moment="analytics" value={k.v} from={0} at={250 + i * 120} length={800} format={k.money ? "money" : "int"} prefix={k.money ? "$" : ""} />
              </b>
              <small>Median {k.med}</small>
            </div>
          ))}
          <div className={s.chart}>
            <p className={s.ch}>Enrollments by week, from local search and ads, eight weeks</p>
            <div className={s.bars}>
              {WEEKS.map((w, i) => (
                <span key={i} className={`${s.bar} ${m.growY}`} style={{ height: `${(w / 18) * 100}%`, ...at(500 + i * 70, 600) }} />
              ))}
            </div>
            <p className={s.wk}>
              <span>Mar 2</span>
              <span>Apr 20</span>
            </p>
          </div>
        </section>
        <section className={`${s.test} ${m.rise}`} style={at(1300, 460)}>
          <p className={s.tH}>
            Test on all 62 location pages <span className={u.tag} data-t="ok">Winner</span>
          </p>
          <div className={s.v}>
            <span className={s.vName}>Book a trial</span>
            <span>2.1 trials per 100 visits</span>
          </div>
          <div className={`${s.v} ${m.mark}`} data-on="" style={at(2100, 320, { "--mark-from": "#fff" })} {...cue(2050)}>
            <span className={s.vName}>Next open classes, shown on the page</span>
            <span>
              <b>3.4</b> trials per 100 visits
            </span>
          </div>
          <p className={s.tFoot}>Rolled out to every pool on Mon, Apr 20.</p>
          <div className={s.spend}>
            <p className={s.tH}>What April&rsquo;s spend bought</p>
            <p>
              <span>Brand fund, system ads</span>
              <b>$1,180</b>
            </p>
            <p>
              <span>Local ads, this pool</span>
              <b>$1,630</b>
            </p>
            <p className={s.spendTotal}>
              <span>38 enrollments</span>
              <b>$2,810</b>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
