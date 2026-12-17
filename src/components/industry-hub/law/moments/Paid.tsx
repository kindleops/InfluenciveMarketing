import { Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { Tally } from "../../ServiceMap";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./paid.module.css";

/*
 * Paid media for a law firm: search campaigns split by practice area,
 * each judged on signed engagements that come back from the firm's case
 * management system, not on calls. A suggestion moves budget toward the
 * practice area where a signed case costs least for what it is worth, and
 * a search term that brings the wrong callers is excluded. Working figures
 * in a fictional firm's account, not results.
 */

const ROWS = [
  { area: "Personal injury", spend: [420, 470], calls: 61, signed: 9, cost: [1400, 1310], up: true },
  { area: "Family law", spend: [260, 260], calls: 48, signed: 7, cost: [1110, 1110] },
  { area: "Criminal defense", spend: [180, 180], calls: 39, signed: 6, cost: [900, 900] },
  { area: "Estate planning", spend: [140, 90], calls: 22, signed: 1, cost: [4200, 2700], down: true },
];

export function Paid() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <header className={`${u.bar} ${s.bar}`}>
        <span className={s.acct}>Pellmont Law Group · Search</span>
        <span className={s.range}>Last 30 days</span>
        <span className={`${u.push} ${u.tag}`} data-t="info">
          Goal: signed engagements, from case management
        </span>
      </header>
      <div className={s.body}>
        <section className={s.tableBox}>
          <div className={s.table}>
            <span className={s.th}>Practice area</span>
            <span className={`${s.th} ${s.r}`}>Daily budget</span>
            <span className={`${s.th} ${s.r} ${s.calls}`}>Calls</span>
            <span className={`${s.th} ${s.r}`}>Signed</span>
            <span className={`${s.th} ${s.r}`}>Cost per signed case</span>
            {ROWS.map((r) => (
              <div key={r.area} className={s.tr} data-up={r.up ? "" : undefined} data-down={r.down ? "" : undefined}>
                <span className={s.area}>{r.area}</span>
                <span className={`${s.r} ${r.up || r.down ? m.mark : ""} ${s.money}`} style={r.up || r.down ? at(1400, 300, { "--mark-from": "transparent" }) : undefined}>
                  $<Tally moment="paid" value={r.spend[1]} from={r.spend[0]} at={1400} length={500} />
                </span>
                <span className={`${s.r} ${s.calls}`}>{r.calls}</span>
                <span className={s.r}>{r.signed}</span>
                <span className={s.r}>
                  $<Tally moment="paid" value={r.cost[1]} from={r.cost[0]} at={1500} length={600} format="money" />
                </span>
              </div>
            ))}
          </div>
          <p className={s.note}>Signed cases come back from intake each night, by the ad and search term that started them.</p>
        </section>

        <aside className={s.side}>
          <div className={s.sugg}>
            <p className={s.sh}>
              <Ic n="spark" size={13} /> Suggestion
            </p>
            <p className={s.st}>Move $50 a day from estate planning to injury. Estate clients here come mostly by referral.</p>
            <span className={`${u.btn} ${s.apply}`} {...cue(1200)}>
              <span className={m.press} style={at(1200)}>
                <span className={u.stack}>
                  <span className={m.out} style={at(1350, 160)}>
                    Apply
                  </span>
                  <span className={m.swap} style={at(1400)}>
                    Applied
                  </span>
                </span>
              </span>
            </span>
          </div>
          <div className={s.terms}>
            <p className={s.sh}>Search terms bringing the wrong calls</p>
            <ul role="list">
              <li className={`${s.term} ${m.mark}`} style={at(2350, 300, { "--mark-from": "#fff" })} data-ex="" {...cue(2300)}>
                <span>car accident lawyer jobs</span>
                <span className={u.stack}>
                  <span className={m.out} style={at(2400, 160)}>
                    Exclude
                  </span>
                  <span className={`${m.swap} ${s.excluded}`} style={at(2450)}>
                    Excluded
                  </span>
                </span>
              </li>
              <li className={s.term}>
                <span>accident report copy</span>
                <span className={s.excluded}>Excluded</span>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
