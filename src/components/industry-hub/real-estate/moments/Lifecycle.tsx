import { Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { Tally } from "../../ServiceMap";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import { House } from "../House";
import s from "./lifecycle.module.css";

/*
 * Email for a brokerage: the morning a home lists, everyone whose saved
 * search it matches gets it before the portals do, and buyers who saved a
 * home that just dropped in price hear about that instead. Sent from the
 * brokerage's own list, so the relationship stays with the brokerage.
 * Brackwater Realty and its listings are fictional.
 */

export function Lifecycle() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <aside className={s.side}>
        <p className={s.sh}>Today&rsquo;s alerts · Tue, Apr 20</p>
        <div className={`${s.alert} ${m.mark}`} data-on="" style={at(300, 300, { "--mark-from": "#fff" })}>
          <span className={s.aT}>
            <b>New listing · Forest St</b>
            <small>Saved searches it matches</small>
          </span>
          <b className={s.n}>
            <Tally moment="lifecycle" value={38} from={0} at={300} length={700} />
          </b>
        </div>
        <div className={s.alert}>
          <span className={s.aT}>
            <b>Price change · Krameria St</b>
            <small>Buyers who saved it</small>
          </span>
          <b className={s.n}>12</b>
        </div>
        <div className={s.alert}>
          <span className={s.aT}>
            <b>Monthly market note</b>
            <small>Past clients, East Denver</small>
          </span>
          <b className={s.n}>604</b>
        </div>
        <span className={`${u.btn} ${s.send}`} {...cue(2300)}>
          <span className={m.press} style={at(2300)}>
            <span className={u.stack}>
              <span className={m.out} style={at(2450, 140)}>
                Send at 7:00 am
              </span>
              <span className={m.swap} style={at(2500)}>
                Sent · 38 buyers
              </span>
            </span>
          </span>
        </span>
      </aside>
      <section className={`${s.mail} ${m.rise}`} style={at(700, 460)}>
        <p className={s.meta}>
          <Ic n="mail" size={13} /> Brackwater Realty · New in Park Hill, 3 bd on Forest St
        </p>
        <div className={s.sheet}>
          <p className={s.logo}>Brackwater</p>
          <House className={s.photo} siding="#e6e1d8" trim="#1f2326" roof="flat" />
          <p className={s.price}>$849,000 · Forest St</p>
          <p className={s.facts}>3 bd · 3 ba · 2,020 sq ft · listed this morning</p>
          <p className={s.why}>You saved Park Hill with 3+ beds up to $850,000. This one matches.</p>
          <span className={s.cta}>Book a tour</span>
        </div>
      </section>
    </div>
  );
}
