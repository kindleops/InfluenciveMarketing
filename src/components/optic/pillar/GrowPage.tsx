import { PILLAR_PAGES } from "@/content/pillars";
import { Fold } from "../Fold";
import { Optic, Room } from "../Optic";
import o from "../optic.module.css";
import { Asks, Last, PillarLd, Scene, service, stages, StageText, step, Talk, Together, Way } from "./parts";
import s from "./grow.module.css";

/*
 * Grow. Six disciplines, so the pictures are cut like a street at night, and
 * two of them are mornings, each on a row of its own. The project runs along one arc, the
 * outermost ring of the lens the page opens with.
 */
export function GrowPage() {
  const copy = PILLAR_PAGES.grow;
  return (
    <>
      <PillarLd id="grow" />
      <Optic>
        <Way id="grow" still="grow-lens" alt="The lens of a lighthouse, close: rings of glass prisms in a brass frame with a warm lamp behind them. Engraved around the frame: found, chose, stayed, returned." note="Found, chose, stayed, returned: engraved around the lens, the way a customer takes." />

        <Room bleed id="services" aria-labelledby="services-title">
          <div className={s.first}>
            <Scene of={service("grow", "seo", "seo-drawer", "How we do SEO")} className={s.drawer} />
            <h2 id="services-title" className={`${o.title} ${s.head}`}>
              Grow services, and when to choose each
            </h2>
          </div>
          <div className={s.street}>
            <Scene of={service("grow", "paid-media", "paid-lightbox", "How we run paid media")} className={s.poster} />
            <Scene of={service("grow", "local-seo", "local-town", "How we work on local search")} className={s.town} />
          </div>
          <Scene of={service("grow", "cro", "cro-crowd", "How we test and improve pages")} className={`${s.whole} ${s.crowd}`} ground="porcelain" />
          <Scene of={service("grow", "marketing-analytics", "analytics-prism", "How we measure marketing")} className={`${s.whole} ${s.prism}`} />
          <Scene of={service("grow", "marketing-automation", "automation-pigeonholes", "How we set up the follow-up")} className={`${s.whole} ${s.holes}`} ground="porcelain" />
        </Room>

        <Room id="what" tight aria-labelledby="covers-title">
          <div className={o.wrap}>
            <Fold id="covers" title="What Grow covers" className={o.title} bare>
              <ul role="list" className={s.covers}>
                {copy.covers.map((c) => (
                  <li key={c.title}>
                    <h3 className={o.title}>{c.title}</h3>
                    <p className={o.body}>{c.text}</p>
                  </li>
                ))}
              </ul>
              <p className={`${o.lede} ${s.footing}`}>{copy.footing}</p>
            </Fold>
          </div>
        </Room>

        <Room ground="porcelain" id="process" tight aria-labelledby="process-title" className={s.process}>
          <div className={o.wrap}>
            <svg className={s.arc} viewBox="0 0 540 1080" aria-hidden="true">
              <path d="M-1200 1H0A539 539 0 0 1 0 1079" pathLength={1} />
            </svg>
            <h2 id="process-title" className={o.headline}>
              How a project runs
            </h2>
            <ol role="list" className={s.stages}>
              {stages("grow").map((x, i) => (
                <li key={x.title} style={step(i)}>
                  <StageText of={x} />
                </li>
              ))}
            </ol>
          </div>
        </Room>

        <Room id="brought" tight aria-labelledby="brought-title">
          <Talk id="grow" set="beside" />
        </Room>

        <Room ground="porcelain" id="faq" tight aria-labelledby="faq-title">
          <div className={o.wrap}>
            <Together id="grow" className={s.together} />
          </div>
          <Asks id="grow" set="under" />
        </Room>

        <Last id="grow" title="Start with what you want to be found for" sun={56} />
      </Optic>
    </>
  );
}
