import { AskButton } from "@/components/consultant/ConsultantHost";
import { WorldExperience } from "@/components/industry/IndustryWorld";
import o from "../../optic.module.css";
import { IndustryPage } from "../IndustryPage";
import { turns, type Industry } from "../read";
import { Asks, Market, Plan, Work } from "../rooms";
import { Instrument, Way } from "../Way";
import s from "../industry.module.css";

const example = (
  <>
    <p className={o.fine}>
      Simulation with example data. The product, its accounts and every number
      are invented, and nothing here is live.
    </p>
    <AskButton
      className={o.link}
      prompt="We're in B2B SaaS. What would you build for us?"
    >
      Ask what we’d build for you
    </AskButton>
  </>
);

/*
 * B2B SaaS: one key that decides. A board of trial accounts lights up wave by
 * wave, and one of them is followed until it signs.
 */
export function Saas({ of }: { of: Industry }) {
  const next = turns("void");
  return (
    <IndustryPage
      of={of}
      parts={[
        { id: "system", label: "One release" },
        { id: "market", label: "Market" },
        { id: "challenges", label: "Problems" },
        { id: "channels", label: "Channels" },
        { id: "plan", label: "Ninety days" },
        { id: "faq", label: "Questions" },
      ]}
      close={{ title: "Show us a deal you can’t trace", sun: 46 }}
    >
      <Way
        of={of}
        lead="Software buyers research quietly, decide in groups and take their time, and we build marketing that follows that reality."
        measure={12}
        film={
          <div id="system" data-demo-cue="">
            <h2 className="sr-only">
              <span>
                Release a feature by cohort and measure what it changes
              </span>
            </h2>
            <WorldExperience id="saas" />
            <div className={s.after}>{example}</div>
          </div>
        }
      />
      <Market
        of={of}
        ground={next()}
        set="across"
        open={1}
        lede="Positioning that makes the choice obvious, programs aimed at accounts that can buy, and measurement that runs all the way to closed-won."
      />
      {of.still && (
        <Instrument
          ground={next()}
          title="Release a feature by cohort and measure what it changes"
          lead="Each key is a trial account. It lights when that account has the change."
          after={example}
        >
          <WorldExperience id="saas" />
        </Instrument>
      )}
      <Work of={of} title="Where software pipeline goes missing" ground={next()} set="facing" />
      <Plan of={of} ground={next()} />
      <Asks of={of} ground={next()} />
    </IndustryPage>
  );
}
