import { AskButton } from "@/components/consultant/ConsultantHost";
import { WorldExperience } from "@/components/industry/IndustryWorld";
import o from "../../optic.module.css";
import { IndustryPage } from "../IndustryPage";
import { asFilm, asRoom } from "../Piece";
import { begin, turns, type Industry } from "../read";
import { Asks, Market, Plan, Work } from "../rooms";
import { Way } from "../Way";
import { Worth } from "../Worth";

const matter = {
  title: "One inquiry, on its way to a signature",
  lead: "Three clients write to the same firm. Two of them get a letter to sign.",
  after: (
    <>
      <p className={o.fine}>Simulation with example data. Dunstrel Advisory, its people and its clients are invented.</p>
      <AskButton className={o.link} prompt="We're a professional services firm. What would you build for us?">
        Ask what we’d build for you
      </AskButton>
    </>
  ),
  children: <WorldExperience id="professional" />,
};

/*
 * Professional services: the letter. A pen on an engagement letter, the
 * argument for being found before being referred, and then one inquiry on its
 * way to a signature, sheet by sheet.
 */
export function ProfessionalServices({ of }: { of: Industry }) {
  const next = turns("void");
  const { first, rest } = begin(of.p.hero.lead);
  return (
    <IndustryPage
      of={of}
      parts={[
        { id: "market", label: "Market" },
        { id: "system", label: "One inquiry" },
        { id: "challenges", label: "Problems" },
        { id: "channels", label: "Channels" },
        { id: "plan", label: "Ninety days" },
        { id: "model", label: "Click price" },
        { id: "faq", label: "Questions" },
      ]}
      close={{ title: "Tell us what your partners should be known for", sun: 44 }}
    >
      <Way of={of} title={["Expertise is the product, so make it visible"]} lead={first} measure={11} film={asFilm(matter)} />
      <Market of={of} ground={next()} set="across" open={0} lede={rest} />
      {of.still && asRoom(matter, next())}
      <Work of={of} title="Why good firms stay hard to find" ground={next()} set="lines" />
      <Plan of={of} ground={next()} />
      <Worth ground={next()} value="Average engagement" start={{ deal: 45000, margin: 50, allowance: 20, qualified: 35, won: 30, conversion: 3 }} />
      <Asks of={of} ground={next()} />
    </IndustryPage>
  );
}
