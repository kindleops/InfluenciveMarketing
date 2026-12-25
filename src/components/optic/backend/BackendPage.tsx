import Link from "next/link";
import { Backend } from "@/components/decisions/flagship/backend/Backend";
import { Close, Crumbs, Onward, Optic, Questions, Room, Scope } from "../Optic";
import o from "../optic.module.css";
import { ServiceLd, serviceLinks, serviceTrail } from "../service";
import { Architecture } from "./Architecture";
import { Failures } from "./Failures";
import { Saved } from "./Saved";
import end from "./saved.module.css";

/*
 * /services/backend-development.
 *
 *   1. The architecture, as an object: five plates of glass and one order's
 *      light going down through them. Point at a layer to ask it what it does.
 *   2. The film: one function, three ways it breaks, and the lines that hold it.
 *   3. The instrument (decisions/flagship/backend): the service running, for
 *      the visitor to break. Unchanged.
 *   4. What the work covers, the questions, where to go next.
 *   5. The close: the last plate of the opening, with that order saved once.
 */
const SLUG = "backend-development";

const AREAS = [
  { title: "APIs", text: "REST or GraphQL with versioning, validation and writes that are safe to repeat, documented with OpenAPI so another team can build on them." },
  { title: "Data", text: "Postgres schemas, indexes, backfills and migrations that run while the product is open." },
  { title: "Queues and jobs", text: "Background and scheduled work with retries, backoff and a place for whatever still fails, so a slow vendor never holds up a customer." },
  { title: "Integrations", text: "Payments, CRMs and partner APIs behind adapters, with webhooks that are verified and can be replayed." },
  { title: "Security", text: "Authentication and roles checked on every request, secrets kept out of the code, and an audit log of who did what." },
  { title: "Running it", text: "Logs, traces, alerts and scaling rules, written down in a runbook your team owns." },
];

export function BackendPage() {
  const { p, start, groups } = serviceLinks(SLUG);
  return (
    <>
      <ServiceLd slug={SLUG} />
      <Optic>
        <Architecture title="The part nobody sees until it breaks" lead="Backend development for the APIs, data and queues behind a product, ready for the day a request arrives twice or a vendor goes down." start={start}>
          <Crumbs trail={serviceTrail(SLUG)} />
        </Architecture>
        <Room ground="porcelain" aria-labelledby="failures-title">
          <Failures title="Three ways it breaks, and the lines that stop it" />
        </Room>
        <Backend />
        <Room ground="porcelain" id="scope" aria-labelledby="scope-title">
          <Scope title="What backend development covers" areas={AREAS} set="pairs">
            <p className={o.body}>
              We would say no to a back end with no product in front of it yet, or to skipping tests and monitoring to ship sooner. If two tools only need connecting,{" "}
              <Link className={o.link} href="/services/workflow-automation">
                workflow automation
              </Link>{" "}
              is the better fit.
            </p>
          </Scope>
        </Room>
        <Room id="faq" aria-labelledby="faq-title">
          <Questions faqs={p.faqs} />
        </Room>
        <Room id="more" tight aria-labelledby="more-title" style={{ paddingTop: 0 }}>
          <Onward groups={groups} />
        </Room>
        <Close className={end.last} title="Show us what keeps breaking" lead={"Duplicate orders, a slow report, a sync that drops. A\u00a0few lines are enough to\u00a0start."} href={start} sun={64} object={<Saved />} />
      </Optic>
    </>
  );
}
