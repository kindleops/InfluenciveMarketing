import { Done } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./automation.module.css";

/*
 * Automation for a law firm: the intake board, from first call to signed
 * engagement. A consult held is dragged to "Engagement sent"; another
 * client signs, and the workflow does what used to be a paralegal's
 * afternoon: opens the matter in the case management system, files the
 * signed letter, sends the welcome and assigns the case manager. Every
 * name is fictional.
 */

export function Automation() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <header className={`${u.bar} ${s.bar}`}>
        <span className={s.title}>Intake</span>
        <span className={u.nav}>
          <span data-on="">Board</span>
          <span>Calls</span>
          <span>Conflicts</span>
        </span>
        <span className={`${u.push} ${s.filter}`}>All offices · this week</span>
      </header>
      <div className={s.body}>
        <div className={s.board}>
          <section className={s.col}>
            <p className={s.ch}>
              Consult held <span>3</span>
            </p>
            <div className={`${s.card} ${s.dragged}`} style={at(1700, 700)} {...cue(1650, 700)}>
              <b>Hannah P.</b>
              <span>Family · custody · Dayton</span>
            </div>
            <div className={s.card}>
              <b>Omar H.</b>
              <span>Injury · slip and fall · Columbus</span>
            </div>
            <div className={s.card} data-extra="">
              <b>Grace T.</b>
              <span>Criminal · OVI · Columbus</span>
            </div>
          </section>
          <section className={s.col}>
            <p className={s.ch}>
              Engagement sent <span>2</span>
            </p>
            <div className={s.slot} aria-hidden="true" />
            <div className={`${s.card} ${s.leaving}`} style={at(700, 460)}>
              <b>Derek N.</b>
              <span>Injury · car accident · Columbus</span>
              <span className={`${u.tag} ${m.fade}`} data-t="ok" style={at(350)}>
                Signed 3:14 pm
              </span>
            </div>
            <div className={s.card} data-extra="">
              <b>Paul S.</b>
              <span>Employment · unpaid wages · Dayton</span>
            </div>
          </section>
          <section className={s.col}>
            <p className={s.ch}>
              Signed <span>5</span>
            </p>
            <div className={`${s.card} ${s.arriving}`} style={at(900, 460)}>
              <b>Derek N.</b>
              <span>Injury · car accident · Columbus</span>
            </div>
            <div className={s.card}>
              <b>Lena O.</b>
              <span>Estate · will and trust · Cincinnati</span>
            </div>
            <div className={s.card} data-extra="">
              <b>Ruth K.</b>
              <span>Estate · probate · Columbus</span>
            </div>
            <div className={s.card} data-extra="">
              <b>Tom A.</b>
              <span>Injury · dog bite · Dayton</span>
            </div>
          </section>
        </div>
        <div className={s.log}>
          <p className={s.lh}>When an engagement is signed</p>
          {[
            ["Matter opened in Clio", "Injury · Nolan · from the intake record", 1100],
            ["Signed letter filed to the matter", "Engagement and fee terms", 1300],
            ["Welcome email sent", "With the case manager's direct line", 1500],
            ["Case manager assigned", "Ines, injury team", 1700],
          ].map(([a, b, t]) => (
            <p key={a as string} className={`${s.step} ${m.rise}`} style={at(t as number)}>
              <Done />
              <span>
                {a}
                <small>{b}</small>
              </span>
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
