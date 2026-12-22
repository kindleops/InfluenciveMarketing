import { EMAIL } from "@/components/growth/email/definition";
import env from "../../material/environments.module.css";
import { Shell, Tools } from "../proof/Shell";
import { Inbox } from "./Inbox";
import s from "./page.module.css";

/*
 * /services/email-marketing. The film, one reader's year, and then the work
 * in the order a letter meets it: who should get it, what it says, whether it
 * arrived and earned its place. The six areas are the page's own
 * (growth/email/definition.tsx), each a sheet of the same paper.
 */
const area = (title: string) => EMAIL.scope.areas.find((a) => a.title === title)!;
const STEPS = [
  { ask: "Who should get it?", areas: ["Sign-up", "Segments"] },
  { ask: "What do they get?", areas: ["Flows", "Campaigns"] },
  { ask: "Did it arrive, and did it matter?", areas: ["Deliverability", "Measurement"] },
];

export function EmailPage() {
  return (
    <Shell slug="email-marketing" title={EMAIL.title} lead={EMAIL.lead} film={EMAIL.film} toolLink={EMAIL.toolLink} close={EMAIL.close}>
      <Inbox industry="service" />
      <section className={`${env.dusk} ${s.scope}`} id="scope" aria-labelledby="scope-title">
        <div className={s.wrap}>
          <h2 id="scope-title">
            Three questions <em>behind every send.</em>
          </h2>
          <ol role="list" className={s.steps}>
            {STEPS.map((q) => (
              <li key={q.ask}>
                <h3>{q.ask}</h3>
                {q.areas.map(area).map((a) => (
                  <div className={s.sheet} key={a.title}>
                    <h4>{a.title}</h4>
                    <p>{a.text}</p>
                    <p className={s.items}>{a.items.join(" · ")}</p>
                    <Tools area={a} />
                  </div>
                ))}
              </li>
            ))}
          </ol>
          <div className={s.never}>
            <h3>We do not send</h3>
            <ul role="list">
              {EMAIL.notFor.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </Shell>
  );
}
