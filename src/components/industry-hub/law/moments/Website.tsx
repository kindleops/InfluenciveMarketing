import { Ic, Mono } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./website.module.css";

/*
 * Website & intake for a law firm: a practice-area page that answers what
 * people ask first (what it costs, who handles it, what happens next) and,
 * beside it, intake that routes by matter type and books the call. No
 * promise about outcomes anywhere. Pellmont Law Group is fictional.
 */

const MATTERS = ["Car accident", "Divorce or custody", "Criminal charge", "Will or estate"];
const SLOTS = ["Today, 6:30 pm", "Tomorrow, 8:00 am", "Tomorrow, 12:15 pm"];

export function Website() {
  return (
    <div className={`${u.app} ${s.site}`}>
      <header className={u.bar}>
        <span className={s.firm}>Pellmont Law Group</span>
        <span className={`${u.nav} ${s.nav}`}>
          <span data-on="">Injury</span>
          <span>Family</span>
          <span>Criminal defense</span>
          <span>Estates</span>
        </span>
        <span className={`${u.push} ${s.phone}`}>
          <Ic n="phone" size={13} /> (614) 555-0147
        </span>
      </header>
      <div className={s.body}>
        <article className={s.page}>
          <p className={s.crumb}>Injury · Columbus, Dayton and Cincinnati</p>
          <p className={s.h}>Hurt in a car accident in Ohio</p>
          <dl className={s.answers}>
            <div>
              <dt>What it costs</dt>
              <dd>Injury cases are taken on a contingency fee, set out in writing before you sign. You pay nothing to talk to us.</dd>
            </div>
            <div>
              <dt>Who handles it</dt>
              <dd className={s.who}>
                <Mono name="Teresa Vandermeer" tint="#efe4dc" ink="#5b1f24" size={24} />
                Teresa Vandermeer, with a case manager you can call directly
              </dd>
            </div>
            <div>
              <dt>What happens next</dt>
              <dd>A call to understand what happened, then a meeting if it makes sense for both of us.</dd>
            </div>
          </dl>
        </article>

        <aside className={s.intake}>
          <p className={s.ih}>Tell us what happened</p>
          <div className={s.pages}>
            <div className={`${s.p} ${m.out}`} style={at(1500, 200)}>
              <span className={u.label}>What is it about?</span>
              <span className={s.matters}>
                {MATTERS.map((x, i) => (
                  <span key={x} className={`${s.matter} ${i === 0 ? m.mark : ""}`} data-pick={i === 0 ? "" : undefined} style={i === 0 ? at(650, 260, { "--mark-from": "#fff", "--mark-ink-from": "#1f1a17", "--mark-line-from": "rgb(31 26 23 / 0.16)" }) : undefined} {...(i === 0 ? cue(650) : {})}>
                    {x}
                  </span>
                ))}
              </span>
              <span className={u.field}>
                <span className={u.label}>When was the accident?</span>
                <span className={u.input}>Sat, Apr 3</span>
              </span>
              <span className={`${u.btn} ${s.go}`} {...cue(1300)}>
                <span className={m.press} style={at(1300)}>
                  Continue
                </span>
              </span>
            </div>
            <div className={`${s.p} ${m.swap}`} style={at(1650, 340)}>
              <span className={u.label}>Pick a time for a call with our injury team</span>
              <span className={s.slots}>
                {SLOTS.map((x, i) => (
                  <span key={x} className={`${s.slot} ${i === 0 ? m.mark : ""}`} data-pick={i === 0 ? "" : undefined} style={i === 0 ? at(2350, 260, { "--mark-from": "#fff", "--mark-ink-from": "#1f1a17", "--mark-line-from": "rgb(31 26 23 / 0.16)" }) : undefined} {...(i === 0 ? cue(2300) : {})}>
                    <Ic n="clock" size={13} />
                    {x}
                  </span>
                ))}
              </span>
              <p className={`${s.booked} ${m.rise}`} style={at(2650)}>
                <Ic n="check" size={14} /> Booked. A text confirms it, with the name of who will call.
              </p>
            </div>
          </div>
          <p className={s.fine}>Sending this doesn&rsquo;t make us your lawyers. Please don&rsquo;t include anything confidential yet.</p>
        </aside>
      </div>
    </div>
  );
}
