import { SlackMark } from "@/components/flows/SlackMark";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import { Logo } from "../../screen-kit/Logo";
import s from "./route.module.css";

/*
 * Workflow & AI automation: a demo request, the moment it lands. The run
 * enriches the company, a model reads the note she wrote and says what it
 * found, the request is routed to the rep for her region and industry, and
 * the rep claims it in Slack; the deal is in the CRM before anyone has
 * typed. Trellicor, Pemberline Foods and the people are fictional.
 */

const STEPS = [
  { name: "Demo request", note: "dana.reyes@pemberline.example · Book a demo form" },
  { name: "Enrich", note: "Pemberline Foods · grocery · 62 stores · Ohio, Indiana" },
  { name: "Read the note", note: "\u201cReplacing spreadsheets before summer\u201d \u2192 timing this quarter" },
  { name: "Route", note: "Midwest grocery \u2192 Elena Park" },
  { name: "Create deal", note: "HubSpot · Pemberline Foods · Demo booked" },
];

const EARLIER = [
  { who: "Cold storage, 3 sites", to: "Avery Lund", when: "8:51 am" },
  { who: "Convenience, 140 stores", to: "Rafa Molina", when: "8:17 am" },
  { who: "Grocery, 9 stores", to: "Nurture list", when: "7:58 am" },
];

export function Route() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Inbound routing</span>
        <span className={k.soft}>Thu 9:42 am</span>
        <span className={`${k.chip} ${k.push} ${s.live}`}>Live</span>
      </div>
      <div className={s.body}>
        <div className={s.left}>
        <ol className={s.steps}>
          {STEPS.map((st, i) => (
            <li key={st.name} className={s.step} data-last={i === STEPS.length - 1 ? "" : undefined}>
              <span className={`${s.tick} ${m.pop}`} style={at(i === 4 ? 2700 : 320 + i * 260, 260)} aria-hidden="true" />
              <span className={s.stepText}>
                <b>{st.name}</b>
                <span>{st.note}</span>
              </span>
              {i === 4 && <Logo slug="hubspot" size={14} color="#c2532f" />}
            </li>
          ))}
        </ol>
          <div className={s.earlier}>
            <p className={k.label}>Earlier today</p>
            {EARLIER.map((e) => (
              <p key={e.who} className={s.prior}>
                <span>{e.who}</span>
                <span>{e.to}</span>
                <span className={s.when}>{e.when}</span>
              </p>
            ))}
          </div>
        </div>

        <div className={s.right}>
        <div className={s.slack}>
          <p className={s.channel}>
            <SlackMark size={14} />
            <span># demo-requests</span>
          </p>
          <div className={s.message}>
            <span className={s.bot} aria-hidden="true">T</span>
            <div className={s.messageBody}>
              <p>
                <b>Routing</b> <span className={s.time}>9:42 am</span>
              </p>
              <p>New demo request for <b>@Elena Park</b>: Pemberline Foods, 62 grocery stores in Ohio and Indiana. Replacing spreadsheets before summer.</p>
              <p className={s.fit}>Fit: multi-site grocery, 40+ stores, timing this quarter</p>
              <div className={s.claimRow}>
                <span className={k.stack}>
                  <span className={`${k.btn} ${m.out}`} style={at(2480, 160)} {...cue(2350)}>
                    <span className={m.press} style={at(2350)}>
                      Claim
                    </span>
                  </span>
                  <span className={`${s.claimed} ${m.swap}`} style={at(2540)}>
                    Claimed by Elena Park
                  </span>
                </span>
              </div>
            </div>
          </div>
          <div className={`${s.message} ${s.reply} ${m.rise}`} style={at(2700)}>
            <span className={k.initials}>EP</span>
            <div className={s.messageBody}>
              <p>
                <b>Elena Park</b> <span className={s.time}>9:44 am</span>
              </p>
              <p>On it. She&rsquo;s booked for Thu 10:30; I&rsquo;ll send the walk-in checklist before.</p>
            </div>
          </div>
        </div>
        <div className={s.deal}>
          <p className={s.dealHead}>
            <Logo slug="hubspot" size={14} color="#c2532f" />
            <b>Pemberline Foods</b>
            <span className={s.stage}>Demo booked</span>
          </p>
          <dl className={s.dealRows}>
            <div>
              <dt>Owner</dt>
              <dd>
                <span className={k.stack}>
                  <span className={m.out} style={at(2480, 160)}>Unassigned</span>
                  <span className={m.swap} style={at(2540)}>Elena Park</span>
                </span>
              </dd>
            </div>
            <div>
              <dt>Stores</dt>
              <dd>62</dd>
            </div>
            <div>
              <dt>Source</dt>
              <dd>Search · field report</dd>
            </div>
          </dl>
        </div>
        </div>
      </div>
    </div>
  );
}
