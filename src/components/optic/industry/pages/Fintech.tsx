import { AskButton } from "@/components/consultant/ConsultantHost";
import o from "../../optic.module.css";
import { IndustryPage } from "../IndustryPage";
import { Claim } from "../instruments";
import { begin, turns, type Industry } from "../read";
import { Asks, Market, Start, Work } from "../rooms";
import { Instrument, Way } from "../Way";

/*
 * Fintech: the lock, then the sentence. The dial of a safe at night, and by
 * day one line of advertising that has to get through compliance before
 * anybody may read it. The rest of the page explains why that comes first.
 */
export function Fintech({ of }: { of: Industry }) {
  const next = turns("void");
  const { first } = begin(of.p.hero.lead);
  return (
    <IndustryPage
      of={of}
      parts={[
        { id: "claim", label: "One claim" },
        { id: "challenges", label: "Problems" },
        { id: "market", label: "Market" },
        { id: "plan", label: "First step" },
        { id: "faq", label: "Questions" },
      ]}
      close={{ title: "Show us the sentence compliance sent back", sun: 26 }}
    >
      <Way of={of} lead={first} measure={12} />
      <Instrument
        id="claim"
        ground={next()}
        title="One ad, before and after compliance"
        lead="Compliance strikes what nobody can show. Choose a line to read both wordings."
        after={
          <>
            <p className={o.fine}>
              An example. Tolvane is an invented company, and your own
              compliance team has the last word.
            </p>
            <AskButton
              className={o.link}
              prompt="We're in fintech. What would you build for us?"
            >
              Ask what we’d build for you
            </AskButton>
          </>
        }
      >
        <Claim />
      </Instrument>
      <Work of={of} title="Where fintech growth gets stuck" ground={next()} set="facing" />
      <Market of={of} ground={next()} set="beside" open={1} lede="We build marketing that earns trust, holds up in compliance review and carries new users past onboarding into real use." />
      <Start of={of} title="First we measure past the sign-up" ground={next()} />
      <Asks of={of} ground={next()} />
    </IndustryPage>
  );
}
