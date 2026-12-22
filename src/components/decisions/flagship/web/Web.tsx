import { Gradient } from "../../gradient/Gradient";
import env from "../../material/environments.module.css";
import { round, wide } from "./fonts";
import { SITES } from "./sites";
import { Wall } from "./Wall";
import s from "./web.module.css";

/*
 * Web design's flagship: every page of an example site on one wall, and the
 * week of requests its own editor deals with. On the service page and on
 * every /services/web-design/<industry> page, each with a site written for
 * that industry (sites-*.ts). Only the one site is sent to the browser.
 */
export function Web({ industry = "service" }: { industry?: string }) {
  const site = SITES[industry];
  if (!site) return null;
  return (
    <section id="wall" className={`${env.daybreak} ${s.root} ${wide.variable} ${round.variable}`} aria-labelledby="wall-title">
      <Gradient seed={0.47} className={s.light} />
      <div className={s.intro}>
        <h2 id="wall-title" className={s.h2}>
          Five requests this week. <em>No developer.</em>
        </h2>
        <p className={s.lead}>This is every page of one site, on one wall, and you are its editor. Open a request, make the change, and watch where it goes.</p>
        <p className={s.label}>Example business · simulated site</p>
      </div>
      <Wall site={site} />
    </section>
  );
}
