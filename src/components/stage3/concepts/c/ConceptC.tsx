import Link from "next/link";
import { brand } from "@/config/brand";
import { Exhibit } from "./Exhibit";
import { serif } from "./fonts";
import s from "./conceptC.module.css";

/* Concept C, "Editorial Technology Institution".
   A spread, not a dashboard. The left page carries the type: a running head,
   the headline in a display serif, a short standfirst and one call to
   action, then Fig. 2, a live section drawing of the object. The right page
   is Fig. 1, a study of that object rendered offline with three.js (and
   captioned as rendered): turned aluminium, optical glass and a cobalt core
   on an ivory plinth in raking daylight. The object is the argument: three
   disciplines machined as one body around one core. The two figures are
   linked: choosing a discipline in Fig. 2 sweeps a light onto its tier here.

   Everything above the fold is static HTML and images; the drawing is
   server-rendered SVG that the client animates only while it is on screen. */

const P = "/stage3/concepts/c/";
const TIERS = ["build", "automate", "grow"] as const;

export function ConceptC() {
  return (
    <section className={`${s.hero} ${serif.variable}`} aria-labelledby="hero-title" data-concept-c="">
      <div className={s.grid}>
        <p className={s.head}>Build. Automate. Grow.</p>

        <h1 id="hero-title" className={s.h1}>
          <span className={s.line}>Software, AI&nbsp;agents</span> <span className={s.line}>and growth,</span> <em className={s.line}>as one practice.</em>
        </h1>

        <div className={s.dek}>
          <p className={s.standfirst}>
            {brand.name} designs and engineers the software a business runs on, the AI agents and automations that work inside it, and the search, paid media and
            conversion that bring demand to it.
          </p>
          <Link href="/start" className={s.cta}>
            Start a project
            <svg width="18" height="10" viewBox="0 0 18 10" aria-hidden="true">
              <path d="M0 5h16M12 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.25" />
            </svg>
          </Link>
        </div>

        <Exhibit />

        <figure className={s.photo}>
          <div className={s.frame}>
            <picture className={s.picture}>
              <source media="(min-width: 1080px)" type="image/avif" srcSet={`${P}fig1-port-900.avif 900w, ${P}fig1-port.avif 1500w`} sizes="40vw" />
              <source media="(min-width: 1080px)" type="image/webp" srcSet={`${P}fig1-port-900.webp 900w, ${P}fig1-port.webp 1500w`} sizes="40vw" />
              <source media="(max-width: 699px)" type="image/avif" srcSet={`${P}fig1-m-800.avif 800w, ${P}fig1-m.avif 1170w`} sizes="100vw" />
              <source media="(max-width: 699px)" type="image/webp" srcSet={`${P}fig1-m-800.webp 800w, ${P}fig1-m.webp 1170w`} sizes="100vw" />
              <source type="image/avif" srcSet={`${P}fig1-land-1000.avif 1000w, ${P}fig1-land.avif 1800w`} sizes="100vw" />
              <source type="image/webp" srcSet={`${P}fig1-land-1000.webp 1000w, ${P}fig1-land.webp 1800w`} sizes="100vw" />
              <img
                className={s.img}
                src={`${P}fig1-land.jpg`}
                alt="A rendered study of a machined object on an ivory plinth in low sunlight: a satin-brushed aluminium base, a thick ring of optical glass that bends and magnifies the cobalt-blue core inside it, and a knurled aluminium crown. Its long shadow falls across the stone."
                width={1800}
                height={1350}
                fetchPriority="high"
                decoding="async"
              />
            </picture>
            {/* Light layers, one per tier: the same frame lit by a second source, minus the base
                exposure. Fig. 2 sets data-tier on the section; the chosen layer sweeps in. */}
            {TIERS.map((t) => (
              <picture key={t} className={s.layer} data-id={t}>
                <source media="(min-width: 1080px)" type="image/avif" srcSet={`${P}fig1-port-${t}.avif`} />
                <source media="(min-width: 1080px)" type="image/webp" srcSet={`${P}fig1-port-${t}.webp`} />
                <source media="(max-width: 699px)" type="image/avif" srcSet={`${P}fig1-m-${t}.avif`} />
                <source media="(max-width: 699px)" type="image/webp" srcSet={`${P}fig1-m-${t}.webp`} />
                <source type="image/avif" srcSet={`${P}fig1-land-${t}.avif`} />
                <img className={s.img} src={`${P}fig1-land-${t}.webp`} alt="" width={1800} height={1350} decoding="async" fetchPriority="low" />
              </picture>
            ))}
          </div>
          <figcaption className={s.photoCap}>
            <span className={s.capFig}>Fig. 1</span>
            <span>Study in turned aluminium, optical glass and cobalt. Rendered.</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
