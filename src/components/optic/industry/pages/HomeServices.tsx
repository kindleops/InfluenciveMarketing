import { AskButton } from "@/components/consultant/ConsultantHost";
import { WorldExperience } from "@/components/industry/IndustryWorld";
import o from "../../optic.module.css";
import { IndustryPage } from "../IndustryPage";
import { turns, type Industry } from "../read";
import { Asks, Market, Plan, Work } from "../rooms";
import { Instrument, Way } from "../Way";
import { Worth } from "../Worth";
import s from "../industry.module.css";

const example = (
  <>
    <p className={o.fine}>
      Simulation with example data. The company, its people and every job are
      invented, and nothing here is live.
    </p>
    <AskButton
      className={o.link}
      prompt="We're in home services. What would you build for us?"
    >
      Ask what we’d build for you
    </AskButton>
  </>
);

/*
 * Home services: water, copper and a van that has to be somewhere at ten.
 * One morning of calls, promised times and three routes; the plan comes
 * before the problems here, because a season does not wait.
 */
export function HomeServices({ of }: { of: Industry }) {
  const next = turns("void");
  return (
    <IndustryPage
      of={of}
      parts={[
        { id: "system", label: "One morning" },
        { id: "market", label: "Market" },
        { id: "plan", label: "Ninety days" },
        { id: "challenges", label: "Problems" },
        { id: "channels", label: "Channels" },
        { id: "model", label: "Click price" },
        { id: "faq", label: "Questions" },
      ]}
      close={{ title: "Let’s find the calls that never became jobs", sun: 62 }}
    >
      <Way
        of={of}
        lead="Homeowners usually hire whoever shows up first and answers fastest, so we build the visibility, call tracking and response behind that."
        measure={10}
        film={
          <div id="system" data-demo-cue="">
            <h2 className="sr-only">
              <span>Every call booked, scheduled and routed to a truck</span>
            </h2>
            <WorldExperience id="homeservices" />
            <div className={s.after}>{example}</div>
          </div>
        }
      />
      <Market of={of} ground={next()} set="beside" open={1} />
      {of.still && (
        <Instrument
          ground={next()}
          title="Every call booked, scheduled and routed to a truck"
          lead="One morning, three vans, and at 10:12 a call that moves the rest of the day."
          after={example}
        >
          <WorldExperience id="homeservices" />
        </Instrument>
      )}
      <Plan of={of} ground={next()} />
      <Work of={of} title="Where booked jobs slip away" ground={next()} set="lines" />
      <Worth ground={next()} value="Average job value" start={{ deal: 6000, margin: 45, allowance: 20, qualified: 60, won: 45, conversion: 10 }} />
      <Asks of={of} ground={next()} />
    </IndustryPage>
  );
}
