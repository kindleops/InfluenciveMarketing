import env from "../../material/environments.module.css";
import { Day } from "./Day";
import { DAYS } from "./days";
import s from "./ai.module.css";

/*
 * AI automation's flagship: one working day at the page's fictional
 * business, and a pane of glass laid over it. What is under the glass the
 * system settles by itself; what is outside waits for a person. The visitor
 * moves the glass and the day is worked out again (./model.ts). Any piece of
 * work opens to be read closely: what it read, how sure it was, what it
 * would use, what a person changed and what that taught it.
 *
 * On /services/ai-automation, on each of its industry pages and on the
 * healthcare agent page. Pages without a day in ./days render nothing.
 */
type Props = {
  industry: string;
  identity?: { mark: string; name: string; line?: string; color?: string };
};

export function Orchestration({ industry, identity }: Props) {
  const day = DAYS[industry];
  if (!day) return null;
  const who = { mark: identity?.mark ?? day.mark, name: identity?.name ?? day.name, color: identity?.color ?? day.color };
  return (
    <section id="orchestration" className={`${env.nightfall} ${s.root}`} aria-labelledby="orchestration-title">
      <Day
        day={day}
        who={who}
        intro={
          <header className={s.intro}>
            <h2 id="orchestration-title" className={s.h2}>
              Decide what it may do <em>without asking.</em>
            </h2>
            <p className={s.lead}>{day.lead}</p>
          </header>
        }
      />
    </section>
  );
}
