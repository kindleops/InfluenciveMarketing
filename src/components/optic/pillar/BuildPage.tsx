import { PILLAR_PAGES } from "@/content/pillars";
import { Optic, Room, Scope } from "../Optic";
import o from "../optic.module.css";
import { Asks, Last, PillarLd, Scene, service, stages, StageText, step, Talk, Together, Way } from "./parts";
import s from "./build.module.css";

/*
 * Build. Hard edges and joints: a dock across the whole screen, day against
 * night on one seam, a line of type under one lamp. The project runs down a
 * stair that ends as the ground the page stands on.
 */
export function BuildPage() {
  const copy = PILLAR_PAGES.build;
  return (
    <>
      <PillarLd id="build" />
      <Optic>
        <Way id="build" still="build-joint" alt="Three machined parts of a joint a moment before they close, each with its name engraved: Interface in steel, API in pale oak, Data in steel." />

        <Room bleed id="services" aria-labelledby="services-title">
            <div className={`${o.wrap} ${s.head}`}>
              <h2 id="services-title" className={o.title}>
                Build services, and when to choose each
              </h2>
            </div>
            <Scene of={service("build", "web-app-development", "web-app-dock", "How we build web apps")} className={s.dock} tall="(max-width: 43.6875em)" />
          <div className={s.seam}>
            <Scene of={service("build", "frontend-development", "frontend-button", "How we build interfaces")} className={s.day} ground="porcelain" />
            <Scene of={service("build", "backend-development", "backend", "How we build back ends")} className={s.night} />
          </div>
          <Scene of={service("build", "web-design", "web-design-caret", "How we design sites")} className={s.type} />
        </Room>

        <Room ground="porcelain" id="what" tight className={s.covers} aria-labelledby="scope-title">
          <Scope title="What Build covers" areas={copy.covers}>
            <p className={o.body}>{copy.footing}</p>
          </Scope>
        </Room>

        <Room id="process" aria-labelledby="process-title" className={s.process}>
          <div className={o.wrap}>
            <h2 id="process-title" className={o.headline}>
              How a project runs
            </h2>
            <ol role="list" className={s.stair}>
              {stages("build").map((x, i) => (
                <li key={x.title} style={step(i)}>
                  <StageText of={x} />
                </li>
              ))}
            </ol>
          </div>
        </Room>

        <Room ground="porcelain" id="brought" tight aria-labelledby="brought-title">
          <Talk id="build" set="under">
            <Together id="build" className={s.together} />
          </Talk>
        </Room>

        <Room id="faq" tight aria-labelledby="faq-title">
          <Asks id="build" set="left" />
        </Room>

        <Last id="build" title="Bring us the spreadsheet everyone edits" sun={74} />
      </Optic>
    </>
  );
}
