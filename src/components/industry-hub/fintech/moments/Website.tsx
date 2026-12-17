import { Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./website.module.css";

/*
 * Website & sign-up: a business-banking company's own site, where a new
 * customer opens an account. The applicant chooses what the business will
 * spend, continues, and the next step (identity) arrives with a plain line
 * on what it takes. Beside it, the card they are applying for and the fees,
 * written out. Tolvane and the applicant are fictional.
 */

const SPEND = ["Under $10k", "$10k to $50k", "Over $50k"];

export function Website() {
  return (
    <div className={`${u.app} ${s.site}`}>
      <header className={u.bar}>
        <span className={`${u.brand} ${s.brand}`}>
          <span className={s.glyph} aria-hidden="true" />
          Tolvane
        </span>
        <span className={`${u.nav} ${s.nav}`}>
          <span>Checking</span>
          <span>Cards</span>
          <span>Bill pay</span>
          <span data-on="">Pricing</span>
        </span>
        <span className={`${u.push} ${s.signin}`}>Sign in</span>
      </header>

      <div className={s.body}>
        <section className={s.form}>
          <p className={s.kicker}>Open a business account</p>
          <div className={s.steps} aria-hidden="true">
            <span className={s.stepOn} />
            <span className={`${s.step} ${m.mark}`} style={at(1600, 320, { "--mark-from": "rgb(22 24 29 / 0.1)" })} />
            <span className={s.step} />
          </div>

          <div className={s.pages}>
            {/* The business, then (after Continue) the applicant. */}
            <div className={`${s.page} ${m.out}`} style={at(1550, 220)}>
              <div className={s.row2}>
                <span className={u.field}>
                  <span className={u.label}>Legal business name</span>
                  <span className={u.input}>Tallgrass &amp; Ink Studio LLC</span>
                </span>
                <span className={u.field}>
                  <span className={u.label}>Business type</span>
                  <span className={u.input}>Multi-member LLC</span>
                </span>
              </div>
              <span className={u.field}>
                <span className={u.label}>What will the business spend on cards each month?</span>
                <span className={s.choices}>
                  {SPEND.map((c, i) => (
                    <span key={c} className={`${s.choice} ${i === 1 ? m.mark : ""}`} data-pick={i === 1 ? "" : undefined} style={i === 1 ? at(700, 280, { "--mark-from": "#fff", "--mark-ink-from": "#16181d", "--mark-line-from": "rgb(22 24 29 / 0.14)" }) : undefined} {...(i === 1 ? cue(700) : {})}>
                      {c}
                    </span>
                  ))}
                </span>
              </span>
              <span className={`${u.btn} ${s.go}`} {...cue(1350)}>
                <span className={m.press} style={at(1350)}>
                  Continue
                </span>
              </span>
            </div>

            <div className={`${s.page} ${m.swap}`} style={at(1700, 360)}>
              <p className={s.title}>Verify your identity</p>
              <p className={s.plain}>A photo of your driver&rsquo;s license and a selfie. It takes about three minutes, and you can finish on your phone.</p>
              <div className={s.ways}>
                <span className={s.way}>
                  <Ic n="user" size={16} />
                  Continue on this computer
                </span>
                <span className={`${s.way} ${m.mark}`} data-pick="" style={at(2500, 300, { "--mark-from": "#fff", "--mark-line-from": "rgb(22 24 29 / 0.14)" })} {...cue(2450)}>
                  <Ic n="phone" size={16} />
                  <span className={u.stack}>
                    <span className={m.out} style={at(2650, 160)}>
                      Text me a link
                    </span>
                    <span className={m.swap} style={at(2700)}>
                      Link sent to your phone
                    </span>
                  </span>
                </span>
              </div>
            </div>
          </div>
          <p className={s.saved}>
            <Ic n="lock" size={14} />
            Saved as you go. Pick up where you left off from any device.
          </p>
        </section>

        <div className={s.side}>
          <div className={s.card} aria-hidden="true">
            <span className={s.cardName}>Tolvane</span>
            <span className={s.chip} />
            <span className={s.cardHolder}>
              <span className={m.fade} style={at(200, 500)}>TALLGRASS &amp; INK STUDIO LLC</span>
            </span>
            <span className={s.cardKind}>Debit</span>
          </div>
          <p className={s.sideNote}>
            <b>Business checking</b>
            <span>$0 a month, ACH transfers free</span>
          </p>
          <div className={s.fees}>
            <p className={u.h}>What it costs</p>
            <dl>
              <div>
                <dt>Monthly fee</dt>
                <dd>$0</dd>
              </div>
              <div>
                <dt>ACH transfers</dt>
                <dd>$0</dd>
              </div>
              <div>
                <dt>Domestic wires</dt>
                <dd>$8</dd>
              </div>
              <div>
                <dt>Cash deposits</dt>
                <dd>$2.50</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
