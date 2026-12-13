import { EvalLedger } from "./EvalLedger";
import { PortalCompare } from "./PortalCompare";
import { Redaction } from "./Redaction";
import { RouteFork } from "./RouteFork";
import s from "./proof.module.css";

/* Proof, at working scale: four mechanisms from the current home page, each
   rebuilt as its own instrument with its own material and interaction. */

export function Proof() {
  return (
    <section className={s.section} aria-labelledby="proof-title">
      <header className={s.head}>
        <h2 id="proof-title" className={s.h2}>
          What keeps the work running after launch day.
        </h2>
        <p className={s.lead}>
          Four mechanisms every system we ship has from the first release. Each one runs here, on example data, at the size you would actually use it.
        </p>
      </header>

      <div className={s.block} data-k="route">
        <div className={s.copy}>
          <p className={s.idx}>
            <span>i</span> Routing
          </p>
          <h3 className={s.h3}>The model picks the route. A named person owns the fork.</h3>
          <p className={s.body}>
            Most automations fail quietly at the edges. Ours log every run, retry what can be retried, and send the rest to a person with the reasoning
            attached. Switch the request and watch the route change, including the run that fails.
          </p>
        </div>
        <div className={s.instrument}>
          <RouteFork />
        </div>
      </div>

      <div className={s.pair}>
        <div className={s.pairItem}>
          <div className={s.copySm}>
            <p className={s.idx}>
              <span>ii</span> Evaluation
            </p>
            <h3 className={s.h3sm}>A test set from your own cases, run before every change.</h3>
            <p className={s.bodySm}>A prompt, a model or a tool changes only after the whole set passes again.</p>
          </div>
          <EvalLedger />
        </div>
        <div className={s.pairItem}>
          <div className={s.copySm}>
            <p className={s.idx}>
              <span>iii</span> Guardrails
            </p>
            <h3 className={s.h3sm}>Personal data leaves before the model sees the request.</h3>
            <p className={s.bodySm}>Inputs and outputs are held to a schema; identifiers become tokens and come back only where they are needed.</p>
          </div>
          <Redaction />
        </div>
      </div>

      <div className={s.block} data-k="portal">
        <div className={s.copy}>
          <p className={s.idx}>
            <span>iv</span> Transformation
          </p>
          <h3 className={s.h3}>From scattered threads to one system people log into.</h3>
          <p className={s.body}>
            Operations that live in inbox threads, spreadsheets and status meetings get one home, with decisions, approvals and progress in plain view.
            Drag across the frame.
          </p>
        </div>
        <div className={s.instrument}>
          <PortalCompare />
        </div>
      </div>
    </section>
  );
}
