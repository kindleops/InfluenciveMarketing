import Link from "next/link";
import { WebAppDemo } from "@/components/bench/eng/webapp/Demo";
import { DisciplinePage } from "@/components/optic/DisciplinePage";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { shot } from "../web/shot";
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
      className={s.page}
      slug="web-app-development"
      h1="Software your team owns long after it ships"
      lead="Portals, SaaS products and internal tools, built front end to back end, shipped in small reviewed changes, and handed over complete."
      aside={{ label: "The handover", href: "#handover" }}
      still={
        shot("web-app-dock")
          ? {
              id: "web-app-dock",
              alt: "A freight dock at dusk: a dark corrugated wall with the numeral 3 painted taller than a person, a loading door standing open on lit boxes, and beside it a screen that reads HF-20967, Door 3.",
              light: "night",
              measure: 9,
            }
          : undefined
      }
      watch={{ title: "One change, on its way to your users", lead: "A pull request is checked, seen in a preview and shipped, and anyone on your team can follow it." }}
      demo={
        <div className={s.big}>
          <WebAppDemo />
        </div>
      }
      close={{ title: "Who is waiting for this software?", lead: "Tell us who will use it. We reply with the smallest version worth building first.", sun: 30 }}
    >
      <WebApps industry="service" />

      <Room ground="porcelain" id="scope" aria-labelledby="scope-title">
        <div className={o.wrap}>
          <div className={s.head}>
            <h2 id="scope-title" className={o.headline}>
              Every stage leaves something you keep
            </h2>
            <p className={o.lede}>From the first scoping session to the handover, with working software to review along the way.</p>
          </div>
          <div className={s.titles} aria-hidden="true">
            <span>Stage</span>
            <span>What happens</span>
            <span>What you keep</span>
          </div>
          <ol className={s.ledger} role="list">
            {STAGES.map((x) => (
              <li key={x.title}>
                <h3 className={o.title}>{x.title}</h3>
                <p className={o.body}>{x.text}</p>
                <p className={`${o.body} ${s.keep}`}>
                  <span>You keep: </span>
                  {x.keep}
                </p>
              </li>
            ))}
          </ol>
          <div className={s.last}>
            <p className={o.body}>
              We are the wrong team for a fixed feature list with no room to learn from users, and for a team with no time to review working software as it is built. A marketing site is{" "}
              <Link href="/services/web-design" className={o.link}>
                web design
              </Link>
              .
            </p>
          </div>
        </div>
      </Room>
    </DisciplinePage>
  );
}
