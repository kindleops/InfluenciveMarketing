import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import { Logo } from "../../screen-kit/Logo";
import s from "./engage.module.css";

/*
 * Workflow & AI automation for a firm: the engagement board. When a signed
 * letter comes back, the card moves to Signed and the setup runs on its
 * own: a portal folder with the year's request list, the first invoice,
 * and a kickoff on the partner's calendar. A model reads the signed letter
 * for the scope and fees so nobody retypes them. Wexcombe is fictional.
 */

export function Engage() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>New engagements</span>
        <span className={k.soft}>Advisory and tax · March</span>
      </div>
      <div className={s.body}>
        <div className={s.board}>
          <div className={s.col}>
            <p className={s.colHead}>Proposal sent</p>
            <div className={s.card}>
              <b>Client 2058</b>
              <span>Audit, nonprofit</span>
            </div>
            <div className={`${s.card} ${s.moving} ${m.out}`} style={at(1350, 200)} {...cue(1100)}>
              <b>Client 2041</b>
              <span>Research credit study</span>
            </div>
          </div>
          <div className={s.col}>
            <p className={s.colHead}>Signed</p>
            <div className={`${s.card} ${s.landed} ${m.drop}`} style={at(1450, 420)}>
              <b>Client 2041</b>
              <span>Research credit study</span>
            </div>
          </div>
          <div className={s.col}>
            <p className={s.colHead}>In progress</p>
            <div className={s.card}>
              <b>Client 1987</b>
              <span>Fractional CFO</span>
            </div>
          </div>
        </div>

        <div className={s.run}>
          <p className={s.runHead}>On signing</p>
          <p className={`${s.step} ${m.rise}`} style={at(1800)}>
            <span className={s.dot} aria-hidden="true" />
            Scope and fees read from the signed letter
          </p>
          <p className={`${s.step} ${m.rise}`} style={at(2000)}>
            <span className={s.dot} aria-hidden="true" />
            Portal folder and request list created
          </p>
          <p className={`${s.step} ${m.rise}`} style={at(2200)}>
            <Logo slug="quickbooks" size={14} color="#2c7a3f" />
            First invoice drafted for review
          </p>
          <p className={`${s.step} ${m.rise}`} style={at(2400)}>
            <Logo slug="googlecalendar" size={14} color="#2f62c8" />
            Kickoff held on the partner&rsquo;s calendar
          </p>
        </div>
      </div>
    </div>
  );
}
