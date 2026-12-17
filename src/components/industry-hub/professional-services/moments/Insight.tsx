import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./insight.module.css";

/*
 * Content & social for a firm: a twenty-minute interview with a partner
 * becomes the article, and the article becomes her post, in her words. The
 * line she said on the call is the one that leads; she approves both
 * before anything is published. Wexcombe and its people are fictional.
 */

export function Insight() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Insights · R&amp;D credit for manufacturers</span>
        <span className={k.soft}>From a 20-minute interview</span>
      </div>
      <div className={s.body}>
        <div className={s.transcript}>
          <p className={k.label}>Interview · Mira Castell</p>
          <p className={s.q}>What do shops miss?</p>
          <p className={s.a}>
            They think it&rsquo;s for labs. <mark className={`${s.hl} ${m.mark}`} style={at(500, 300, { "--mark-from": "rgb(110 42 38 / 0)", "--mark-ink-from": "#2b2421" })}>If you built a fixture to hold a part nobody&rsquo;s made before, that&rsquo;s the work.</mark> The records are the hard part.
          </p>
        </div>
        <article className={`${s.article} ${m.rise}`} style={at(800)}>
          <p className={s.aKicker}>Insights · Tax</p>
          <p className={s.aTitle}>The R&amp;D credit isn&rsquo;t for labs. It&rsquo;s for shop floors.</p>
          <p className={s.aBy}>Mira Castell, Partner · 6 min read</p>
        </article>
        <div className={`${s.post} ${m.rise}`} style={at(1200)}>
          <p className={s.who}>
            <span className={k.initials}>MC</span>
            <span>
              <b>Mira Castell</b>
              <small>Partner, Tax at Wexcombe</small>
            </span>
          </p>
          <p>If you built a fixture to hold a part nobody&rsquo;s made before, that&rsquo;s research. Most shops I meet never claim it.</p>
          <span className={k.stack}>
            <span className={`${k.btn} ${m.out}`} style={at(2300, 160)} {...cue(2150)}>
              <span className={m.press} style={at(2150)}>
                Send to Mira to approve
              </span>
            </span>
            <span className={`${s.sent} ${m.swap}`} style={at(2360)}>
              Approved by Mira · posts Tue 8:00 am
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
