import type { Metadata } from "next";
import Link from "next/link";
import { ProjectArchitect } from "@/components/architect/ProjectArchitect";
import { AiArchitect } from "@/components/architect/AiArchitect";
import { Close, Optic, Room, Scope } from "@/components/optic/Optic";
import { Opening } from "@/components/optic/Opening";
import o from "@/components/optic/optic.module.css";
import t from "@/components/optic/tools/tools.module.css";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbLd, organization } from "@/seo/jsonld";
import { abs, pageMetadata } from "@/seo/site";

const title = "Project Architect: Plan an AI or Software Project";
const description =
  "Answer five short questions and a rules-based planner, not an AI, drafts a blueprint: components, phases, guardrails and the questions we'd ask first.";

export const metadata: Metadata = pageMetadata({ title, description, path: "/architect" });

const ALT = "A blueprint on indigo paper, one end still rolled, held down by a steel ruler and a brass weight. It draws a software system as a floor plan, and one sentence is circled in peach pencil: A person approves anything that changes money, records or commitments.";

const RULES = [
  { title: "What comes first", text: "Each objective and team adds weight to Build, Automate or Grow. The leading pillar is recommended, plus any that scores at least half as much." },
  { title: "Components", text: "Components come from fixed rules: connecting systems proposes a typed API, repetitive intake proposes an agent with a review step, a portal objective proposes a client portal." },
  { title: "Guardrails", text: "Constraints add guardrails: sensitive data brings a data handling review, redaction and access logs; required approvals add a human approval step." },
  { title: "Phases", text: "Phases always follow how we work: Map, Prototype, Evaluate, Launch, Operate." },
  { title: "What it leaves out", text: "It never shows a price, a delivery date or a predicted result. Those need a conversation, not a form." },
];

/**
 * The Project Architect. Two planners, each labelled for what it is:
 *   1. Rules-based (default, always available): five short questions map,
 *      through rules written out in content/architect.ts, to a blueprint.
 *      No model, no network call.
 *   2. Project Architect 2.0 (only when an AI provider is configured): the
 *      visitor describes the business in their own words; /api/architect
 *      drafts a labelled, editable preliminary architecture with a canvas.
 * Either can be sent with the inquiry; the CRM records which one it was.
 */
export default function ArchitectPage() {
  return (
    <Optic>
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Project Architect", path: "/architect" }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Project Architect",
          url: abs("/architect"),
          description,
          applicationCategory: "BusinessApplication",
          operatingSystem: "Any (runs in the browser)",
          isAccessibleForFree: true,
          provider: organization,
        }}
      />
      <Opening
        still="architect-cyanotype"
        alt={ALT}
        title="Plan the project before the first call"
        measure={[11, 7]}
        shift={6}
        rise={19}
        lead="Answer five questions, and fixed rules draft the blueprint we would discuss on a first call."
        trail={[
          { name: "Home", path: "/" },
          { name: "Project Architect", path: "/architect" },
        ]}
        href="#planner"
        action="Start planning"
        aside={{ label: "Use the form", href: "/start" }}
      />

      <Room id="planner" ground="porcelain" className={t.planner} aria-labelledby="planner-title">
        <div className={o.wrap}>
          <header className={t.tool}>
            <h2 id="planner-title" className={o.title}>
              Five questions, then a blueprint
            </h2>
            <p className={o.body}>It says what to build first, the components and phases we would propose, the guardrails, and the questions we would ask. Nothing leaves this browser unless you send it.</p>
          </header>
          <ProjectArchitect />
        </div>
      </Room>

      <Room id="describe" ground="void" aria-labelledby="describe-title">
        <div className={o.wrap}>
          <header className={t.describe}>
            <h2 id="describe-title" className={o.headline}>
              Or describe it in your own words
            </h2>
            <p className={o.lede}>
              An AI model can draft a first architecture from your description: systems, agents, workflows, data and the people who approve. Every statement is labeled as provided, assumption, recommendation or unknown, and you can edit all of it before sending.
            </p>
          </header>
          <AiArchitect />
        </div>
      </Room>

      <Room id="how" ground="porcelain" aria-labelledby="scope-title">
        <Scope title="How the rules decide" areas={RULES} set="table">
          <p className={o.body}>
            See the{" "}
            <Link href="/automations" className={o.link}>
              automation examples
            </Link>
            , or read about{" "}
            <Link href="/services/ai-automation" className={o.link}>
              AI automation
            </Link>{" "}
            and{" "}
            <Link href="/services/web-app-development" className={o.link}>
              web app development
            </Link>
            .
          </p>
        </Scope>
      </Room>

      <Close title="Bring the drawing to a first call" lead="Send the blueprint with your inquiry, or start with a few lines of your own." href="/start" sun={30} />
    </Optic>
  );
}
