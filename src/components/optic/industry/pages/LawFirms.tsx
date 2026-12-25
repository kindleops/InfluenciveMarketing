import type { Industry } from "../read";
import { turns } from "../read";
import { IndustryPage } from "../IndustryPage";
import { Asks, Market, Plan, Work } from "../rooms";
import { Instrument, Way } from "../Way";
import { Worth } from "../Worth";
import { Week } from "../instruments";

/*
 * Law firms: a call nobody answers. The nameplate at night, the market by
 * day, then one week of the firm's phone. The plan lies in the dark like a
 * paper on a desk, and the sum a click may cost has the daylight.
 */
export function LawFirms({ of }: { of: Industry }) {
  const next = turns("void");
  return (
    <IndustryPage
      of={of}
      parts={[
        { id: "market", label: "Market" },
        { id: "challenges", label: "Problems" },
        { id: "channels", label: "Channels" },
        { id: "plan", label: "Ninety days" },
        { id: "model", label: "Click price" },
        { id: "faq", label: "Questions" },
      ]}
      close={{ title: "Find the calls that should have been cases", sun: 70 }}
    >
      <Way of={of} lead="We plan back from the retained client: which practice areas pay, how fast intake answers, what your state bar lets you say." measure={12} film={<Week />} />
      <Market of={of} ground={next()} set="across" />
      {of.still && (
        <Instrument id="week" ground={next()} title="Who picks up when the phone rings?" lead="One example week, midnight to midnight. Where the hours are lit, a caller reaches a person.">
          <Week />
        </Instrument>
      )}
      <Work of={of} title="What costs a firm good cases" ground={next()} set="lines" />
      <Plan of={of} ground={next()} />
      <Worth ground={next()} value="Average fee per matter" start={{ deal: 40000, margin: 55, allowance: 30, qualified: 30, won: 45, conversion: 7 }} />
      <Asks of={of} ground={next()} />
    </IndustryPage>
  );
}
