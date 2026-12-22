import { ANALYTICS } from "@/components/growth/analytics/definition";
import env from "../../material/environments.module.css";
import { Shell, Tools } from "../proof/Shell";
import { Prism } from "./Prism";
import s from "./page.module.css";

/*
 * /services/marketing-analytics. The film, the bench, and then the work as
 * one run from the tag on the page to the decision in the meeting: many
 * strands at the top, one at the bottom. The six areas are the page's own
 * (growth/analytics/definition.tsx), in their order.
 */
const STRANDS = [4, 26, 50, 74, 96];
/** Each strand meets its neighbor on the way down, until one is left. */
const paths = STRANDS.map((x, i) => {
  const join = [0.62, 0.34, 1, 0.34, 0.62][i];
  if (x === 50) return "M50 0V600";
  const to = join * 600;
  return `M${x} 0V${to - 150}C${x} ${to - 60} 50 ${to - 90} 50 ${to}`;
});

export function AnalyticsPage() {
  return (
    <Shell slug="marketing-analytics" title={ANALYTICS.title} lead={ANALYTICS.lead} film={ANALYTICS.film} toolLink={ANALYTICS.toolLink} close={ANALYTICS.close}>
      <Prism industry="service" />
      <section className={`${env.porcelain} ${s.scope}`} id="scope" aria-labelledby="scope-title">
        <div className={s.wrap}>
          <h2 id="scope-title">
            From the tag on the page <em>to the decision in the meeting.</em>
          </h2>
          <div className={s.run}>
            <svg className={s.strands} viewBox="0 0 100 600" preserveAspectRatio="none" aria-hidden="true">
              {paths.map((d) => (
                <path key={d} d={d} />
              ))}
            </svg>
            <ol role="list" className={s.areas}>
              {ANALYTICS.scope.areas.map((a) => (
                <li key={a.title}>
                  <h3>{a.title}</h3>
                  <div>
                    <p>{a.text}</p>
                    <p className={s.items}>{a.items.join(" · ")}</p>
                  </div>
                  <Tools area={a} />
                </li>
              ))}
            </ol>
          </div>
          <div className={s.no}>
            <h3>What we turn down</h3>
            <ul role="list">
              {ANALYTICS.notFor.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </Shell>
  );
}
