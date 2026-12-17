import { Ic, Mono } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./agent.module.css";

/*
 * AI agents for a fintech: a support agent answers a customer whose
 * payment is on hold. It reads the account, finds why, and drafts a plain
 * answer; it never decides on the payment itself. That stays with the risk
 * team, and a person approves the reply before it goes. Ledgerwick and its
 * customers are fictional.
 */

const READ = [
  { what: "Payment on hold", detail: "$18,400 to a new payee, sent today 10:12 am" },
  { what: "Why", detail: "First payment to this payee, above the review amount" },
  { what: "With", detail: "Payments review team · in their queue" },
];

export function Agent() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <aside className={s.rail}>
        <p className={s.railHead}>Support · Open</p>
        <ul role="list" className={s.threads}>
          <li data-on="">
            <b>Amara Okafor</b>
            <span>Payment on hold</span>
          </li>
          <li>
            <b>Luis Ferreira</b>
            <span>Card for a new hire</span>
          </li>
          <li>
            <b>Grace Whitlock</b>
            <span>1099 export</span>
          </li>
          <li>
            <b>Dev Patel</b>
            <span>Wire cutoff time</span>
          </li>
        </ul>
      </aside>

      <div className={s.thread}>
        <header className={s.head}>
          <Mono name="Amara Okafor" tint="#f1e3dc" ink="#7a2d14" />
          <span>
            <b>Amara Okafor</b>
            <small>Amara Okafor Design LLC · in-app chat</small>
          </span>
        </header>
        <div className={s.messages}>
          <p className={`${s.customer} ${m.rise}`} style={at(150)}>
            My payment to my framing sub says &ldquo;on hold.&rdquo; He needs it by Friday. What&rsquo;s going on?
          </p>
          <div className={s.read}>
            {READ.map((r, i) => (
              <p key={r.what} className={m.rise} style={at(450 + i * 240)}>
                <Ic n="search" size={13} />
                <span>
                  <b>{r.what}</b> {r.detail}
                </span>
              </p>
            ))}
          </div>
          <div className={`${s.draft} ${m.rise}`} style={at(1250)}>
            <p>
              It&rsquo;s held because it&rsquo;s your first payment to this payee and it&rsquo;s a larger amount, so our payments team checks it before it goes. They have it now. You&rsquo;ll get a message here the moment it&rsquo;s released, and there&rsquo;s nothing you need to do.
            </p>
            <p className={s.meta}>
              <span className={u.stack}>
                <span className={m.out} style={at(2550, 180)}>
                  Drafted by the agent · the payment decision stays with the team
                </span>
                <span className={m.swap} style={at(2620)}>
                  Sent 10:31 am · approved by Nora, support
                </span>
              </span>
            </p>
          </div>
        </div>
        <footer className={`${s.foot} ${m.rise}`} style={at(1600)}>
          <span className={`${u.ghost} ${m.out}`} style={at(2550, 200)}>
            Edit
          </span>
          <span className={`${u.btn} ${s.send} ${m.out}`} style={at(2550, 200)} {...cue(2400)}>
            <span className={m.press} style={at(2400)}>
              Approve and send
            </span>
          </span>
        </footer>
      </div>
    </div>
  );
}
