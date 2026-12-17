import { Done, Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { Tally } from "../../ServiceMap";
import { at } from "../../cue";
import m from "../../motion.module.css";
import s from "./automation.module.css";

/*
 * Automation for a franchise system: opening a new location. When the
 * owner sets an opening date, the launch runs itself: the profile, the
 * page from the template, the pre-opening ads and waitlist emails, the
 * owner's photos captioned and filed. Each task lands on its own date.
 * Halcyra Swim School and the new pool are fictional.
 */

const TASKS = [
  { what: "Business Profile created, verification requested", when: "Apr 26" },
  { what: "Location page built from the template", when: "Apr 27" },
  { what: "Owner\u2019s 24 photos captioned and filed", when: "Apr 27", ai: true },
  { what: "Waitlist page and pre-opening ads live", when: "May 3" },
  { what: "Founding families email, 3 parts", when: "May 10" },
  { what: "Review requests after the first lessons", when: "Jun 12" },
];

export function Automation() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <header className={u.bar}>
        <span className={u.brand}>
          <Ic n="flag" size={15} /> Openings
        </span>
        <span className={s.name}>Halcyra Cedar Park · opens Sat, Jun 5</span>
        <span className={`${u.push} ${s.prog}`}>
          <b>
            <Tally moment="automation" value={5} from={0} at={400} length={1800} />
          </b>{" "}
          of 6 done
        </span>
      </header>
      <div className={s.body}>
        <ol className={s.tasks}>
          {TASKS.map((t, i) => (
            <li key={t.what} data-last={i === 5 ? "" : undefined}>
              {i < 5 ? (
                <span className={u.stack}>
                  <span className={`${s.ring} ${m.out}`} style={at(450 + i * 360, 140)} />
                  <span className={m.swap} style={at(500 + i * 360)}>
                    <Done />
                  </span>
                </span>
              ) : (
                <span className={s.ring} />
              )}
              <span className={s.what}>
                {t.what}
                {t.ai ? <span className={s.ai}>Read and captioned by a model, checked by the owner</span> : null}
              </span>
              <span className={s.when}>{t.when}</span>
            </li>
          ))}
        </ol>
        <aside className={`${s.photos} ${m.rise}`} style={at(1300)}>
          <p className={s.ph}>Photos, captioned</p>
          {[
            ["Teaching pool, 4 lanes, heated to 90°F", "#3c9fb3"],
            ["Family changing rooms", "#d9cfc2"],
            ["Viewing gallery for parents", "#c4d6dc"],
          ].map(([c, bg]) => (
            <figure key={c} className={s.photo}>
              <span style={{ background: bg }} />
              <figcaption>{c}</figcaption>
            </figure>
          ))}
        </aside>
      </div>
    </div>
  );
}
