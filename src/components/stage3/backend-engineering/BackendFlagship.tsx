import Link from "next/link";
import { TraceProvider } from "./TraceProvider";
import { LiveCaption, SystemDrawing } from "./SystemDrawing";
import { Instrument } from "./Instrument";
import { LowerPage } from "./LowerPage";
import s from "./flagship.module.css";

/*
 * Back-end engineering flagship. One governing idea: a service you can watch
 * work. The opening drawing and the instrument below it share one clock, so
 * the packet in the drawing, the span in the trace, the line in the source,
 * the statement in the database and the line in the log are the same moment.
 */
export function BackendFlagship() {
  return (
    <main id="main" className={s.main}>
      <TraceProvider>
        <section className={s.hero} aria-labelledby="be-title" data-trace-live>
          <div className={s.heroText}>
            <div className={s.heroLeft}>
              <h1 id="be-title" className={s.title}>
                <span className={s.kicker}>Back-end and API engineering</span>
                <span className={s.display}>Every request, accounted for.</span>
              </h1>
            </div>
            <div className={s.heroRight}>
              <p className={s.lead}>
                We build the services, data models and integrations behind products and operations: APIs other teams can rely on, a database designed for how it is used, and background work that recovers when a partner fails.
              </p>
              <p className={s.ctas}>
                <Link href="/start" className={s.primary}>
                  Start a project
                </Link>
                <a href="#be-run" className={s.secondary}>
                  Send a request through it
                </a>
              </p>
            </div>
          </div>
          <div className={s.heroDrawing}>
            <LiveCaption />
            <SystemDrawing />
          </div>
          <p className={s.sheet}>
            <span>Service-request API for a field-service company</span>
            <span>Axonometric, live</span>
            <span>Simulated · example data</span>
          </p>
        </section>

        <section id="be-run" className={s.run} aria-labelledby="be-run-title" data-trace-live>
          <div className={s.runIntro}>
            <h2 id="be-run-title" className={s.h2}>
              Send a request through it
            </h2>
            <p className={s.runLead}>
              A working model of a service we would build. Pick a request and every layer answers: the code that ran, the HTTP exchange, the SQL and the rows it wrote, the trace in milliseconds, the logs, the retries and the checks that prove it behaved. One run drives every panel, so none of them can disagree.
            </p>
          </div>
          <Instrument />
        </section>
        <LowerPage />
      </TraceProvider>
    </main>
  );
}
