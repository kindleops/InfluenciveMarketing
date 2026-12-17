import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { published } from "@/seo/registry";
import s from "../hub.module.css";
import a from "./atlas.module.css";
import { STOPS, stopName } from "./Atlas";

/*
 * The index below the map, set as the hubs' lower page is: the paper
 * section with every industry on one line, then the hubs' close.
 */
export function IndustryIndex() {
  const names = new Map(published.industries.map((p) => [p.slug, p.name]));
  const rows = STOPS.filter((x) => names.has(x.slug));
  return (
    <>
      <section id="index" className={`${s.connect} ${a.paper}`} aria-labelledby="index-title">
        <div className={s.connectWrap}>
          <header className={s.connectHead}>
            <h2 id="index-title" className={s.h2}>
              Every industry, one line each.
            </h2>
            <p className={s.sectionLead}>Each page shows every service at work in that industry, with the questions people there ask first.</p>
          </header>
          <ul className={a.list}>
            {rows.map((x) => (
              <li key={x.slug}>
                <Link href={`/industries/${x.slug}`} className={a.item}>
                  <b>{stopName(names.get(x.slug)!)}</b>
                  <span>{x.line}</span>
                  <svg width="14" height="14" viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M1 6h9.2M6.4 1.8 10.6 6l-4.2 4.2" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className={s.close} aria-labelledby="close-title" data-page-close="">
        <div className={s.closeWrap}>
          <h2 id="close-title" className={s.closeTitle}>
            Tell us about the business.
          </h2>
          <p className={s.closeBody}>The industry, what you sell and where growth stalls now. A senior person reads every brief and replies with where we would start.</p>
          <div className={s.ctas}>
            <Button href="/start?from=/industries" size="lg" arrow>
              Start a project
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
