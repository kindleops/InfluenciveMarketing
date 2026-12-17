import { Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { Tally } from "../../ServiceMap";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./paid.module.css";

/*
 * Paid media for a franchise system: local search and social budgets that
 * follow open seats. Each night the class schedule says where there is
 * room; budget moves toward those pools and pauses where there is a
 * waitlist, inside the brand fund each owner pays into. Halcyra Swim School
 * and its figures are fictional.
 */

const ROWS = [
  { name: "Mueller", seats: 11, from: 60, to: 95 },
  { name: "South Lamar", seats: 6, from: 60, to: 55 },
  { name: "Frisco", seats: 9, from: 45, to: 70 },
  { name: "Round Rock", seats: 0, from: 60, to: 0, wait: true },
];

export function Paid() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <header className={u.bar}>
        <span className={u.brand}>
          <Ic n="chart" size={15} /> Local campaigns
        </span>
        <span className={s.sub}>Texas region · 14 pools</span>
        <span className={`${u.push} ${s.fund}`}>
          Brand fund, April <b>$38,400</b> of $52,000
        </span>
      </header>
      <div className={s.body}>
        <section className={s.rule}>
          <span className={`${s.toggle} ${m.mark}`} style={at(400, 300, { "--mark-from": "#c9d3d7" })} {...cue(350)}>
            <span className={s.knob} />
          </span>
          <span>
            <b>Budgets follow open seats</b>
            <small>Checked against the class schedule every night at 2 am</small>
          </span>
        </section>
        <section className={s.table}>
          <div className={s.th}>
            <span>Pool</span>
            <span>
              <span className={s.long}>Open seats, next 14 days</span>
              <span className={s.short}>Seats</span>
            </span>
            <span>Daily budget</span>
          </div>
          {ROWS.map((r, i) => (
            <div key={r.name} className={s.row} data-wait={r.wait ? "" : undefined}>
              <span className={s.name}>{r.name}</span>
              <span className={s.seats}>
                <span className={s.track}>
                  <span className={`${s.fill} ${m.grow}`} style={{ width: `${(r.seats / 12) * 100}%`, ...at(200 + i * 100, 600) }} />
                </span>
                {r.wait ? "Waitlist" : r.seats}
              </span>
              <span className={s.budget}>
                {r.wait ? (
                  <span className={u.stack}>
                    <span className={m.out} style={at(1500, 160)}>
                      $60
                    </span>
                    <span className={`${u.tag} ${m.swap}`} data-t="warn" style={at(1550)}>
                      Paused
                    </span>
                  </span>
                ) : (
                  <Tally moment="paid" value={r.to} from={r.from} at={900 + i * 150} length={600} format="money" prefix="$" />
                )}
              </span>
            </div>
          ))}
        </section>
        <p className={`${s.note} ${m.rise}`} style={at(2200)}>
          Round Rock&rsquo;s budget resumes when a seat opens. Its owner sees the same view.
        </p>
      </div>
    </div>
  );
}
