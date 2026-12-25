import type { Industry } from "../read";
import { turns } from "../read";
import { IndustryPage } from "../IndustryPage";
import { Book } from "../instruments";
import { Asks, Market, Plan, Work } from "../rooms";
import { Instrument, Way } from "../Way";
import { Worth } from "../Worth";

/*
 * Dental and medical practices: a schedule with a gap in it. The week of one
 * chair, the work the practice would rather see there, and right after it
 * what such a case allows a click to cost.
 */
export function Dental({ of }: { of: Industry }) {
  const next = turns(of.still ? "porcelain" : "void");
  return (
    <IndustryPage
      of={of}
      parts={[
        ...(of.still ? [{ id: "chair", label: "One week" }] : []),
        { id: "market", label: "Market" },
        { id: "model", label: "Click price" },
        { id: "challenges", label: "Problems" },
        { id: "channels", label: "Channels" },
        { id: "plan", label: "Ninety days" },
        { id: "faq", label: "Questions" },
      ]}
      close={{ title: "Tell us which hours you want to fill", sun: 78 }}
    >
      <Way
        of={of}
        lead="We build the local visibility, paid media and phone-to-consult path that bring in elective patients, inside HIPAA, platform and board rules."
        measure={14}
        film={<Book />}
      />
      {of.still && (
        <Instrument
          id="chair"
          ground={next()}
          title="What would you rather see on Tuesday at nine?"
          lead="One chair, one week. The routine visits are booked; the rest of the hours are staffed and open."
        >
          <Book />
        </Instrument>
      )}
      <Market
        of={of}
        ground={next()}
        set="across"
        lede="Implants, clear aligners, cosmetic dentistry and aesthetic medicine are considered purchases, mostly paid out of pocket."
        open={0}
      />
      <Worth ground={next()} value="Average case value" start={{ deal: 4500, margin: 55, allowance: 20, qualified: 50, won: 40, conversion: 6 }} />
      <Work of={of} title="What comes between an inquiry and a case" ground={next()} set="lines" />
      <Plan of={of} ground={next()} />
      <Asks of={of} ground={next()} />
    </IndustryPage>
  );
}
