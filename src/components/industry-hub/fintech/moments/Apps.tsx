import { Done, Ic, Mono } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./apps.module.css";

/*
 * Apps & platforms for a fintech: the customer's web app, where a payment
 * over the business's own limit needs a second approver. The second owner
 * approves; the payment is scheduled, and beside it the platform's record
 * of what happened, written once and kept (the back end, in plain words).
 * Tolvane and its customers are fictional.
 */

const EVENTS = [
  { t: "10:42:07", what: "Approval recorded", who: "Jon R., co-owner", at: 1550 },
  { t: "10:42:07", what: "Limit rule satisfied", who: "Two of two approvers", at: 1700 },
  { t: "10:42:08", what: "Ledger entries posted", who: "Debit operating, credit payable", at: 1850 },
  { t: "10:42:08", what: "ACH batch queued", who: "Next cutoff 4:00 pm CT", at: 2000 },
];

export function Apps() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <nav className={s.side} aria-hidden="true">
        <span className={s.logo}>
          <span className={s.glyph} />
          Tolvane
        </span>
        <span>
          <Ic n="home" size={14} /> Home
        </span>
        <span data-on="">
          <Ic n="send" size={14} /> Payments
        </span>
        <span>
          <Ic n="card" size={14} /> Cards
        </span>
        <span>
          <Ic n="doc" size={14} /> Bills
        </span>
        <span>
          <Ic n="user" size={14} /> Contractors
        </span>
        <span className={s.balance}>
          <small>Operating</small>
          <b>$64,218.40</b>
        </span>
      </nav>

      <section className={s.main}>
        <p className={s.crumb}>Payments › Needs approval</p>
        <div className={s.pay}>
          <div className={s.payHead}>
            <Mono name="Rosa Delgado" tint="#e6eef0" ink="#24484f" size={34} />
            <span>
              <b>Rosa Delgado</b>
              <small>Contractor · framing · ACH</small>
            </span>
            <span className={s.amount}>$8,250.00</span>
          </div>
          <dl className={s.facts}>
            <div>
              <dt>From</dt>
              <dd>Operating ••4410</dd>
            </div>
            <div>
              <dt>Arrives</dt>
              <dd>Thu, Apr 23</dd>
            </div>
            <div>
              <dt>Memo</dt>
              <dd>Hollow Oak, phase 2</dd>
            </div>
          </dl>
          <div className={s.approvers}>
            <p className={u.h}>Over $5,000 needs two approvers</p>
            <p className={s.approver}>
              <Done />
              Amara O. <span>approved 9:58 am</span>
            </p>
            <p className={s.approver}>
              <span className={u.stack}>
                <span className={`${s.wait} ${m.out}`} style={at(1450, 160)} aria-hidden="true" />
                <Done className={m.pop} style={at(1500, 300)} />
              </span>
              Jon R.
              <span className={u.stack}>
                <span className={m.out} style={at(1450, 160)}>
                  waiting
                </span>
                <span className={m.swap} style={at(1500)}>
                  approved 10:42 am
                </span>
              </span>
            </p>
          </div>
          <span className={`${u.btn} ${s.approve}`} {...cue(1300)}>
            <span className={m.press} style={at(1300)}>
              <span className={u.stack}>
                <span className={m.out} style={at(1450, 160)}>
                  Approve payment
                </span>
                <span className={m.swap} style={at(1500)}>
                  Scheduled for Thu, Apr 23
                </span>
              </span>
            </span>
          </span>
        </div>
        <p className={s.qHead}>Also waiting</p>
        <ul role="list" className={s.queue}>
          <li>
            <span>
              <b>Lumber yard invoice 2231</b>
              <small>Bill · due Fri, Apr 24</small>
            </span>
            <span>$2,140.00</span>
          </li>
          <li>
            <span>
              <b>Weekly crew pay</b>
              <small>6 contractors · Fri, Apr 24</small>
            </span>
            <span>$11,480.00</span>
          </li>
        </ul>
      </section>

      <div className={s.log}>
        <p className={s.logHead}>What the platform recorded</p>
        <ol className={s.events}>
          {EVENTS.map((e) => (
            <li key={e.what} className={m.rise} style={at(e.at)}>
              <span className={s.time}>{e.t}</span>
              <span>
                <b>{e.what}</b>
                <small>{e.who}</small>
              </span>
            </li>
          ))}
        </ol>
        <p className={s.logFoot}>Each entry is written once and never edited; a correction is a new entry.</p>
      </div>
    </div>
  );
}
