import { Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./local.module.css";

/*
 * Local search for a law firm: the firm's three offices as they appear in
 * maps and local results, each with its practice areas listed, and a new
 * review waiting for a reply. The reply thanks the writer and never
 * confirms that anyone was a client. Orrindale Law Group is fictional.
 */

const OFFICES = [
  { city: "Columbus", areas: 6, pos: "1st", on: true },
  { city: "Dayton", areas: 5, pos: "2nd" },
  { city: "Cincinnati", areas: 5, pos: "4th" },
];

export function Local() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <section className={s.map}>
        <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="400" height="260" fill="#e8ebe6" />
          <path d="M0 190c60-10 110 14 170 4s90-30 150-22 60 8 80 6v82H0z" fill="#d3e2e8" />
          <g stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round">
            <path d="M40 0v260M130 0l10 260M240 0l-8 260M330 0l6 260M0 60h400M0 130h400" />
          </g>
          <path d="M0 98 400 150" stroke="#f3dc9a" strokeWidth="8" />
          <rect x="262" y="70" width="46" height="34" rx="3" fill="#d6e4cf" />
        </svg>
        <span className={s.pinOther} style={{ left: "24%", top: "30%" }} />
        <span className={s.pinOther} style={{ left: "70%", top: "62%" }} />
        <span className={`${s.pin} ${m.drop}`} style={{ ...at(300), left: "47%", top: "38%" }}>
          <Ic n="scale" size={12} />
        </span>
        <div className={s.card}>
          <b>Orrindale Law Group</b>
          <span className={s.stars}>
            4.9 <Ic n="star" size={11} /> · Personal injury attorney
          </span>
          <span className={s.cardMeta}>E Broad St · Open until 7 pm</span>
        </div>
        <p className={s.query}>
          <Ic n="search" size={13} /> car accident lawyer columbus
        </p>
      </section>

      <section className={s.panel}>
        <p className={s.ph}>Offices</p>
        <ul className={s.offices} role="list">
          {OFFICES.map((o) => (
            <li key={o.city} data-on={o.on ? "" : undefined}>
              <b>{o.city}</b>
              <span>{o.areas} practice areas listed</span>
              <span className={s.pos}>{o.pos} in the map pack</span>
            </li>
          ))}
        </ul>

        <div className={`${s.review} ${m.rise}`} style={at(500)}>
          <p className={s.rh}>
            <span>
              <b>New review</b> · Columbus · 5 stars
            </span>
            <span className={u.tag} data-t="warn">
              Needs a reply
            </span>
          </p>
          <p className={s.rtext}>&ldquo;Called on a Sunday night after my accident and got a real person who explained what would happen next.&rdquo;</p>
          <div className={`${s.reply} ${m.rise}`} style={at(1100)}>
            <p className={s.rlabel}>Drafted reply</p>
            <p>Thank you for taking the time to write this. We&rsquo;re glad the call helped.</p>
            <p className={s.rule}>
              <Ic n="shield" size={12} /> Never confirms who is or was a client.
            </p>
          </div>
          <span className={`${u.btn} ${s.post}`} {...cue(2200)}>
            <span className={m.press} style={at(2200)}>
              <span className={u.stack}>
                <span className={m.out} style={at(2350, 160)}>
                  Post reply
                </span>
                <span className={m.swap} style={at(2400)}>
                  Posted
                </span>
              </span>
            </span>
          </span>
        </div>
      </section>
    </div>
  );
}
