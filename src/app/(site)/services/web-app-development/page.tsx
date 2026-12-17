import Link from "next/link";
import { WebAppDemo } from "@/components/bench/eng/webapp/Demo";
import { Handover } from "@/components/bench/eng/webapp/Feature";
import { ServiceBench, benchMetadata } from "@/components/bench/eng/ServiceBench";

/*
 * /services/web-app-development, built to the SEO benchmark (see
 * ServiceBench): the hero follows one feature of a freight company's
 * shipper portal from pull request (checks, review, merge) to its preview
 * build (a dock appointment booked) to production (the deploy log, then
 * the first half hour watched); then the repository as it is handed over,
 * open in an editor.
 *
 * This static segment takes /services/web-app-development from
 * services/[slug]; its [industry] child keeps the industry pages on the
 * shared combo page. Delete this folder to restore the template here.
 */

const SLUG = "web-app-development";

export function generateMetadata() {
  return benchMetadata(SLUG);
}

export default function WebAppDevelopmentPage() {
  return (
    <ServiceBench
      spec={{
        slug: SLUG,
        h1: ["Software your team can own.", "Long after it ships."],
        lead: "Portals, SaaS products and internal tools, built front end to back end, shipped in small reviewed changes, and handed over complete.",
        aside: { label: "What you own", href: "#handover" },
        demo: <WebAppDemo />,
        feature: <Handover />,
        light: "cobalt",
        scope: {
          ground: "cool",
          lead: "One team from the first scoping session to the handover, with working software to review every week.",
          areas: [
            { title: "Scoping", text: "The smallest version worth building, and what can wait.", items: ["User flows", "Data model sketch", "Risks first"] },
            { title: "Front end", text: "Fast, accessible screens on a design system your team can extend.", items: ["React", "Next.js", "Design system"] },
            { title: "Back end and data", text: "APIs, Postgres and sign-in, designed for the data you will have in a year.", items: ["APIs", "Postgres", "Auth and roles"] },
            { title: "Integrations", text: "The CRM, payments and carriers your business already runs on.", items: ["Webhooks", "Payments", "Third-party APIs"] },
            { title: "Testing and delivery", text: "Every change checked, previewed and reviewed before it merges.", items: ["Unit and end-to-end tests", "Preview builds", "CI"] },
            { title: "Running it", text: "Logs, alerts and a runbook, so your team can operate it without us.", items: ["Monitoring", "Runbooks", "Decision records", "Handover"] },
          ],
        },
        notFor: [
          "A fixed feature list, with no room to learn from users.",
          <>
            A marketing site. That is <Link href="/services/web-design">web design</Link>.
          </>,
          "A team with no time to review working software each week.",
        ],
        close: { title: "Tell us what your team needs to run on.", lead: "Tell us who will use it and what it replaces. We reply with the smallest version worth building first." },
      }}
    />
  );
}
