import type { Industry } from "../read";
import { turns } from "../read";
import { IndustryPage } from "../IndustryPage";
import { Request } from "../instruments";
import { Asks, Market, Start, Work } from "../rooms";
import { Instrument, Way } from "../Way";

/*
 * Healthcare: a clinic's front desk in daylight. One booking request and the
 * copy of it that leaves the building; everything else on the page follows
 * from what that copy may say.
 */
export function Healthcare({ of }: { of: Industry }) {
  const next = turns(of.still ? "porcelain" : "void");
  return (
    <IndustryPage
      of={of}
      parts={[
        ...(of.still ? [{ id: "desk", label: "One request" }] : []),
        { id: "challenges", label: "Problems" },
        { id: "market", label: "Market" },
        { id: "plan", label: "First step" },
        { id: "faq", label: "Questions" },
      ]}
      close={{ title: "Let’s see what your site sends today", sun: 26 }}
    >
      <Way
        of={of}
        lead="We build patient acquisition around local search, reviews and easy booking, with tracking designed around what privacy rules allow."
        measure={12}
        film={<Request />}
      />
      {of.still && (
        <Instrument
          id="desk"
          ground={next()}
          title="Who else reads a booking request?"
          lead="One request, on two sheets. The front desk needs every line of it, and the ad platform needs two."
        >
          <Request />
        </Instrument>
      )}
      <Work of={of} title="What to put right before more ads" ground={next()} set="picture" />
      <Market
        of={of}
        ground={next()}
        set="beside"
        lede="Practices, clinics and health services compete on trust and proximity."
        open={0}
      />
      <Start of={of} title="First we review privacy and tracking" ground={next()} />
      <Asks of={of} ground={next()} />
    </IndustryPage>
  );
}
