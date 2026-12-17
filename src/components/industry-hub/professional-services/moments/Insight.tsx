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

const WAVE = [30, 52, 41, 66, 38, 72, 55, 34, 61, 80, 47, 58, 36, 69, 44, 75, 52, 39, 63, 49, 71, 57, 40, 64, 35, 59, 77, 46, 54, 37, 68, 43, 61, 50, 33, 58];

export function Insight() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Insights · R&amp;D credit for manufacturers</span>
        <span className={k.soft}>From a 20-minute interview</span>
      </div>
      <div className={s.body}>
        <div className={s.transcript}>
          <p className={s.tHead}>
            <span className={k.label}>Interview · Mira Castell</span>
            <span className={s.dur}>18:40</span>
          </p>
          <span className={s.wave} aria-hidden="true">
            {WAVE.map((h, i) => (
              <i key={i} style={{ height: `${h}%` }} data-past={i < 22 ? "" : undefined} />
            ))}
          </span>
          <div className={s.turn} data-early="">
            <span className={s.ts}>02:14</span>
            <p className={s.q}>Who do you see claiming it?</p>
            <p className={s.a}>Engineering firms, mostly. The machine shops that qualify usually don&rsquo;t.</p>
          </div>
          <div className={s.turn}>
            <span className={s.ts}>04:40</span>
            <p className={s.q}>What do shops miss?</p>
            <p className={s.a}>
              They think it&rsquo;s for labs. <mark className={`${s.hl} ${m.mark}`} style={at(400, 300, { "--mark-from": "rgb(110 42 38 / 0)", "--mark-ink-from": "#2b2421" })}>If you built a fixture to hold a part nobody&rsquo;s made before, that&rsquo;s the work.</mark> The records are the hard part.
            </p>
          </div>
          <div className={s.turn} data-late="">
            <span className={s.ts}>09:12</span>
            <p className={s.q}>What should they keep?</p>
            <p className={s.a}>Time by project, the drawings, the scrap. A note when something didn&rsquo;t work.</p>
          </div>
        </div>
        <article className={s.article}>
          <p className={s.aKicker}>Insights · Tax</p>
          <p className={s.aTitle}>The R&amp;D credit isn&rsquo;t for labs. It&rsquo;s for shop floors.</p>
          <p className={s.aBy}>Mira Castell, Partner · 6 min read</p>
          <p className={s.aLead}>Shops that build custom fixtures, tooling or first-run parts often do the kind of work the credit was written for. Whether it can be claimed comes down to the records.</p>
          <ol className={s.aParts} role="list">
            <li>What counts on a shop floor</li>
            <li>The records to keep, by project</li>
            <li>Minnesota&rsquo;s credit, beside the federal one</li>
          </ol>
        </article>
        <div className={`${s.post} ${m.rise}`} style={at(900)}>
          <p className={s.who}>
            <span className={k.initials}>MC</span>
            <span>
              <b>Mira Castell</b>
              <small>Partner, Tax at Wexcombe</small>
            </span>
          </p>
          <p>If you built a fixture to hold a part nobody&rsquo;s made before, that&rsquo;s research. Most shops I meet never claim it.</p>
          <span className={k.stack}>
            <span className={`${k.btn} ${m.out}`} style={at(2100, 160)} {...cue(1950)}>
              <span className={m.press} style={at(1950)}>
                Send to Mira to approve
              </span>
            </span>
            <span className={`${s.sent} ${m.swap}`} style={at(2160)}>
              Approved by Mira · posts Tue 8:00 am
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
