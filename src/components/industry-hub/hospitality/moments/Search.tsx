import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./search.module.css";

/*
 * Search & AI answers: the search a traveler actually types, with the AI
 * answer that cites the hotel's page on its group's site, the map listing
 * and the organic result, all leading to that site. Every hotel named is
 * fictional.
 */

export function Search() {
  return (
    <div className={s.app}>
      <div className={s.bar}>
        <span className={s.logo} aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 18 18">
            <circle cx="7.5" cy="7.5" r="5.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M11.4 11.4 16 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </span>
        <span className={s.query}>boutique hotel in charleston</span>
        <span className={s.tabs}>
          <span data-on="">All</span>
          <span>Maps</span>
          <span>Hotels</span>
          <span>Images</span>
        </span>
      </div>

      <div className={s.body}>
        <div className={s.main}>
          <div className={s.answer}>
            <p className={s.answerLabel}>
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M7 1l1.4 4.1L12.5 7 8.4 8.4 7 12.5 5.6 8.4 1.5 7l4.1-1.9z" fill="currentColor" />
              </svg>
              AI answer
            </p>
            <p className={`${s.answerText} ${m.rise}`} style={at(200)}>
              <b>Wrenmoor House</b> is a 24-room Vellamy hotel in a restored 1840s house on Legare Street, with a walled garden and a restaurant open to non-guests.
              <span className={`${s.cite} ${m.mark}`} style={at(1100, 320, { "--mark-from": "#eef0f3", "--mark-ink-from": "#3d434c" })} {...cue(1100)}>
                Vellamy Hotels
              </span>
            </p>
            <p className={`${s.answerText} ${m.rise}`} style={at(480)}>
              Rooms are listed from $385 a night on the group’s site, with breakfast included when booked direct.
              <span className={s.citeQuiet}>Rooms &amp; rates</span>
            </p>
          </div>

          <div className={`${s.result} ${m.rise}`} style={at(760)}>
            <p className={s.url}>Vellamy Hotels &amp; Resorts › Charleston › Wrenmoor House</p>
            <p className={s.resultTitle}>Wrenmoor House, a boutique hotel in Charleston</p>
            <p className={s.snippet}>Twenty-four rooms in the historic district, two blocks from King Street. Book direct for breakfast and late check-out.</p>
          </div>
        </div>

        <div className={s.side}>
          <div className={s.map} aria-hidden="true">
            <svg viewBox="0 0 320 170" preserveAspectRatio="xMidYMid slice">
              <rect width="320" height="170" fill="#e9eef0" />
              <path d="M0 132c40-6 70 6 110 2s86-22 130-14 60 12 80 8v42H0z" fill="#cfe0ea" />
              <g stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round">
                <path d="M30 0v120M98 0l8 126M170 0l-6 112M240 0l4 104" />
                <path d="M0 34h320M0 78h320" />
              </g>
              <g stroke="#f7d98b" strokeWidth="6" fill="none">
                <path d="M136 0l-4 118" />
              </g>
              <rect x="186" y="44" width="34" height="22" rx="3" fill="#d6e6d2" />
            </svg>
            <span className={s.pin} style={{ left: "58%", top: "30%" }} />
            <span className={s.pin} style={{ left: "24%", top: "56%" }} />
            <span className={`${s.pin} ${s.pinOn} ${m.drop}`} style={{ ...at(1500), left: "44%", top: "40%" }} />
          </div>
          <ul className={s.places} role="list">
            <li className={`${s.place} ${m.mark}`} style={at(1700, 320, { "--mark-from": "#ffffff", "--mark-line-from": "#e3e6ea" })} data-on="">
              <span className={s.placeName}>Wrenmoor House</span>
              <span className={s.placeMeta}>Boutique hotel · Legare St · $385</span>
              <span className={s.placeActions}>
                <span className={s.placeBtn} {...cue(2500)}>
                  <span className={m.press} style={at(2500)}>Website</span>
                </span>
                <span className={s.placeBtn}>Directions</span>
              </span>
            </li>
            <li className={s.place}>
              <span className={s.placeName}>Tansy Court Inn</span>
              <span className={s.placeMeta}>Inn · Church St · $412</span>
            </li>
            <li className={s.place}>
              <span className={s.placeName}>Ostler House</span>
              <span className={s.placeMeta}>Hotel · Meeting St · $359</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
