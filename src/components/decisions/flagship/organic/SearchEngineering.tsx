import env from "../../material/environments.module.css";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { Instrument } from "./Instrument";
import { SITES } from "./sites";
import { roofing } from "./site-roofing";
import s from "./organic.module.css";

/*
 * Organic SEO's flagship: a search engineering instrument, set at the page's
 * fictional business (the hero film's identity) on an example site. It sits
 * between the hero and the chapters on every /services/seo/<industry> page,
 * and under the film on /services/seo.
 *
 * The statement and what is followed stand outside the instrument, in the
 * page's own type; then the instrument takes the whole screen, edge to edge.
 * Its night has one light (Index, material/environments.module.css), behind
 * the glass of the inspector; the result and the page under review are paper.
 */
type Props = {
  service: string;
  industry: string;
  identity?: { mark: string; name: string; line?: string; color?: string };
};

export function SearchEngineering({ industry, identity }: Props) {
  // "service" is /services/seo itself; SITES holds one site per industry page.
  const site = industry === "service" ? roofing : SITES[industry];
  if (!site) return null;
  const id = "search-engineering";
  const who = identity ?? { mark: site.host[0].toUpperCase(), name: site.host };
  // Under the film the words stand in daylight; on an industry page the ground around them is the night's.
  const day = industry === "service";
  const title = `From the first crawl to ${site.outcome}`;
  return (
    <section id={id} className={`${env.index} ${s.root}`} aria-labelledby={`${id}-title`}>
      <Room as="header" ground={day ? "porcelain" : "void"} tight className={s.head}>
        <div className={`${o.wrap} ${s.intro}`}>
          <h2 id={`${id}-title`} className={o.headline}>
            {title}
            <span className="sr-only">.</span>
          </h2>
          <div>
            <p className={day ? o.lede : o.body}>{site.intro}</p>
            <p className={o.fine}>Simulated, not a forecast</p>
          </div>
        </div>
      </Room>
      <Instrument site={site} identity={who} id={id} />
    </section>
  );
}
