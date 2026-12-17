import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./flow.module.css";

/*
 * Email & SMS: the post-purchase flow for a Dutch oven, as the email
 * platform's flow builder draws it. Three days after delivery, a first
 * recipe; a split on whether the customer has the care kit; for those who
 * don't, a text three weeks on. The pointer opens the text and the preview
 * changes from the email to the phone. Hartwold is fictional.
 */

export function Flow() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Flows</span>
        <span className={k.soft}>After the Dutch Oven</span>
        <span className={`${k.chip} ${k.push} ${s.live}`}>Live</span>
      </div>
      <div className={s.body}>
        <div className={s.canvas}>
          <span className={`${s.node} ${s.trigger}`}>
            <small>Trigger</small>
            Delivered: The Dutch Oven
          </span>
          <span className={s.wait}>Wait 3 days</span>
          <span className={`${s.node} ${s.email}`} data-on="">
            <small>Email</small>
            Your first braise
            <span className={`${s.sel} ${m.out}`} style={at(1500, 180)} aria-hidden="true" />
          </span>
          <span className={`${s.node} ${s.split}`}>
            <small>Split</small>
            Has the care kit?
          </span>
          <span className={s.branches}>
            <span className={s.branch}>
              <span className={s.yes}>Yes</span>
              <span className={`${s.node} ${s.exit}`}>Exit</span>
            </span>
            <span className={s.branch}>
              <span className={s.yes}>No</span>
              <span className={s.wait}>Wait 18 days</span>
              <span className={`${s.node} ${s.sms}`} {...cue(1400)}>
                <small>Text</small>
                Keep the enamel bright
                <span className={`${s.sel} ${m.fade}`} style={at(1500, 260)} aria-hidden="true" />
              </span>
            </span>
          </span>
        </div>

        <div className={s.preview}>
          <div className={`${s.mail} ${m.out}`} style={at(1500, 200)} aria-hidden="true">
            <p className={s.mailFrom}>Hartwold</p>
            <p className={s.subject}>Your first braise</p>
            <span className={s.hero} />
            <p className={s.mailBody}>Brown the short ribs in the pot, add the wine, lid on, three hours at 300°F. That&rsquo;s the whole trick.</p>
            <span className={s.cta}>Read the recipe</span>
          </div>
          <div className={`${s.phone} ${m.swap}`} style={at(1600, 380)}>
            <p className={s.sender}>Hartwold</p>
            <p className={s.bubble}>Hartwold: three weeks in. A soft cloth and warm water keep the enamel bright; never a steel scrubber. Care kit, $28: hartwold.example/care</p>
            <p className={s.when}>Sends 10:30 am, the customer&rsquo;s time</p>
          </div>
        </div>
      </div>
    </div>
  );
}
