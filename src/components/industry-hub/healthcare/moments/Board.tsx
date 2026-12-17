import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./board.module.css";

/*
 * Web apps & backend for clinics: the therapy schedule for one clinic and
 * the service behind it. A 2:00 pm visit is cancelled; the waitlist finds
 * someone who asked for an earlier time, a text offer goes out, and when
 * it is accepted the clinical system's appointment is updated through its
 * standard interface. The clinical system is generic; the clinic, staff
 * and patients are fictional and shown by initials only.
 */

const ROWS = [
  { time: "1:00", a: "R. T.", b: "J. P." },
  { time: "2:00", a: "slot", b: "L. K." },
  { time: "3:00", a: "A. N.", b: "M. W." },
];

export function Board() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Cary therapy · Tue, Oct 19</span>
        <span className={`${k.chip} ${k.push}`}>2 therapists</span>
      </div>
      <div className={s.body}>
        <div className={s.grid}>
          <div className={s.gHead}>
            <span />
            <span>Therapist A</span>
            <span>Therapist B</span>
          </div>
          {ROWS.map((r) => (
            <div key={r.time} className={s.gRow}>
              <span className={s.time}>{r.time}</span>
              {r.a === "slot" ? (
                <span className={s.slot}>
                  <span className={k.stack}>
                    <span className={`${s.cancel} ${m.out}`} style={at(2300, 200)}>
                      Cancelled · offered to waitlist
                    </span>
                    <span className={`${s.visit} ${s.filled} ${m.swap}`} style={at(2380)}>
                      D. S. · from waitlist
                    </span>
                  </span>
                </span>
              ) : (
                <span className={s.visit}>{r.a}</span>
              )}
              <span className={s.visit}>{r.b}</span>
            </div>
          ))}
        </div>

        <div className={s.side}>
          <div className={`${s.offer} ${m.rise}`} style={at(400)}>
            <p className={k.label}>Waitlist match</p>
            <p>D. S. asked for an earlier time this week, Cary, afternoons</p>
            <p className={s.sms}>Text: A 2:00 pm spot opened today. Reply YES to take it.</p>
            <span className={k.stack}>
              <span className={`${s.wait} ${m.out}`} style={at(2250, 160)}>Waiting for a reply</span>
              <span className={`${s.yes} ${m.swap}`} style={at(2300)}>Replied YES · 1:12 pm</span>
            </span>
          </div>
          <div className={`${s.log} ${m.rise}`} style={at(700)}>
            <p>12:58 appointment.cancelled</p>
            <p>12:58 waitlist.match found</p>
            <p className={m.fade} style={at(2350)}>13:12 offer.accepted</p>
            <p className={m.fade} style={at(2500)}>13:12 clinical system: Appointment updated</p>
          </div>
          <span className={`${k.ghost} ${s.view}`} {...cue(2150)}>
            <span className={m.press} style={at(2150)}>
              Refresh
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
