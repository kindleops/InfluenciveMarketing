import { PILLAR_PAGES } from "@/content/pillars";
import { Optic, Room, Scope } from "../Optic";
import o from "../optic.module.css";
import { Asks, Last, PillarLd, Scene, service, stages, StageText, step, Talk, Together, Way } from "./parts";
import s from "./automate.module.css";

/*
 * Automate. It opens on the conversation, because the work to hand over is
 * something people already complain about. The four services hang in two
 * columns that never line up; the project runs along a cord, laced at every
 * stage like the cards of the opening, with one stitch in peach where a
 * person approves.
 */
export function AutomatePage() {
  const copy = PILLAR_PAGES.automate;
  return (
    <>
      <PillarLd id="automate" />
      <Optic>
        <Way
          id="automate"
          still="automate-cards"
          alt="Pattern cards from a loom, laced together and coming over a wooden roller. Each is punched and printed with a step: Agent, Check. The one in peach has no holes and reads: A person signs."
          note="An example run: each request waits until a person approves it."
        />

        <Room ground="porcelain" id="brought" tight aria-labelledby="brought-title">
          <Talk id="automate" set="offset" />
        </Room>

        <Room id="services" aria-labelledby="services-title" className={s.services}>
          <div className={s.left}>
            <h2 id="services-title" className={`${o.headline} ${s.head}`}>
              Automate services, and when to choose each
            </h2>
            <Scene of={service("automate", "ai-agent-development", "agent-badge", "How we build agents")} className={s.badge} />
            <Scene of={service("automate", "workflow-automation", "workflow-tube", "How we automate a workflow")} className={s.tube} />
          </div>
          <div className={s.right}>
            <Scene of={service("automate", "ai-automation", "ai", "How AI automation works")} className={s.lens} />
            <Scene of={service("automate", "custom-ai-development", "custom-ai-binders", "How we build on language models")} className={s.binders} />
          </div>
        </Room>

        <Room ground="porcelain" id="what" tight className={s.covers} aria-labelledby="scope-title">
          <Scope title="What Automate covers" areas={copy.covers} set="beside">
            <p className={o.body}>{copy.footing}</p>
          </Scope>
        </Room>

        <Room id="process" aria-labelledby="process-title" className={s.process}>
          <div className={o.wrap}>
            <h2 id="process-title" className={o.headline}>
              How a project runs
            </h2>
            <ol role="list" className={s.cord}>
              {stages("automate").map((x, i) => (
                <li key={x.title} style={step(i)} data-person={x.title === "Launch" ? "" : undefined}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M3 4 21 20M21 4 3 20" />
                  </svg>
                  <StageText of={x} />
                </li>
              ))}
            </ol>
          </div>
        </Room>

        <Room ground="porcelain" id="faq" tight aria-labelledby="faq-title">
          <div className={o.wrap}>
            <Together id="automate" className={s.together} />
          </div>
          <Asks id="automate" set="right" />
        </Room>

        <Last id="automate" title="Which task would you hand over first?" sun={30} />
      </Optic>
    </>
  );
}
