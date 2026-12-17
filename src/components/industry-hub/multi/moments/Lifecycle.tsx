import { Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import { Photo } from "../Photo";
import s from "./lifecycle.module.css";

/*
 * Email for a franchise system: one brand template, a local layer per
 * pool. After a skill check, a child's family hears what was passed and
 * what comes next, signed by their own coach, with their own pool's news
 * underneath. The local block is switched on here for South Lamar.
 * Halcyra Swim School and the family are fictional.
 */

export function Lifecycle() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <div className={s.side}>
        <p className={s.sh}>Skill check passed · template</p>
        <div className={s.block}>
          <Ic n="lock" size={12} /> Brand: header, progress, footer
        </div>
        <div className={s.block}>
          <Ic n="user" size={12} /> From the roster: child, level, coach
        </div>
        <div className={`${s.block} ${s.local} ${m.mark}`} style={at(1500, 300, { "--mark-from": "#fff", "--mark-line-from": "rgb(13 47 63 / 0.14)" })} {...cue(1450)}>
          <Ic n="pin" size={12} /> Local: South Lamar news
        </div>
        <p className={s.sh2}>Other pools&rsquo; local blocks this week</p>
        <ul role="list" className={s.others}>
          <li>
            <b>Mueller</b> A new Saturday Minnows 2 class
          </li>
          <li>
            <b>Frisco</b> Coach Ana joins on Tuesdays
          </li>
          <li>
            <b>Round Rock</b> Waitlist families get first pick
          </li>
        </ul>
        <p className={s.sent}>Sends after every passed check, all 62 pools</p>
      </div>
      <section className={`${s.mail} ${m.rise}`} style={at(300, 460)}>
        <div className={s.sheet}>
          <Photo className={s.hero} shot="lane" />
          <p className={s.big}>Leo passed Minnows 1.</p>
          <ul className={s.skills}>
            <li>Floats on his back for 10 seconds</li>
            <li>Kicks across the pool with a noodle</li>
          </ul>
          <p className={s.next}>
            Next: <b>Minnows 2</b>, Thursdays 4:30 pm. &ldquo;He&rsquo;s ready for face-in kicking.&rdquo; Coach Bree
          </p>
          <div className={`${s.news} ${m.rise}`} style={at(1700)}>
            <b>South Lamar</b> Closed Mon, May 25 for Memorial Day. Make-ups open that week.
          </div>
        </div>
      </section>
    </div>
  );
}
