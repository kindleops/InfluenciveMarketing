import Link from "next/link";
import { WebAppDemo } from "@/components/bench/eng/webapp/Demo";
import env from "../../material/environments.module.css";
import { Page } from "@/components/kit/Kit";
import { DisciplinePage } from "@/components/optic/DisciplinePage";
import { WebApps } from "./WebApps";
import s from "./page.module.css";

/*
 * /services/web-app-development. The film (a feature from pull request to
 * production), the house, then the work as a ledger: what each stage is, and
 * what stays with the owner when it is done.
 */
const STAGES: { title: string; text: string; keep: string }[] = [
  { title: "Scoping", text: "The smallest version worth building, and what can wait.", keep: "User flows, a sketch of the data model, the risks first" },
  { title: "Front end", text: "Fast, accessible screens on a design system your team can extend.", keep: "The design system, in React and Next.js" },
  { title: "Back end and data", text: "APIs, Postgres and sign-in, designed for the data you will have in a year.", keep: "The APIs, the Postgres database, sign-in and roles" },
  { title: "Integrations", text: "The CRM, payments and carriers your business already runs on.", keep: "Webhooks, payments and third-party APIs, in your accounts" },
  { title: "Testing and delivery", text: "Every change checked, previewed and reviewed before it merges.", keep: "Unit and end-to-end tests, preview builds, the pipeline" },
  { title: "Running it", text: "Logs, alerts and a runbook, so your team can operate it without us.", keep: "Monitoring, runbooks, decision records and the handover" },
];

export function WebAppsPage() {
  return (
    <DisciplinePage
      slug="web-app-development"
      h1="Software your team owns long after it ships"
      lead="Portals, SaaS products and internal tools, built front end to back end, shipped in small reviewed changes, and handed over complete."
      aside={{ label: "The handover", href: "#handover" }}
      watch={{ title: "One change, on its way to your users", lead: "A pull request is checked, seen in a preview and shipped, and anyone on your team can follow it." }}
      demo={<WebAppDemo />}
      close={{ title: "Tell us what your team needs to run on.", lead: "Tell us who will use it. We reply with the smallest version worth building first." }}
    >
      <Page>
        <WebApps industry="service" />
        <section className={`${env.nightfall} ${s.work}`} id="scope" aria-labelledby="scope-title">
          <div className={s.wrap}>
            <h2 id="scope-title">
              Every stage leaves <em>something you keep.</em>
            </h2>
            <p className={s.lead}>From the first scoping session to the handover, with working software to review along the way.</p>
            <ol className={s.ledger} role="list">
              {STAGES.map((x) => (
                <li key={x.title}>
                  <h3>{x.title}</h3>
                  <p>{x.text}</p>
                  <p className={s.keep}>
                    <span>You keep</span> {x.keep}
                  </p>
                </li>
              ))}
            </ol>
            <div className={s.not}>
              <h3>We are the wrong team for</h3>
              <ul role="list">
                <li>A fixed feature list, with no room to learn from users.</li>
                <li>
                  A marketing site. That is <Link href="/services/web-design">web design</Link>.
                </li>
                <li>A team with no time to review working software as it is built.</li>
              </ul>
            </div>
          </div>
        </section>
      </Page>
    </DisciplinePage>
  );
}
