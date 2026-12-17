import Link from "next/link";
import { BackendDemo } from "@/components/bench/eng/backend/Demo";
import { Load } from "@/components/bench/eng/backend/Feature";
import { ServiceBench, benchMetadata } from "@/components/bench/eng/ServiceBench";

/*
 * /services/backend-development, built to the SEO benchmark (see
 * ServiceBench): the hero is a food marketplace's orders API through three
 * production moments (a retried checkout that still makes one order, a CRM
 * outage the queue absorbs, a migration on a large table with the store
 * open), then a small capacity model of the same service to push load at.
 *
 * This static segment takes /services/backend-development from
 * services/[slug]; its [industry] child keeps the industry pages on the
 * shared combo page. Delete this folder to restore the template here.
 */

const SLUG = "backend-development";

export function generateMetadata() {
  return benchMetadata(SLUG);
}

export default function BackendDevelopmentPage() {
  return (
    <ServiceBench
      spec={{
        slug: SLUG,
        h1: ["The part nobody sees.", "And everybody notices when it breaks."],
        lead: "APIs, data models, queues and integrations, built to be correct when a request arrives twice, a vendor goes down or a table grows past a million rows.",
        aside: { label: "Push traffic at it", href: "#load" },
        demo: <BackendDemo />,
        feature: <Load />,
        light: "cobalt",
        scope: {
          ground: "cool",
          lead: "The pieces of a back end, each designed for the day something fails.",
          areas: [
            { title: "APIs", text: "REST or GraphQL with versioning, validation and idempotent writes, documented with OpenAPI.", items: ["REST", "GraphQL", "OpenAPI"] },
            { title: "Data", text: "Postgres schemas, indexes and migrations that run with the product live.", items: ["Postgres", "Migrations", "Backfills"] },
            { title: "Queues and jobs", text: "Background work with retries, backoff and a dead-letter queue, so a slow vendor never blocks a user.", items: ["Queues", "Retries", "Scheduled jobs"] },
            { title: "Integrations", text: "Payments, CRMs and partner APIs behind adapters, with webhooks verified and replayable.", items: ["Webhooks", "Payments", "CRM sync"] },
            { title: "Security", text: "Authentication, roles and secrets handled once, at the edge of the system.", items: ["Auth", "Roles", "Secrets", "Audit logs"] },
            { title: "Operating it", text: "Logs, traces, alerts and capacity rules, written down in a runbook your team owns.", items: ["Tracing", "Alerts", "Autoscaling", "Runbooks"] },
          ],
        },
        notFor: [
          "A back end with no product or front end to serve yet.",
          <>
            Connecting two SaaS tools with no custom logic. That is <Link href="/services/workflow-automation">workflow automation</Link>.
          </>,
          "Skipping tests and monitoring to ship sooner.",
        ],
        close: { title: "Tell us what keeps breaking.", lead: "Duplicate orders, a slow report, a sync that drops records. We reply with where we would look first." },
      }}
    />
  );
}
