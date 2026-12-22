import { Day } from "./Day";
import { Falloff } from "./Falloff";
import { Replies } from "./Replies";
import { FRAMES } from "./frames";
import { startPlan } from "./model";
import { shootFor } from "./shoots";
import s from "./social.module.css";

/*
 * Social media's flagship: one day of shooting. A contact sheet of eight
 * setups, three exposures each, on a light table. Pick up a frame and it is
 * cut for the places it will run, round each app's own buttons and round
 * anything that must not be in the picture; it is given a job, or told it has
 * none; and it takes a day in the month. Then the replies underneath, and
 * the point where organic stops.
 *
 * The pictures are rendered scenes of invented businesses (scripts/shoots).
 * The crops are arithmetic on where things landed in each frame (./model).
 * Everything is server-rendered; without script the sheet, the month, the
 * replies and the falloff stand finished, and the controls step aside.
 */
export function SocialShoot({ industry }: { industry?: string }) {
  const shoot = shootFor(industry);
  const frames = FRAMES[shoot.id] ?? {};
  return (
    <section id={industry ? "flagship" : "demo"} className={s.root} aria-labelledby="shoot-title">
      <noscript>
        <style>{`.${s.root} [data-js]{display:none!important}`}</style>
      </noscript>
      <Day
        shoot={shoot}
        frames={frames}
        plan={startPlan(shoot)}
        head={
          <header className={s.head}>
            <h2 id="shoot-title" className={s.h2}>
              One day of shooting, <span>cut into a month.</span>
            </h2>
            <div>
              <p className={s.lead}>{shoot.day} Pick up a frame. See where it can run, what it is for, and when it should stay on the table.</p>
              <p className={s.example}>{shoot.example}</p>
            </div>
          </header>
        }
      />
      <Replies shoot={shoot} frames={frames} />
      <Falloff shoot={shoot} />
    </section>
  );
}
