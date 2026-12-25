import { Gradient } from "../../gradient/Gradient";
import env from "../../material/environments.module.css";
import { round, wide } from "./fonts";
import { SITES } from "./sites";
import { Wall } from "./Wall";
import i from "./intro.module.css";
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
    <section id="wall" className={`${env.daybreak} ${s.root} ${i.root} ${wide.variable} ${round.variable}`} aria-labelledby="wall-title">
      <Gradient seed={0.47} className={`${s.light} ${i.light}`} />
      <div className={i.intro}>
        <h2 id="wall-title">Five requests, and no developer</h2>
        <div>
          <p className={i.lead}>Every page of one site hangs on this wall, and you are its editor. Make a change and watch where it goes.</p>
          <p className={i.label}>Example business · simulated site</p>
        </div>
      </div>
      <Wall site={site} />
    </section>
  );
}
