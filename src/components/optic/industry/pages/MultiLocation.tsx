import { AskButton } from "@/components/consultant/ConsultantHost";
import o from "../../optic.module.css";
import { IndustryPage } from "../IndustryPage";
import { asFilm, asRoom } from "../Piece";
import { Street } from "../instruments";
import { begin, turns, type Industry } from "../read";
import { Asks, Market, Start, Work } from "../rooms";
import { Way } from "../Way";

const street = {
  id: "street",
  bleed: true,
  title: "Which of these doors is open?",
  lead: "A lit window is a shop that is open. Above the roof is what the map tells people.",
  after: (
    <>
      <p className={o.fine}>An example street. Okenfold is an invented company.</p>
      <AskButton className={o.link} prompt="We run a multi-location or franchise brand. What would you build for us?">
        Ask what we’d build for you
      </AskButton>
    </>
  ),
  children: <Street />,
};

/*
 * Multi-location: one name over many doors. The model of the street, with one
 * window dark; who keeps the promise; and then the same street through a day,
 * where the map goes on sending people to that door.
 */
export function MultiLocation({ of }: { of: Industry }) {
  const next = turns("void");
  return (
    <IndustryPage
      of={of}
      parts={[
        { id: "market", label: "Market" },
        { id: "street", label: "One street" },
        { id: "challenges", label: "Problems" },
        { id: "plan", label: "First step" },
        { id: "faq", label: "Questions" },
      ]}
      close={{ title: "Bring us the list of your doors", sun: 58 }}
    >
      <Way of={of} lead="Each one has to win its own street, with its own hours, its own team and its own reviews." measure={9} film={asFilm(street)} />
      <Market of={of} ground={next()} set="across" lede={begin(begin(of.p.hero.lead).rest).first} open={0} />
      {of.still && asRoom(street, next())}
      <Work of={of} title="What breaks as locations add up" ground={next()} set="lines" />
      <Start of={of} title="First we find every listing you have" ground={next()} />
      <Asks of={of} ground={next()} />
    </IndustryPage>
  );
}
