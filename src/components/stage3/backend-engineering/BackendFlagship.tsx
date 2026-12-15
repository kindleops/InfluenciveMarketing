import type { ComponentProps } from "react";
import Link from "next/link";
import { TraceProvider } from "./TraceProvider";
import { LiveCaption, SystemDrawing } from "./SystemDrawing";
import { Instrument } from "./Instrument";
import { LowerPage } from "./LowerPage";
import s from "./flagship.module.css";

type Crumb = { name: string; path: string };

/*
 * Back-end engineering flagship. One governing idea: a service you can watch
 * work. The opening drawing and the instrument below it share one clock, so
 * the packet in the drawing, the span in the trace, the line in the call
 * stack, the statement in the database and the line in the log are the same
 * moment.
 *
 * Two shells. "own" (the /preview route) renders its own <main> and closes
 * itself. "site" (/services/backend-development) sits inside the site chrome,
 * which provides <main>, the nav and the footer; it shows the breadcrumb
 * trail and leaves the close to the shared ProjectCTA that follows it.
 */
export function BackendFlagship({
  shell = "own",
  start = "/start",
  crumbs,
  lower,
}: {
  shell?: "own" | "site";
  start?: string;
  crumbs?: Crumb[];
  lower?: Omit<ComponentProps<typeof LowerPage>, "shell" | "start">;
}) {
  const body = (
    <TraceProvider>
      <section id="be-hero" className={`${s.hero} ${crumbs ? s.withCrumbs : ""}`} aria-labelledby="be-title" data-trace-live>
        <div className={s.heroText}>
          <div className={s.heroLeft}>
            {crumbs && (
              <nav aria-label="Breadcrumb" className={s.crumbs}>
                <ol>
                  <li>
                    <Link href="/">Home</Link>
                  </li>
                  {crumbs.map((c, i) => (
                    <li key={c.path}>{i === crumbs.length - 1 ? <span aria-current="page">{c.name}</span> : <Link href={c.path}>{c.name}</Link>}</li>
                  ))}
                </ol>
              </nav>
            )}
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
              <Link href={start} className={s.primary}>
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
          <span>Axonometric, live · letters A to F mark the work below</span>
          <span>Simulated · example data</span>
        </p>
      </section>

      <section id="be-run" className={s.run} aria-labelledby="be-run-title" data-trace-live data-demo="">
        <div className={s.runIntro}>
          <h2 id="be-run-title" className={s.h2}>
            Send a request through it
          </h2>
          <p className={s.runLead} data-demo-cue="">
            A working model of a service we would build. Pick a request and every layer answers, from the trace and the code that ran to the rows written, the logs and the retries. One run drives every panel, so none of them can disagree.
          </p>
        </div>
        <Instrument />
      </section>
      <LowerPage shell={shell} start={start} {...lower} />
    </TraceProvider>
  );
  return shell === "site" ? (
    <div className={`${s.world} ${s.main}`} data-shell="site">
      {body}
    </div>
  ) : (
    <main id="main" className={`${s.world} ${s.main}`}>
      {body}
    </main>
  );
}
