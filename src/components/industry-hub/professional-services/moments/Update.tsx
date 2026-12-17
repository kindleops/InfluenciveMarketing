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
            <i className={m.out} style={at(1500, 200)} aria-hidden="true" />
            <span>Manufacturers</span>
            <small>412 clients</small>
          </span>
          <span className={s.seg} {...cue(1350)}>
            <i className={m.fade} style={at(1520, 220)} aria-hidden="true" />
            <span className={m.press} style={at(1350)}>
              Nonprofits
            </span>
            <small>138 clients</small>
          </span>
          <span className={s.seg}>
            <span>Individuals</span>
            <small>2,960 clients</small>
          </span>
          <p className={s.rule}>Clients in two segments get one email, with both parts.</p>
        </div>

        <div className={`${s.mail} ${m.sheet}`} style={at(200)}>
          <p className={s.from}>Wexcombe</p>
          <div className={k.block}>
            <div className={`${s.version} ${m.out}`} style={at(1550, 220)}>
              <p className={s.subject}>Before December 31: three decisions for manufacturers</p>
              <p>Equipment you put in service this year, the research credit records to pull together now, and whether a year-end bonus makes sense.</p>
              <p className={s.sig}>Mira Castell, Partner, Tax</p>
            </div>
            <div className={`${s.version} ${m.swap}`} style={at(1650)}>
              <p className={s.subject}>Before December 31: three decisions for nonprofits</p>
              <p>Gift acknowledgments for year-end donors, what your audit will ask for in January, and the board calendar for the 990.</p>
              <p className={s.sig}>Greta Bowe, Partner, Audit</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
