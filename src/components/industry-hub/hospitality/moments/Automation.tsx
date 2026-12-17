import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./automation.module.css";

/*
 * Automation: a wedding room-block inquiry at a hotel, run from the first
 * email to a signed contract. The workflow reads the inquiry, holds rooms
 * in the property system and drafts the proposal; the sales manager
 * approves it; signature and the deposit invoice follow. The Calloway,
 * Savannah, and the couple are fictional.
 */

const STEPS = [
  { at: 300, title: "Inquiry read", detail: "18 rooms, Oct 8 to 10 · rehearsal dinner for 60", system: "Email" },
  { at: 900, title: "Rooms held", detail: "18 kings and doubles held until Aug 1", system: "Property system" },
  { at: 1500, title: "Proposal drafted", detail: "Group rate $329 a night · courtyard dinner", system: "Proposal", approval: true },
  { at: 2900, title: "Sent for signature", detail: "Proposal and contract to Priya Raman", system: "E-signature" },
  { at: 3600, title: "Signed, deposit invoiced", detail: "$5,922 deposit · block confirmed", system: "Accounting" },
];

export function Automation() {
  return (
    <div className={s.app}>
      <div className={s.top}>
        <span className={s.name}>Group sales</span>
        <span className={s.flow}>Wedding and group blocks · The Calloway, Savannah</span>
      </div>
      <div className={s.body}>
        <div className={s.mail}>
          <p className={s.mailHead}>
            <b>Priya Raman</b>
            <span>Wedding room block, October</span>
          </p>
          <p className={s.mailBody}>
            Hello! We&rsquo;re getting married in Savannah on October 9, 2027 and would love to keep our guests together. Could you hold about 18 rooms for the 8th to the 10th, and host a rehearsal dinner for around 60?
          </p>
          <div className={`${s.doc} ${m.rise}`} style={at(1700)}>
            <p className={s.docTitle}>Proposal</p>
            <p className={s.docSub}>Raman and Okafor wedding · Oct 8 to 10, 2027</p>
            <dl className={s.docLines}>
              <div>
                <dt>18 rooms × 2 nights at $329</dt>
                <dd>$11,844</dd>
              </div>
              <div>
                <dt>Rehearsal dinner, courtyard, 60 guests</dt>
                <dd>Menu to follow</dd>
              </div>
              <div>
                <dt>Deposit on signature</dt>
                <dd>$5,922</dd>
              </div>
            </dl>
          </div>
        </div>

        <ol className={s.steps}>
          {STEPS.map((st) => (
            <li key={st.title} className={s.step}>
              <span className={s.state} aria-hidden="true">
                <span className={`${s.dot} ${m.out}`} style={at(st.at + (st.approval ? 1000 : 0), 160)} />
                <svg className={m.pop} style={at(st.at + (st.approval ? 1000 : 0), 320)} width="18" height="18" viewBox="0 0 18 18">
                  <circle cx="9" cy="9" r="9" fill="#2f6b4f" />
                  <path d="M5.4 9.3 7.8 11.6 12.6 6.6" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className={`${s.text} ${m.rise}`} style={at(st.at - 120)}>
                <span className={s.title}>
                  {st.title}
                  <span className={s.system}>{st.system}</span>
                </span>
                <span className={s.detail}>{st.detail}</span>
                {st.approval && (
                  <span className={s.gate}>
                    <span className={s.gateText}>
                      <span className={m.out} style={at(2500, 200)}>Rate below the season floor: needs the sales manager.</span>
                      <span className={m.swap} style={at(2560)}>Approved by Jordan, sales manager.</span>
                    </span>
                    <span className={`${s.gateBtn} ${m.out}`} style={at(2500, 200)} {...cue(2400)}>
                      <span className={m.press} style={at(2400)}>Approve</span>
                    </span>
                  </span>
                )}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
