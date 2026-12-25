import { AskButton } from "@/components/consultant/ConsultantHost";
import { WorldExperience } from "@/components/industry/IndustryWorld";
import { INDUSTRY_WORLD, WORLDS } from "@/components/industry/registry";
import o from "../../optic.module.css";
import { IndustryPage } from "../IndustryPage";
import { begin, turns, type Industry } from "../read";
import { Asks, Market, Plan, Work } from "../rooms";
import { Instrument, Way } from "../Way";

/*
 * An industry that has no composition of its own yet (./index.tsx): every
 * room in its usual order and setting, with the industry's own instrument
 * where one is built.
 */
export function Plain({ of }: { of: Industry }) {
  const { p, name } = of;
  const world = INDUSTRY_WORLD[p.slug];
  const { first, rest } = begin(p.hero.lead);
  const next = turns(of.still?.light === "morning" ? "porcelain" : "void");
  return (
    <IndustryPage
      of={of}
      parts={[
        { id: "market", label: "Market" },
        ...(world ? [{ id: "system", label: "The system" }] : []),
        { id: "challenges", label: "Problems" },
        { id: "plan", label: "Ninety days" },
        { id: "faq", label: "Questions" },
      ]}
      close={{ title: "Tell us where growth is stuck" }}
    >
      <Way of={of} lead={first} />
      <Market of={of} ground={next()} lede={rest} open={0} />
      {world && (
        <Instrument
          ground={next()}
          title={WORLDS[world].title.join(" ").replace(/\.$/, "")}
          lead={WORLDS[world].try[0]}
          after={
            <>
              <p className={o.fine}>
                Simulation with example data. It shows how we would build for{" "}
                {name}; it does not describe a client.
              </p>
              <AskButton
                className={o.link}
                prompt={`We're in ${name}. What would you build for us?`}
              >
                Ask what we’d build for you
              </AskButton>
            </>
          }
        >
          <WorldExperience id={world} />
        </Instrument>
      )}
      <Work of={of} title="The problems worth solving first" ground={next()} />
      <Plan of={of} ground={next()} />
      <Asks of={of} ground={next()} />
    </IndustryPage>
  );
}
