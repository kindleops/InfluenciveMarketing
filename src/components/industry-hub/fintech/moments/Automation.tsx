import { Done, Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./automation.module.css";

/*
 * Automation for a fintech: the business-verification queue. Documents a
 * new customer uploaded are read and checked against the application as
 * they arrive; what matches is marked, what doesn't is explained, and the
 * customer is asked for the one document still needed, by an email the
 * workflow drafts. A person on the operations team makes the decision.
 * Tolvane and the applicant are fictional.
 */

const DOCS = [
  { doc: "Articles of organization", read: "Name and state match the application", ok: true, at: 300 },
  { doc: "EIN confirmation letter", read: "Number matches the application", ok: true, at: 540 },
  { doc: "Owners", read: "Two owners listed; both IDs match their selfie checks", ok: true, at: 780 },
  { doc: "Website and phone", read: "Site is live; the listed number reaches the business", ok: true, at: 1020 },
  { doc: "Proof of address", read: "Utility bill is from last October; a recent one is needed", ok: false, at: 1260 },
];

export function Automation() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <header className={`${u.bar} ${s.bar}`}>
        <span className={u.brand}>
          <span className={s.glyph} aria-hidden="true" />
          Operations
        </span>
        <span className={u.nav}>
          <span data-on="">Business verification</span>
          <span>Payments review</span>
          <span>Disputes</span>
        </span>
        <span className={`${u.push} ${s.queue}`}>Queue · 37 open</span>
      </header>
      <div className={s.body}>
        <section className={s.case}>
          <div className={s.caseHead}>
            <span>
              <b>Tallgrass &amp; Ink Studio LLC</b>
              <small>Multi-member LLC · Austin, Texas · <span className={s.nw}>applied Mon, Apr 13</span></small>
            </span>
            <span className={u.stack}>
              <span className={`${u.tag} ${m.out}`} data-t="info" style={at(1450, 160)}>
                Reading documents
              </span>
              <span className={`${u.tag} ${m.swap}`} data-t="warn" style={at(1500)}>
                One document needed
              </span>
            </span>
          </div>
          <ul className={s.docs} role="list">
            {DOCS.map((d) => (
              <li key={d.doc} className={m.rise} style={at(d.at)}>
                {d.ok ? (
                  <Done />
                ) : (
                  <span className={s.flag} aria-hidden="true">
                    <Ic n="flag" size={11} />
                  </span>
                )}
                <span className={s.docName}>{d.doc}</span>
                <span className={s.read}>{d.read}</span>
              </li>
            ))}
          </ul>
          <div className={s.decide}>
            <span className={s.why}>The decision stays with operations. The checks above are read for you, never approved for you.</span>
            <span className={`${u.ghost} ${s.hold}`}>Hold</span>
          </div>
        </section>

        <div className={`${s.ask} ${m.rise}`} style={at(1650, 460)}>
          <p className={s.askHead}>
            <Ic n="mail" size={14} /> Drafted for the applicant
          </p>
          <p className={s.askSubject}>One more document and you&rsquo;re set</p>
          <p className={s.askBody}>Hi Amara, everything else checks out. We just need a bill or bank statement from the last 60 days showing the business address. You can upload it from your phone.</p>
          <p className={s.attach}>
            <Ic n="lock" size={12} /> Upload link for this case only
          </p>
          <span className={`${u.btn} ${s.sendBtn}`} {...cue(2550)}>
            <span className={m.press} style={at(2550)}>
              <span className={u.stack}>
                <span className={m.out} style={at(2700, 160)}>
                  Send request
                </span>
                <span className={m.swap} style={at(2750)}>
                  Sent · case waits for the upload
                </span>
              </span>
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
