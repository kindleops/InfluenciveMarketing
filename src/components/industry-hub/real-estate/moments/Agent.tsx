import { Done, Ic, Mono } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import { House } from "../House";
import s from "./agent.module.css";

/*
 * An AI agent for a brokerage: the chat on a listing page at night. A
 * buyer asks whether the area suits a family; the agent answers with what
 * is nearby, never with who lives there, as fair housing requires, and
 * books a private tour on the listing agent's calendar. Brackwater Realty
 * and everyone here are fictional.
 */

export function Agent() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <section className={s.listing} aria-hidden="true">
        <House className={s.photo} siding="#e6e1d8" trim="#1f2326" roof="flat" light="dusk" />
        <div className={s.lBody}>
          <p className={s.lPrice}>$849,000</p>
          <p className={s.lFacts}>3 bd · 3 ba · 2,020 sq ft · Forest St, Park Hill</p>
          <p className={s.lAgent}>
            <Mono name="Maya Lindqvist" tint="#dfe9e4" ink="#24493f" size={22} /> Listed by Maya Lindqvist
          </p>
        </div>
      </section>
      <section className={s.chat}>
        <header className={s.cHead}>
          <span>
            <b>Ask about this home</b>
            <small>Answers now · Maya follows up in the morning</small>
          </span>
          <span className={s.time}>Wed, 10:42 pm</span>
        </header>
        <ol className={s.thread}>
          <li className={`${s.them} ${m.rise}`} style={at(150)}>
            Is this a good area for a family? We have two kids.
          </li>
          <li className={`${s.us} ${m.rise}`} style={at(900)}>
            I can&rsquo;t describe a neighborhood by who lives there, but here&rsquo;s what&rsquo;s nearby: two parks within half a mile and the library on Dahlia. School boundaries are on the district&rsquo;s site.
            <span className={s.guard}>
              <Ic n="shield" size={12} /> Fair housing check passed
            </span>
          </li>
          <li className={`${s.them} ${m.rise}`} style={at(1700)}>
            Helpful. Could we see it Saturday afternoon?
          </li>
          <li className={`${s.us} ${s.slots} ${m.rise}`} style={at(2200)}>
            Maya has two times on Saturday, Apr 24:
            <span className={s.slotRow}>
              <span className={`${s.slot} ${m.mark}`} style={at(2700, 300, { "--mark-from": "#fff", "--mark-ink-from": "#1d2226" })} data-on="" {...cue(2650)}>
                2:00 pm
              </span>
              <span className={s.slot}>3:30 pm</span>
            </span>
          </li>
        </ol>
        <p className={`${s.booked} ${m.rise}`} style={at(3100)}>
          <Done /> Tour booked with Maya, Sat 2:00 pm. Added to her calendar and the CRM.
        </p>
      </section>
    </div>
  );
}
