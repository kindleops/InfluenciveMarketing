import { Ic, Mono } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./brand.module.css";

/*
 * Brand, content and social for a dental practice: a guide that answers
 * what people ask before a consult, in the practice's own type, and the
 * week's posts cut from it and from the team. No before-and-after photos
 * and no promise about results anywhere. Marenhill Dental and its team
 * are fictional.
 */

export function Brand() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <article className={s.guide}>
        <p className={s.logo}>Marenhill Dental · Guides</p>
        <p className={s.h}>Before your implant consult</p>
        <p className={s.lead}>The first visit is a conversation and a scan. Nothing is decided that day.</p>
        <p className={s.sub}>What to bring</p>
        <ul className={s.list}>
          <li>A list of the medicines you take</li>
          <li>Your insurance card, if you have one</li>
          <li>Any X-rays from the last two years</li>
        </ul>
        <p className={s.sub}>What to ask</p>
        <ul className={s.list}>
          <li>Which steps does my plan need, and in what order?</li>
          <li>What does each step cost, and what does insurance cover?</li>
        </ul>
        <p className={s.by}>
          <Mono name="Ilse Moravec" tint="#e2ece7" ink="#2f6f5e" size={22} /> Reviewed by Dr. Moravec · Apr 2026
        </p>
      </article>
      <section className={s.week}>
        <p className={s.sh}>This week&rsquo;s posts</p>
        <div className={s.posts}>
          <figure className={`${s.post} ${s.p1} ${m.pop}`} style={at(400, 460)}>
            <span className={s.serif}>Saturdays, 8 to 1.</span>
            <figcaption>Hours</figcaption>
          </figure>
          <figure className={`${s.post} ${s.p2} ${m.pop}`} style={at(700, 460)}>
            <Mono name="Kim" tint="#f4e6d3" ink="#6b4318" size={44} />
            <span className={s.meet}>Meet Kim, hygienist</span>
            <figcaption>Team</figcaption>
          </figure>
          <figure className={`${s.post} ${s.p3} ${m.pop}`} style={at(1000, 460)} {...cue(1000)}>
            <span className={s.serif}>What to bring to an implant consult</span>
            <span className={s.dots} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <figcaption>From the guide</figcaption>
          </figure>
        </div>
        <div className={s.kit}>
          <span className={s.sw}>
            {["#2F6F5E", "#F4ECE0", "#E7EEE9", "#1C2B27"].map((c) => (
              <i key={c} style={{ background: c }} title={c} />
            ))}
          </span>
          <span className={s.type}>
            <b>Aa</b> Newsreader for the practice&rsquo;s voice, Inter for hours and facts
          </span>
        </div>
        <p className={`${s.sched} ${m.rise}`} style={at(1800)}>
          <Ic n="cal" size={13} /> Instagram and Facebook · Mon, Wed and Fri at 8:00 am
        </p>
      </section>
    </div>
  );
}
