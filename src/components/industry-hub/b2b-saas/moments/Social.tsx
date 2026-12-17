import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./social.module.css";

/*
 * Social media for software: the week's posts from the people buyers
 * listen to, the founder, the head of customer success and a field
 * engineer, each in their own voice and each from the field report. A
 * person approves every post before it is scheduled; the pointer schedules
 * the founder's. Trellicor and its people are fictional.
 */

const QUEUE = [
  { who: "Rafa Molina", role: "Customer success", text: "What a store manager told me about the July heat", when: "Tue 8:10 am" },
  { who: "Kit Osei", role: "Field engineer", text: "Three coil photos and what each one meant", when: "Thu 12:30 pm" },
];

export function Social() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Posts this week</span>
        <span className={k.soft}>Trellicor · people, not the logo</span>
      </div>
      <div className={s.body}>
        <article className={s.post}>
          <p className={s.author}>
            <span className={k.initials}>AL</span>
            <span>
              <b>Avery Lund</b>
              <small>Founder, Trellicor</small>
            </span>
          </p>
          <p className={s.text}>
            We counted every emergency cooler call across 1,900 grocery stores last year. July had 78 per 100 stores; January had 22. The stores with the fewest all did one thing in May: they cleaned the condenser coils.
          </p>
          <div className={s.image} aria-hidden="true">
            {[22, 20, 24, 31, 44, 63, 78, 74, 52, 33, 24, 21].map((c, i) => (
              <span key={i} style={{ height: `${(c / 80) * 100}%` }} data-hot={i >= 5 && i <= 7 ? "" : undefined} />
            ))}
          </div>
          <div className={s.actions}>
            <span className={s.state}>
              <span className={k.stack}>
                <span className={m.out} style={at(1500, 160)}>Approved by Avery</span>
                <span className={m.swap} style={at(1560)}>Scheduled · Mon 7:45 am</span>
              </span>
            </span>
            <span className={`${k.btn} ${m.out}`} style={at(1500, 200)} {...cue(1350)}>
              <span className={m.press} style={at(1350)}>
                Schedule
              </span>
            </span>
          </div>
        </article>

        <div className={s.queue}>
          <p className={k.label}>Also this week</p>
          {QUEUE.map((q, i) => (
            <div key={q.who} className={`${s.item} ${m.rise}`} style={at(300 + i * 120)}>
              <p className={s.qWho}>
                <span className={k.initials}>{q.who.split(" ").map((w) => w[0]).join("")}</span>
                <span>
                  <b>{q.who}</b>
                  <small>{q.role}</small>
                </span>
              </p>
              <p className={s.qText}>{q.text}</p>
              <p className={s.qWhen}>{q.when} · waiting for approval</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
