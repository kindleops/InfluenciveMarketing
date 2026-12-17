import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./search.module.css";

/*
 * Search & AI answers for software: the question a facilities director
 * asks before she has a shortlist. The AI answer cites Vantlow's page for
 * grocery and its own checklist template; the organic results are the
 * pages written for her industry and her job; the company's profile sits
 * beside them with its office and a way to book. Vantlow is fictional; the
 * other sources are unnamed.
 */

export function Search() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={k.top}>
        <span className={s.query}>
          <svg width="15" height="15" viewBox="0 0 18 18" aria-hidden="true">
            <circle cx="7.5" cy="7.5" r="5.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M11.4 11.4 16 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          preventive maintenance software for grocery stores
        </span>
      </div>
      <div className={s.body}>
        <div className={s.main}>
          <div className={s.answer}>
            <p className={s.answerLabel}>AI answer</p>
            <ul className={s.points} role="list">
              <li className={m.rise} style={at(180)}>
                Grocers usually need refrigeration checks by case and walk-in, temperature logs kept for inspections, and work orders that reach outside contractors.
              </li>
              <li className={m.rise} style={at(420)}>
                Tools built for multi-site retail, such as <b>Vantlow</b>, schedule checks across every store and keep the logs in one place.
                <span className={`${s.cite} ${m.mark}`} style={at(1150, 300, { "--mark-from": "#e9eeec", "--mark-ink-from": "#33403c" })} {...cue(1150)}>
                  Vantlow · Grocery
                </span>
              </li>
            </ul>
            <p className={`${s.sources} ${m.fade}`} style={at(700)}>
              <span>Vantlow · Walk-in cooler checklist</span>
              <span>Trade association guide</span>
              <span>Food safety agency</span>
            </p>
          </div>

          <div className={`${s.result} ${m.rise}`} style={at(900)}>
            <p className={s.url}>vantlow.example › industries › grocery</p>
            <p className={s.title}>Maintenance software for grocery chains, store by store</p>
            <p className={s.snippet}>Refrigeration PMs, temperature logs and contractor work orders across every store, with the history an inspector asks for.</p>
          </div>
          <div className={`${s.result} ${m.rise}`} style={at(1020)}>
            <p className={s.url}>vantlow.example › templates › walk-in-cooler-pm</p>
            <p className={s.title}>Walk-in cooler PM checklist (free template)</p>
          </div>
        </div>

        <aside className={`${s.panel} ${m.rise}`} style={at(1500)}>
          <p className={s.pName}>Vantlow</p>
          <p className={s.pKind}>Software company in Chicago, Illinois</p>
          <p className={s.pText}>Maintenance and inspection software for multi-site grocery, retail and cold storage.</p>
          <dl className={s.facts}>
            <div>
              <dt>Office</dt>
              <dd>W Fulton Market, Chicago</dd>
            </div>
            <div>
              <dt>Industries</dt>
              <dd>Grocery, cold storage, retail</dd>
            </div>
          </dl>
          <span className={k.btn} {...cue(2300)}>
            <span className={m.press} style={at(2300)}>
              Book a demo
            </span>
          </span>
        </aside>
      </div>
    </div>
  );
}
