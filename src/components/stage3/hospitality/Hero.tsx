import Link from "next/link";
import { brand } from "@/config/brand";
import { Ticker } from "./Ticker";
import s from "./hero.module.css";

/*
 * The opening: Wrenmoor House (fictional) across its canal at blue hour,
 * rendered offline with three.js for this page. Three light layers, each the
 * difference a group of lamps makes, are screen-blended over the dusk frame
 * and come on one group at a time: evening arriving at the house. CSS only,
 * so the lit house is there without JavaScript and at once when motion is
 * reduced.
 */

const P = "/stage3/hospitality/";

function Frame({ name, alt, light }: { name: "dusk" | "g1" | "g2" | "g3"; alt?: string; light?: boolean }) {
  const fallback = light ? "webp" : "jpg";
  return (
    <picture className={light ? s.light : s.base} data-g={light ? name : undefined}>
      <source media="(max-aspect-ratio: 4/5)" srcSet={`${P}facade-port-${name}.avif`} type="image/avif" />
      <source media="(max-aspect-ratio: 4/5)" srcSet={`${P}facade-port-${name}.${fallback}`} />
      <source srcSet={name === "dusk" ? `${P}facade-land-dusk-1200.avif 1200w, ${P}facade-land-dusk.avif 2400w` : `${P}facade-land-${name}.avif 2400w`} sizes="100vw" type="image/avif" />
      <img src={`${P}facade-land-${name}.${fallback}`} alt={alt ?? ""} aria-hidden={alt ? undefined : true} width={2400} height={1350} fetchPriority={light ? "low" : "high"} decoding="async" />
    </picture>
  );
}

export type Crumb = { name: string; path: string };

/** `crumbs` (the live page) puts the breadcrumb trail where the kicker sits;
    the kicker's "Hospitality & luxury" is the trail's last step. */
export function Hero({ crumbs }: { crumbs?: Crumb[] }) {
  return (
    <section className={s.hero} aria-labelledby="hosp-title">
      <div className={s.stage}>
        <Frame name="dusk" alt="Wrenmoor House, a fictional country house hotel, at dusk across a long reflecting canal. Its windows light one group at a time as evening comes." />
        <Frame name="g1" light />
        <Frame name="g2" light />
        <Frame name="g3" light />
      </div>
      <div className={s.shade} aria-hidden="true" />

      <div className={s.copy}>
        <div className={s.top}>
          {crumbs ? (
            <nav aria-label="Breadcrumb" className={s.crumbs}>
              <ol>
                <li>
                  <Link href="/">Home</Link>
                </li>
                {crumbs.map((c, i) => (
                  <li key={c.path}>{i === crumbs.length - 1 ? <span aria-current="page">{c.name}</span> : <Link href={c.path}>{c.name}</Link>}</li>
                ))}
              </ol>
            </nav>
          ) : (
            <p className={s.kicker}>
              <span>{brand.name}</span> Hospitality &amp; luxury
            </p>
          )}
          <h1 id="hosp-title" className={s.title}>
            The stay begins long before arrival.
          </h1>
        </div>
        <p className={s.lead}>
          Guests judge a house by its website, its replies and whether anyone remembers them the second time. We build the reservations, concierge and guest records that let a small team give every guest that attention, from the first letter to the return.
        </p>
        <div className={s.ctas}>
          <Link href="/start" className={s.primary}>
            Start a project
          </Link>
          <a href="#journey" className={s.secondary}>
            Follow one guest&apos;s stay
          </a>
        </div>
      </div>

      <Ticker />
      <p className={s.caption}>Wrenmoor House is a fictional property, rendered for this page. Every guest, room and time below is example data.</p>
    </section>
  );
}
