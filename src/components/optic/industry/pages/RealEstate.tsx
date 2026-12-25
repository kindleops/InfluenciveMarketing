import { AskButton } from "@/components/consultant/ConsultantHost";
import { WorldExperience } from "@/components/industry/IndustryWorld";
import o from "../../optic.module.css";
import { IndustryPage } from "../IndustryPage";
import { asFilm, asRoom } from "../Piece";
import { begin, turns, type Industry } from "../read";
import { Asks, Market, Plan, Work } from "../rooms";
import { Way } from "../Way";
import { Worth } from "../Worth";

const search = {
  bleed: true,
  title: "Fourteen months between a question and the keys",
  lead: "Follow one buyer through her search, then see what happens when the messages end after a few weeks.",
  after: (
    <>
      <p className={o.fine}>Simulation with example data. Vennholt Realty and everyone in it are invented.</p>
      <AskButton className={o.link} prompt="We're in real estate. What would you build for us?">
        Ask what we’d build for you
      </AskButton>
    </>
  ),
  children: <WorldExperience id="realestate" />,
};

/*
 * Real estate: time. A small house in the morning with one window lit, then
 * fourteen months in front of a house like it, and only then the market, the
 * money and the plan.
 */
export function RealEstate({ of }: { of: Industry }) {
  const next = turns(of.still?.light === "night" || !of.still ? "void" : "porcelain");
  const { first, rest } = begin(of.p.hero.lead);
  return (
    <IndustryPage
      of={of}
      parts={[
        { id: "system", label: "One search" },
        { id: "market", label: "Market" },
        { id: "challenges", label: "Problems" },
        { id: "channels", label: "Channels" },
        { id: "model", label: "Click price" },
        { id: "plan", label: "Ninety days" },
        { id: "faq", label: "Questions" },
      ]}
      close={{ title: "Who asked you about a house last spring?", sun: 80 }}
    >
      <Way of={of} title={["Be the name buyers remember when they are ready"]} lead={`Most buyers aren’t ready yet. ${first}`} measure={12} film={asFilm(search)} />
      {of.still && asRoom(search, next())}
      <Market of={of} ground={next()} set="beside" open={0} lede={rest} />
      <Work of={of} title="What costs a brokerage its next closing" ground={next()} set="facing" />
      <Worth ground={next()} value="Commission per closing" start={{ deal: 11000, margin: 50, allowance: 25, qualified: 20, won: 20 }} />
      <Plan of={of} ground={next()} />
      <Asks of={of} ground={next()} />
    </IndustryPage>
  );
}
