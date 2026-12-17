import u from "../../shared-b/ui.module.css";
import { Tally } from "../../ServiceMap";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./lifecycle.module.css";

/*
 * Email & lifecycle for a fintech: the onboarding messages, each sent by
 * what a new customer has or hasn't done yet. The step for people who are
 * verified but haven't funded is split by whether they have linked a bank,
 * the email changes with it, and the step goes live. Ledgerwick is fictional.
 */

const STEPS = [
  { when: "Signed up", what: "Welcome, and what happens next", state: "Live" },
  { when: "Not verified after a day", what: "Finish verifying, from your phone", state: "Live" },
  { when: "Verified, no deposit after 3 days", what: "Your account is ready", state: "Draft", on: true },
  { when: "First deposit", what: "Set up your first payment", state: "Live" },
];

export function Lifecycle() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <aside className={s.journey}>
        <p className={s.head}>Onboarding</p>
        <ol className={s.steps}>
          {STEPS.map((st) => (
            <li key={st.when} data-on={st.on ? "" : undefined}>
              <span className={s.when}>{st.when}</span>
              <span className={s.what}>{st.what}</span>
              {st.on ? (
                <span className={u.stack}>
                  <span className={`${u.tag} ${m.out}`} data-t="warn" style={at(2550, 160)}>
                    Draft
                  </span>
                  <span className={`${u.tag} ${m.swap}`} data-t="ok" style={at(2600)}>
                    Live
                  </span>
                </span>
              ) : (
                <span className={u.tag} data-t="ok">
                  {st.state}
                </span>
              )}
            </li>
          ))}
        </ol>
      </aside>

      <section className={s.mail}>
        <div className={s.mailMeta}>
          <span>
            <b>Ledgerwick</b> &lt;hello@ledgerwick.example&gt;
          </span>
          <span className={s.subject}>
            <span className={u.stack}>
              <span className={m.out} style={at(1150, 180)}>
                Your account is ready for its first deposit
              </span>
              <span className={m.swap} style={at(1220)}>
                Link your bank in two minutes
              </span>
            </span>
          </span>
        </div>
        <div className={s.letter}>
          <span className={s.logo} aria-hidden="true" />
          <p className={s.hello}>Hi Amara,</p>
          <div className={s.copy}>
            <p className={m.out} style={at(1150, 180)}>
              Your business account is verified and ready. Add your first deposit by ACH from the bank you already use, and your card ships the same day.
            </p>
            <p className={m.swap} style={at(1220)}>
              Your account is verified. Link the bank you already use and you can move money in, and pay your crew, from one place.
            </p>
          </div>
          <span className={s.cta}>
            <span className={u.stack}>
              <span className={m.out} style={at(1150, 180)}>
                Add a deposit
              </span>
              <span className={m.swap} style={at(1220)}>
                Link your bank
              </span>
            </span>
          </span>
          <p className={s.small}>You&rsquo;re getting this because you opened an account with Ledgerwick.</p>
        </div>
      </section>

      <aside className={s.who}>
        <p className={s.head}>Who gets it today</p>
        <p className={s.big}>
          <Tally moment="lifecycle" value={1284} from={1284} />
          <small>verified, no deposit yet</small>
        </p>
        <div className={s.split}>
          <span>
            Bank linked<b>702</b>
          </span>
          <span className={m.mark} style={at(950, 300, { "--mark-from": "transparent" })} data-pick="">
            No bank linked<b>582</b>
          </span>
        </div>
        <span className={s.toggle} {...cue(900)}>
          <span className={s.switch} style={at(950)} aria-hidden="true" />
          Send the bank-linking version to the 582
        </span>
        <span className={`${u.btn} ${s.live}`} {...cue(2450)}>
          <span className={m.press} style={at(2450)}>
            Turn on this step
          </span>
        </span>
      </aside>
    </div>
  );
}
