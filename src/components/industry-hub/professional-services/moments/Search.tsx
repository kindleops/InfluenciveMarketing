import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./search.module.css";

/*
 * Search & AI answers for a firm: an owner's question about the research
 * credit. The AI answer cites the firm's own guide, written by a partner
 * and dated; below it, the guide ranks, and the firm's offices are on the
 * map with the one nearest the searcher open. Wexcombe is fictional; the
 * other sources are unnamed. Not tax advice.
 */

const OFFICES = [
  { city: "Minneapolis", street: "S 6th St", near: true },
  { city: "St. Paul", street: "Wabasha St", near: false },
  { city: "Madison", street: "E Washington Ave", near: false },
];

export function Search() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={k.top}>
        <span className={s.query}>
          <svg width="15" height="15" viewBox="0 0 18 18" aria-hidden="true">
            <circle cx="7.5" cy="7.5" r="5.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M11.4 11.4 16 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          does a machine shop qualify for the r&amp;d tax credit minnesota
        </span>
      </div>
      <div className={s.body}>
        <div className={s.main}>
          <div className={s.answer}>
            <p className={s.label}>AI answer</p>
            <p className={m.rise} style={at(200)}>
              Often, if the shop designs or improves products, tooling or processes and keeps records of how. Minnesota has its own credit alongside the federal one.
              <span className={`${s.cite} ${m.mark}`} style={at(1200, 300, { "--mark-from": "#ece8e3", "--mark-ink-from": "#4a3f3a" })} {...cue(1200)}>
                Wexcombe · R&amp;D credit guide
              </span>
            </p>
            <p className={m.rise} style={at(450)}>
              A CPA firm can review which projects and costs count.
            </p>
          </div>
          <div className={`${s.result} ${m.rise}`} style={at(800)}>
            <p className={s.crumb}>wexcombe.example › insights › rd-credit-manufacturers</p>
            <p className={s.title}>The R&amp;D credit for Minnesota manufacturers: what counts</p>
            <p className={s.snip}>By Mira Castell, Partner · Updated Jan 2027 · Which shop-floor projects qualify, the records to keep, and how the state credit stacks.</p>
          </div>
          <div className={s.ask}>
            <p className={s.askHead}>People also ask</p>
            <p className={s.askQ}>What records do I need for the R&amp;D credit?</p>
            <p className={s.askQ}>Can a small manufacturer use the credit against payroll tax?</p>
            <p className={s.askQ}>Does Minnesota have its own research credit?</p>
          </div>
        </div>
        <div className={s.offices}>
          <div className={s.map} aria-hidden="true">
            <span className={s.river} />
            <span className={s.pin} style={{ left: "38%", top: "40%" }} data-on="" />
            <span className={s.pin} style={{ left: "62%", top: "52%" }} />
          </div>
          {OFFICES.map((o, i) => (
            <p key={o.city} className={`${s.office} ${m.rise}`} style={at(1000 + i * 90)} data-near={o.near ? "" : undefined}>
              <b>Wexcombe, {o.city}</b>
              <span>
                {o.street} · {o.near ? "Open until 5 pm · 1.2 mi" : "Open until 5 pm"}
              </span>
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
