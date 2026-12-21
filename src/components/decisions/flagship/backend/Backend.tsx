import env from "../../material/environments.module.css";
import { Recorder } from "./Recorder";
import s from "./backend.module.css";

/*
 * The back-end page's instrument, between the hero and the scope: the
 * hero's orders service, running, for the visitor to break. It carries what
 * the small capacity model before it taught (requests a second, one
 * worker's limit, when another is added, the 429 at the ceiling) and keeps
 * its anchor, #load.
 */
export function Backend() {
  return (
    <section id="load" className={`${env.nightfall} ${s.wrap}`} aria-labelledby="load-title">
      <Recorder
        head={
          <div className={s.intro}>
            <h2 id="load-title" className={s.h2}>
              Go on, break it. <span>Then count the orders.</span>
            </h2>
            <p className={s.lead}>
              Nettlefield Market&rsquo;s orders service, running. Time moves left. Raise the traffic, stop a worker, take the CRM down, change the schema. Then open any order and read what the code did.
            </p>
            <p className={s.label}>Example service · simulated traffic</p>
          </div>
        }
      />
    </section>
  );
}
