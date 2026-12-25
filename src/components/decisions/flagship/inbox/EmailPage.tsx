import { EMAIL } from "@/components/growth/email/definition";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { Plate } from "../proof/Plate";
import { Shell, list } from "../proof/Shell";
import { Inbox } from "./Inbox";
import s from "./page.module.css";

/*
 * /services/email-marketing. The film; the pile every new letter joins,
 * photographed; one reader's year; and then the work under the three
 * questions a letter has to answer. The six areas are the page's own
 * (growth/email/definition.tsx).
 */
const area = (title: string) => EMAIL.areas.find((a) => a.title === title)!;
const STEPS = [
  { ask: "Who should get it?", areas: ["Sign-up", "Segments"] },
  { ask: "What do they get?", areas: ["Flows", "Campaigns"] },
  { ask: "Did it arrive, and did it matter?", areas: ["Deliverability", "Measurement"] },
];

export function EmailPage() {
  return (
    <Shell of={EMAIL} asks="porcelain">
      <Plate id="pile-title" still="email-letters" light="morning" title="Every email competes with a full inbox">
        <p className={o.lede}>Yours is one more envelope on the pile, so each one has to be worth the minute it takes.</p>
      </Plate>
      <Inbox industry="service" />
      <Room id="scope" aria-labelledby="scope-title">
        <div className={o.wrap}>
          <h2 id="scope-title" className="sr-only">
            <span>What the work covers</span>
          </h2>
          <ol role="list" className={s.steps}>
            {STEPS.map((q) => (
              <li key={q.ask}>
                <h3 className={o.headline}>{q.ask}</h3>
                {q.areas.map(area).map((a) => (
                  <div key={a.title}>
                    <h4 className={o.sub}>{a.title}</h4>
                    <p className={o.body}>{a.text}</p>
                    <p className={o.small}>{list(a.items)}</p>
                    <p className={`${o.small} ${s.tools}`}>{a.tools.join(", ")}</p>
                  </div>
                ))}
              </li>
            ))}
          </ol>
          <div className={s.never}>
            <h3 className={o.sub}>We do not send</h3>
            <ul role="list" className={o.body}>
              {EMAIL.notFor.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          </div>
        </div>
      </Room>
    </Shell>
  );
}
