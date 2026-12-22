import env from "../../material/environments.module.css";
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
 * Its own environment (Index, material/environments.module.css): deep ink
 * and a precise, cool light, glass only where a tool sits over the graph,
 * and paper for the page under review. The section opens on an editorial
 * spread (a specification column and the statement), then the instrument
 * runs full bleed.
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
  return (
    <section id={id} className={`${env.index} ${s.root}`} aria-labelledby={`${id}-title`}>
      <div className={s.intro}>
        <dl className={s.spec}>
          <div>
            <dt>Discipline</dt>
            <dd>Search engineering</dd>
          </div>
          <div>
            <dt>Example site</dt>
            <dd>{site.host}</dd>
          </div>
          <div>
            <dt>Stages</dt>
            <dd>Crawl to attribution, nine</dd>
          </div>
          <div>
            <dt>Data</dt>
            <dd>Simulated, not a forecast</dd>
          </div>
        </dl>
        <div className={s.lede}>
          <h2 id={`${id}-title`} className={s.h2}>
            From the first crawl to {site.outcome}.
          </h2>
          <p className={s.introP}>{site.intro}</p>
        </div>
      </div>
      <Instrument site={site} identity={who} id={id} />
    </section>
  );
}
