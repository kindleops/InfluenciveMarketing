import { Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { Tally } from "../../ServiceMap";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import { House } from "../House";
import s from "./website.module.css";

/*
 * Website & home search for a brokerage: the search on its own site, not a
 * portal's. A buyer narrows Park Hill to three bedrooms, saves a home and
 * the search, and is told new matches will come by email; the brokerage
 * now owns the conversation. Brackwater Realty and its listings are
 * fictional; no street number is given.
 */

const HOMES = [
  { street: "Dahlia St", price: "$829,000", facts: "4 bd · 2 ba · 2,180 sq ft", siding: "#c9b79c", trim: "#3a3430", roof: "gable" as const, pin: { x: 30, y: 38 } },
  { street: "Krameria St", price: "$765,000", facts: "3 bd · 2 ba · 1,640 sq ft", siding: "#8d9aa3", trim: "#2c3238", roof: "hip" as const, pin: { x: 62, y: 28 } },
  { street: "Forest St", price: "$849,000", facts: "3 bd · 3 ba · 2,020 sq ft", siding: "#e6e1d8", trim: "#1f2326", roof: "flat" as const, pin: { x: 48, y: 66 } },
  { street: "Glencoe St", price: "$699,000", facts: "2 bd · 1 ba · 1,120 sq ft", siding: "#b9a48d", trim: "#4a3a2e", roof: "gable" as const, pin: { x: 74, y: 56 }, out: true },
];

export function Website() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <header className={u.bar}>
        <span className={s.logo}>Brackwater</span>
        <span className={`${u.nav} ${s.nav}`}>
          <span data-on="">Buy</span>
          <span>Sell</span>
          <span>Neighborhoods</span>
          <span>Agents</span>
        </span>
        <span className={`${u.push} ${s.acct}`}>
          <Ic n="user" size={14} /> Signed in
        </span>
      </header>
      <div className={s.filters}>
        <span className={s.where}>
          <Ic n="pin" size={13} /> Park Hill, Denver
        </span>
        <span className={s.chip}>Up to $850,000</span>
        <span className={`${s.chip} ${s.beds} ${m.mark}`} style={at(600, 320, { "--mark-from": "#fff", "--mark-ink-from": "#1d2226", "--mark-line-from": "rgb(29 34 38 / 0.18)" })} {...cue(550)}>
          3+ beds
        </span>
        <span className={s.count}>
          <Tally moment="website" value={9} from={14} at={700} length={500} /> homes
        </span>
      </div>
      <div className={s.body}>
        <ul className={s.list}>
          {HOMES.map((h, i) => (
            <li key={h.street} className={`${s.home} ${h.out ? m.out : ""}`} style={h.out ? at(750, 300) : undefined}>
              <House className={s.photo} siding={h.siding} trim={h.trim} roof={h.roof} />
              {i === 0 ? (
                <span className={s.heart} {...cue(1900)}>
                  <span className={m.press} style={at(1900)}>
                    <span className={u.stack}>
                      <span className={m.out} style={at(1950, 120)}>
                        <Ic n="star" size={14} />
                      </span>
                      <span className={`${s.saved} ${m.swap}`} style={at(2000)}>
                        <Ic n="star" size={14} />
                      </span>
                    </span>
                  </span>
                </span>
              ) : null}
              <span className={s.price}>{h.price}</span>
              <span className={s.facts}>{h.facts}</span>
              <span className={s.street}>{h.street} · Park Hill</span>
            </li>
          ))}
        </ul>
        <div className={s.map} aria-hidden="true">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <rect width="100" height="100" fill="#ebe7df" />
            {[18, 40, 62, 84].map((x) => (
              <rect key={`v${x}`} x={x} y="0" width="1.6" height="100" fill="#fff" />
            ))}
            {[20, 46, 72].map((y) => (
              <rect key={`h${y}`} x="0" y={y} width="100" height="1.6" fill="#fff" />
            ))}
            <rect x="66" y="74" width="16" height="22" fill="#d5dfc8" />
            <rect x="0" y="8" width="100" height="3" fill="#f1dfb2" />
          </svg>
          {HOMES.map((h, i) => (
            <span key={h.street} className={`${s.pin} ${h.out ? m.out : ""}`} data-on={i === 0 ? "" : undefined} style={{ left: `${h.pin.x}%`, top: `${h.pin.y}%`, ...(h.out ? at(750, 300) : {}) }}>
              {h.price.replace(",000", "K")}
            </span>
          ))}
        </div>
      </div>
      <p className={`${s.toast} ${m.rise}`} style={at(2500)}>
        <b>Search saved.</b> New Park Hill homes with 3+ beds come to your inbox the morning they list.
      </p>
    </div>
  );
}
