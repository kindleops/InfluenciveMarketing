import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./onboard.module.css";

/*
 * Email & marketing automation for a trial: the account's own events
 * decide the next message, not a calendar. Pemberline has imported its
 * stores and run a first inspection, but no store manager has been invited
 * by day five; that is the one thing that predicts whether a trial sticks,
 * so the email that goes is about exactly that, from the rep who ran the
 * demo. Everyone here is fictional.
 */

const EVENTS = [
  { day: "Day 1", what: "Imported 40 stores, 1,309 assets", done: true },
  { day: "Day 3", what: "First inspection completed, Store 14", done: true },
  { day: "Day 5", what: "No store managers invited yet", done: false },
];

export function Onboard() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Trial journey</span>
        <span className={k.soft}>Pemberline Foods · day 5 of 21</span>
      </div>
      <div className={s.body}>
        <div className={s.journey}>
          <p className={k.label}>What the account has done</p>
          <ul className={s.events} role="list">
            {EVENTS.map((e, i) => (
              <li key={e.day} className={m.rise} style={at(150 + i * 160)} data-gap={e.done ? undefined : ""}>
                <span className={s.day}>{e.day}</span>
                <span>{e.what}</span>
              </li>
            ))}
          </ul>
          <div className={`${s.rule} ${m.rise}`} style={at(800)}>
            <p className={s.ruleHead}>If no managers are invited by day 5</p>
            <p>Send &ldquo;Bring your store managers in&rdquo; from the account&rsquo;s rep, then check again on day 8</p>
          </div>
          <p className={`${s.status} ${m.rise}`} style={at(1000)}>
            <span className={k.stack}>
              <span className={m.out} style={at(2520, 160)}>Queued for 8:00 am, Dana&rsquo;s time</span>
              <span className={m.swap} style={at(2580)}>Sent · Day 6, 8:00 am</span>
            </span>
          </p>
        </div>

        <div className={`${s.mail} ${m.sheet}`} style={at(1150)}>
          <div className={s.mailHead}>
            <p>
              <b>Elena Park</b> <span className={s.soft}>elena@trellicor.example</span>
            </p>
            <p className={s.subject}>Bring your store managers in</p>
          </div>
          <div className={s.mailBody}>
            <p>Hi Dana,</p>
            <p>Store 14&rsquo;s first inspection is in. The next step that matters is getting each store manager their own login, so checks happen in the store, not in a spreadsheet afterward.</p>
            <p>It takes one list: names and store numbers. I can do it with you in 15 minutes.</p>
            <span className={`${k.btn} ${s.cta}`} {...cue(2350)}>
              <span className={m.press} style={at(2350)}>
                Invite store managers
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
