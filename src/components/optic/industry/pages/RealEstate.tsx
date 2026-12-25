import { AskButton } from "@/components/consultant/ConsultantHost";
import { WorldExperience } from "@/components/industry/IndustryWorld";
import o from "../../optic.module.css";
import { IndustryPage } from "../IndustryPage";
import { asFilm, asRoom } from "../Piece";
import { begin, turns, type Industry } from "../read";
import { Asks, Market, Start, Work } from "../rooms";
import { Way } from "../Way";
import { Worth } from "../Worth";

const search = {
  bleed: true,
  title: "Fourteen months between a question and the keys",
  lead: "A window is lit for every month that she and the brokerage are still in touch.",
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
 * the same house through fourteen months, one window at a time, and only then
 * the market, the money and the plan.
 */
export function RealEstate({ of }: { of: Industry }) {
  const next = turns(of.still?.light === "night" || !of.still ? "void" : "porcelain");
  const { first } = begin(of.p.hero.lead);
  return (
    <IndustryPage
      of={of}
      parts={[
        { id: "system", label: "One search" },
        { id: "challenges", label: "Problems" },
        { id: "market", label: "Market" },
        { id: "model", label: "Click price" },
        { id: "plan", label: "First step" },
        { id: "faq", label: "Questions" },
      ]}
      close={{ title: "Tell us who asked about a house last spring", sun: 80 }}
    >
      <Way of={of} lead={`Most buyers aren’t ready yet. ${first}`} measure={12} film={asFilm(search)} />
      {of.still && asRoom(search, next())}
      <Work of={of} title="What costs a brokerage its next closing" ground={next()} set="facing" />
      <Market of={of} ground={next()} set="beside" open={0} lede="We build for a search that can last a year or more, with owned audiences instead of rented portal leads, follow-up that doesn’t give up, and reporting that counts closed transactions." />
      <Worth ground={next()} title="What a click is worth to a brokerage" value="Commission per closing" one="closing" start={{ deal: 11000, kept: 50, spent: 25, leads: 25, clicks: 20 }} />
      <Start of={of} title="First we put every lead in one database" ground={next()} />
      <Asks of={of} ground={next()} />
    </IndustryPage>
  );
}
