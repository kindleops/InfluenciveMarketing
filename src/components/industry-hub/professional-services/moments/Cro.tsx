import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./cro.module.css";

/*
 * Conversion for a firm: the consultation form. The test asks one real
 * question first, the decision the person is facing, and routes the
 * request to the partner who handles it; it is read on consultations
 * held, not forms sent. A fictional firm's working data.
 */

export function Cro() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Test · Talk to an advisor</span>
        <span className={k.soft}>Day 19 of 28</span>
      </div>
      <div className={s.body}>
        <div className={s.variants}>
          <div className={`${s.form} ${m.rise}`} style={at(150)}>
            <p className={s.vHead}>A · Contact form</p>
            <span className={s.field}>Name</span>
            <span className={s.field}>Email</span>
            <span className={s.field}>Phone</span>
            <span className={s.field} data-tall="">
              Message
            </span>
          </div>
          <div className={`${s.form} ${s.b} ${m.rise}`} style={at(300)}>
            <p className={s.vHead}>B · Start with the decision</p>
            <p className={s.ask}>What are you deciding?</p>
            <span className={s.choice}>Selling or buying a business</span>
            <span className={s.choice} data-on="">
              Whether to claim the R&amp;D credit
            </span>
            <span className={s.choice}>Hiring a CFO, part time</span>
            <span className={s.field}>Work email</span>
          </div>
        </div>
        <div className={`${s.read} ${m.rise}`} style={at(700)}>
          <p className={k.label}>Consultations held, per 100 forms</p>
          <p className={s.row}>
            <span>A</span>
            <span className={s.track}>
              <span className={`${s.fill} ${m.grow}`} style={{ ...at(900, 600), width: "38%" }} />
            </span>
            <b>38</b>
          </p>
          <p className={s.row}>
            <span>B</span>
            <span className={s.track}>
              <span className={`${s.fill} ${s.fillB} ${m.grow}`} style={{ ...at(1000, 600), width: "61%" }} />
            </span>
            <b>61</b>
          </p>
          <p className={s.note}>B sends fewer forms, and more of them become a meeting with the right partner.</p>
          <span className={`${k.btn} ${s.go}`} {...cue(2100)}>
            <span className={m.press} style={at(2100)}>
              <span className={m.out} style={at(2230, 140)}>Keep running to day 28</span>
              <span className={m.swap} style={at(2290)}>Running · result on Apr 2</span>
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
