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
    <p className={o.fine}>Simulation with example data. Hollowfield is an invented shop, and nothing here is live.</p>
    <AskButton className={o.link} prompt="We're in ecommerce. What would you build for us?">
      Ask what we’d build for you
    </AskButton>
  </>
);

/*
 * Ecommerce: one vase, from the shelf to what it leaves in the till. It
 * stands unpacked in the morning; then its order goes through the shop at
 * night, step by step, before a word is said about channels.
 */
export function Ecommerce({ of }: { of: Industry }) {
  const next = turns(of.still ? "porcelain" : "void");
  return (
    <IndustryPage
      of={of}
      parts={[
        { id: "system", label: "One order" },
        { id: "market", label: "Market" },
        { id: "challenges", label: "Problems" },
        { id: "channels", label: "Channels" },
        { id: "plan", label: "Ninety days" },
        { id: "faq", label: "Questions" },
      ]}
      close={{ title: "Let’s follow one of your orders", sun: 34 }}
    >
      <Way
        of={of}
        lead="We build the system under the store, so growth doesn’t depend on one channel behaving."
        measure={11}
        film={
          <div id="system" data-demo-cue="">
            <h2 className="sr-only">
              <span>One order, followed through every system it touches</span>
            </h2>
            <WorldExperience id="ecommerce" />
            <div className={s.after}>{example}</div>
          </div>
        }
      />
      {of.still && (
        <Instrument ground={next()} title="One order, followed through every system it touches" lead="Choose the vase, place the order, and see what each system makes of it." after={example}>
          <WorldExperience id="ecommerce" />
        </Instrument>
      )}
      <Market of={of} ground={next()} set="beside" open={1} lede="Online retail lives on thin margins and fast feedback." />
      <Work of={of} title="Where an online store loses money" ground={next()} set="facing" />
      <Plan of={of} ground={next()} />
      <Asks of={of} ground={next()} />
    </IndustryPage>
  );
}
