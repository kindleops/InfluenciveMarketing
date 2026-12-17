import { Done, Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { Tally } from "../../ServiceMap";
import { at } from "../../cue";
import m from "../../motion.module.css";
import { Photo } from "../Photo";
import s from "./automation.module.css";

/*
 * Automation for a franchise system: opening a new location. When the
 * owner sets an opening date, the launch runs itself: the profile, the
 * page from the template, the pre-opening ads and waitlist emails, the
 * owner's photos captioned and filed. Each task lands on its own date.
 * Halcyra Swim School and the new pool are fictional.
 */

const TASKS = [
  { what: "Business Profile created, verification requested", when: "Apr 27" },
  { what: "Location page built from the template", when: "Apr 28" },
  { what: "Owner\u2019s 24 photos captioned and filed", when: "Apr 28", ai: true },
  { what: "Waitlist page and pre-opening ads live", when: "May 4" },
  { what: "Founding families email, 3 parts", when: "May 11" },
  { what: "Review requests after the first lessons", when: "Jun 13" },
];

export function Automation() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <header className={u.bar}>
        <span className={u.brand}>
          <Ic n="flag" size={15} /> Openings
        </span>
        <span className={s.name}>Halcyra Cedar Park · opens Sat, Jun 6</span>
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
        <div className={`${s.photos} ${m.rise}`} style={at(1300)}>
          <p className={s.ph}>Photos, captioned</p>
          {(
            [
              ["Teaching pool, heated to 90°F", "deck"],
              ["The shallow end, lane by lane", "lane"],
              ["Where parents watch from the deck", "side"],
            ] as const
          ).map(([c, shot]) => (
            <figure key={c} className={s.photo}>
              <Photo shot={shot} />
              <figcaption>{c}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </div>
  );
}
