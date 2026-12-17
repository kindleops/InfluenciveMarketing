import { Done, Ic, Mono } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./brand.module.css";

/*
 * Brand, content and social for a law firm: the month's editorial plan by
 * practice area beside the article in the firm's own type. Every piece
 * passes an attorney's review before it goes out; here the review comes
 * back approved, the article is published, and a post cut from it is
 * scheduled. The pieces explain; none of them promises a result. Orrindale
 * Law Group is fictional.
 */

const PLAN = [
  { day: "Apr 7", title: "Do you need a will if you rent?", area: "Estate", state: "Live" },
  { day: "Apr 14", title: "An OVI stop, step by step", area: "Criminal", state: "Live" },
  { day: "Apr 21", title: "The first week after a car accident", area: "Injury", state: "review", on: true },
  { day: "Apr 28", title: "Naming a guardian for your children", area: "Estate", state: "Draft" },
];

export function Brand() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <section className={s.plan}>
        <header className={s.ph}>
          <b>April plan</b>
          <span>4 articles · 12 posts</span>
        </header>
        <ol className={s.rows}>
          {PLAN.map((p) => (
            <li key={p.title} data-on={p.on ? "" : undefined}>
              <span className={s.day}>{p.day}</span>
              <span className={s.title}>
                {p.title}
                <small>{p.area}</small>
              </span>
              {p.state === "review" ? (
                <span className={u.stack}>
                  <span className={`${u.tag} ${m.out}`} data-t="warn" style={at(1900, 160)}>
                    In review
                  </span>
                  <span className={`${u.tag} ${m.swap}`} data-t="ok" style={at(1950)}>
                    Approved
                  </span>
                </span>
              ) : (
                <span className={u.tag} data-t={p.state === "Live" ? "ok" : undefined}>
                  {p.state}
                </span>
              )}
            </li>
          ))}
        </ol>
        <div className={`${s.review} ${m.rise}`} style={at(1500)}>
          <Mono name="Teresa Vandermeer" tint="#efe3e1" ink="#5b1f24" size={26} />
          <p>
            <b>Teresa Vandermeer</b>
            Approved. Keep the line on calling your own insurer first.
          </p>
        </div>
      </section>

      <section className={s.page}>
        <div className={s.mast}>
          <span className={s.firm}>Orrindale Law Group</span>
          <span className={s.sec}>Guides</span>
        </div>
        <article className={s.article}>
          <p className={s.kicker}>Injury · 5 min read</p>
          <p className={s.h}>The first week after a car accident</p>
          <ol className={s.points}>
            <li>Get seen by a doctor, even if you feel fine.</li>
            <li>Photograph the cars, the road and any injuries.</li>
            <li>Keep every bill and every letter from an insurer.</li>
          </ol>
          <p className={s.fine}>General information, not legal advice for your situation.</p>
        </article>
        <div className={s.actions}>
          <span className={`${u.btn} ${s.publish}`} {...cue(2500)}>
            <span className={m.press} style={at(2500)}>
              Publish
            </span>
          </span>
          <span className={`${s.live} ${m.rise}`} style={at(2800)}>
            <Done /> Live at /guides/first-week-after-a-car-accident
          </span>
        </div>
        <div className={`${s.post} ${m.rise}`} style={at(3500)}>
          <span className={s.tile} aria-hidden="true">
            <span>The first week, in 3 steps</span>
          </span>
          <span className={s.postText}>
            <b>
              <Ic n="cal" size={13} /> LinkedIn · Thu, Apr 23, 8:30 am
            </b>
            A short read from our injury team, linked to the guide.
          </span>
        </div>
      </section>
    </div>
  );
}
