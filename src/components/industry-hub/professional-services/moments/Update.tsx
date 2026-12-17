import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./update.module.css";

/*
 * Email & marketing automation for a firm: one year-end update, three
 * versions. Each client segment gets the part that applies to it, signed
 * by the partner who looks after it; the pointer switches from the
 * manufacturers' version to the nonprofits'. Wexcombe and its people are
 * fictional, and nothing here is tax advice.
 */

const VERSIONS = [
  {
    who: "manufacturers",
    first: "Mira",
    sig: "Mira Castell, Partner, Tax",
    items: [["Equipment you put in service this year", "What went in, and the date it was ready to use"], ["The research credit records to pull together now", "Time by project, drawings and scrap logs"], ["Whether a year-end bonus makes sense", "Cash now, or a lower bill next spring"]],
  },
  {
    who: "nonprofits",
    first: "Greta",
    sig: "Greta Bowe, Partner, Audit",
    items: [["Acknowledgment letters for year-end donors", "Who gave, how much, and the letter each one needs"], ["What your audit will ask for in January", "The grant list, the payroll file and the bank statements"], ["The board calendar for the 990", "When the board sees it, and who signs"]],
  },
];

export function Update() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Year-end update · December</span>
        <span className={k.soft}>Sends Dec 2, 7:00 am</span>
      </div>
      <div className={s.body}>
        <div className={s.segments}>
          <p className={k.label}>Version for</p>
          <span className={s.seg}>
            <i className={m.out} style={at(1100, 200)} aria-hidden="true" />
            <span>Manufacturers</span>
            <small>412 clients</small>
          </span>
          <span className={s.seg} {...cue(950)}>
            <i className={m.fade} style={at(1120, 220)} aria-hidden="true" />
            <span className={m.press} style={at(950)}>
              Nonprofits
            </span>
            <small>138 clients</small>
          </span>
          <span className={s.seg}>
            <span>Individuals</span>
            <small>2,960 clients</small>
          </span>
          <p className={s.rule}>Clients in two segments get one email, with both parts.</p>
          <ul className={s.checks} role="list">
            <li>Approved by each partner</li>
            <li>Opted-out clients left off</li>
            <li>Sends at 7:00 am, each client&rsquo;s time</li>
          </ul>
        </div>

        <div className={s.mail}>
          <p className={s.from}>
            Wexcombe <span>Year-end update</span>
          </p>
          <div className={k.block}>
            {VERSIONS.map((v, i) => (
              <div key={v.who} className={`${s.version} ${i === 0 ? m.out : m.swap}`} style={i === 0 ? at(1150, 220) : at(1250)}>
                <p className={s.subject}>Before December 31: three decisions for {v.who}</p>
                <ol className={s.list} role="list">
                  {v.items.map(([t, sub]) => (
                    <li key={t}>
                      <span>
                        <b>{t}</b>
                        <small>{sub}</small>
                      </span>
                    </li>
                  ))}
                </ol>
                <p className={s.foot}>
                  <span className={s.cta}>Book a year-end call with {v.first}</span>
                  <span className={s.sig}>{v.sig}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
