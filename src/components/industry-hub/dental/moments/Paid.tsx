import { Done, Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { Tally } from "../../ServiceMap";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./paid.module.css";

/*
 * Paid media for a dental practice: a search ad for implant consults,
 * checked before it runs. A headline that promises an outcome is caught
 * and replaced with one that says what the visit is, and the campaign is
 * judged on consults that showed up, not form fills. Marenhill Dental and
 * its figures are fictional.
 */

export function Paid() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <header className={u.bar}>
        <span className={u.brand}>
          <Ic n="search" size={15} /> Search campaign
        </span>
        <span className={s.sub}>Implant consults · Scottsdale and Paradise Valley</span>
      </header>
      <div className={s.body}>
        <section className={s.editor}>
          <p className={s.h}>Headlines</p>
          <div className={s.line}>
            <span className={u.stack}>
              <span className={`${s.bad} ${m.out}`} style={at(1500, 200)}>
                Perfect Teeth in One Day
              </span>
              <span className={`${s.good} ${m.swap}`} style={at(1600)}>
                Free Implant Consult and 3D Scan
              </span>
            </span>
            <span className={u.stack}>
              <span className={`${u.tag} ${m.out}`} data-t="bad" style={at(1500, 160)}>
                Promises a result
              </span>
              <span className={`${u.tag} ${m.swap}`} data-t="ok" style={at(1600)}>
                Clear
              </span>
            </span>
          </div>
          <div className={s.line}>
            <span className={s.good}>Saturday Appointments Available</span>
            <span className={u.tag} data-t="ok">
              Clear
            </span>
          </div>
          <div className={s.line}>
            <span className={s.good}>Every Fee Written Down First</span>
            <span className={u.tag} data-t="ok">
              Clear
            </span>
          </div>
          <span className={`${u.ghost} ${s.swapBtn}`} {...cue(1300)}>
            <span className={m.press} style={at(1300)}>
              <Ic n="spark" size={12} /> Use suggested headline
            </span>
          </span>
          <p className={s.h2}>Preview</p>
          <div className={s.ad}>
            <p className={s.spon}>Sponsored · marenhilldental.example</p>
            <p className={s.adT}>
              <span className={u.stack}>
                <span className={m.out} style={at(1600, 160)}>
                  Perfect Teeth in One Day
                </span>
                <span className={m.swap} style={at(1650)}>
                  Free Implant Consult and 3D Scan
                </span>
              </span>{" "}
              | Saturday Appointments Available
            </p>
            <p className={s.adD}>See your scan and a written plan with every fee before you decide. N Scottsdale Rd.</p>
          </div>
        </section>
        <section className={s.stats}>
          <p className={s.h}>Last 30 days, counted at the front desk</p>
          <div className={s.stat}>
            <span>Consults booked</span>
            <b>
              <Tally moment="paid" value={46} from={0} at={300} length={800} />
            </b>
          </div>
          <div className={s.stat}>
            <span>Showed up</span>
            <b>
              <Tally moment="paid" value={37} from={0} at={450} length={800} />
            </b>
          </div>
          <div className={`${s.stat} ${s.key}`}>
            <span>Cost per consult that showed</span>
            <b>
              <Tally moment="paid" value={88} from={0} at={600} length={800} prefix="$" />
            </b>
          </div>
          <p className={s.foot}>
            <Done /> Synced nightly from the schedule
          </p>
        </section>
      </div>
    </div>
  );
}
