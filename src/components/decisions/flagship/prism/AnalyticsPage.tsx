import { ANALYTICS } from "@/components/growth/analytics/definition";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { Plate } from "../proof/Plate";
import { Shell, list } from "../proof/Shell";
import { Prism } from "./Prism";
import s from "./page.module.css";

/*
 * /services/marketing-analytics. The film; the work as a ledger of its own,
 * in the order it is done; then one month of one shop: photographed, taken
 * apart on the bench, and its credit split on paper. The six areas are the
 * page's own (growth/analytics/definition.tsx).
 */
export function AnalyticsPage() {
  return (
    <Shell of={ANALYTICS}>
      <Room ground="porcelain" id="scope" aria-labelledby="scope-title">
        <div className={o.wrap}>
          <h2 id="scope-title" className={`${o.headline} ${s.title}`}>
            What has to be right before a report is
          </h2>
          <ul role="list" className={s.areas}>
            {ANALYTICS.areas.map((a) => (
              <li key={a.title}>
                <h3 className={o.title}>{a.title}</h3>
                <div>
                  <p className={o.body}>{a.text}</p>
                  <p className={o.small}>{list(a.items)}</p>
                </div>
                <p className={`${o.small} ${s.tools}`}>{a.tools.join(", ")}</p>
              </li>
            ))}
          </ul>
          <div className={s.no}>
            <h3 className={o.sub}>What we turn down</h3>
            <ul role="list" className={o.body}>
              {ANALYTICS.notFor.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          </div>
        </div>
      </Room>
      <Plate id="once-title" still="analytics-prism" light="night" place="high" title="One sale, counted once">
        <p className={o.lede}>The ad platforms, the site’s analytics and the shop’s books each count a month by their own rules.</p>
      </Plate>
      <Prism industry="service" />
    </Shell>
  );
}
