import type { Metadata } from "next";
import { ProjectArchitect } from "@/components/architect/ProjectArchitect";
import { AiArchitect } from "@/components/architect/AiArchitect";
import { Index } from "@/components/bench/seo/Lower";
import { Page } from "@/components/kit/Kit";
import { Band, Close, Head, Hero } from "@/components/company/Kit";
import { Sheet } from "@/components/company/Lower";
import { JsonLd } from "@/components/seo/blocks";
import { breadcrumbLd, organization } from "@/seo/jsonld";
import { abs, pageMetadata } from "@/seo/site";

const title = "Project Architect: Plan an AI or Software Project";
const description =
  "Answer five short questions and a rules-based planner (not an AI) gives you a blueprint: pillars, components, phases, guardrails and the questions we'd ask first. Where enabled, describe it in your own words for a labelled, AI-assisted preliminary architecture.";

export const metadata: Metadata = pageMetadata({ title, description, path: "/architect" });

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
    <>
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
      <Page>
        <Hero
          id="architect-title"
          crumbs={[{ name: "Project Architect", path: "/architect" }]}
          label="Project Architect"
          title={["Plan the project", "before the first call."]}
          lead={
            <>
              A rules-based planner — not an AI. Five questions map to a blueprint we&rsquo;d discuss on a first call: which pillar fits, the components we&rsquo;d propose, the phases, the guardrails and the questions we&rsquo;d ask. Nothing leaves this browser unless you send it.
            </>
          }
          primary={{ label: "Skip to the intake", href: "/start" }}
          secondary={{ label: "How it decides", href: "#how" }}
          light="matte"
        >
          <div id="planner" aria-labelledby="planner-title" role="region">
            <h2 id="planner-title" className="sr-only">
              Five questions. One blueprint.
            </h2>
            <ProjectArchitect />
          </div>
        </Hero>

        <Band id="describe" label="describe-title" light="silver" at="right">
          <Head
            id="describe-title"
            title={["Or describe it", "in your own words."]}
            lead="Where it's switched on, an AI model drafts a preliminary architecture from your description: systems, agents, workflows, data and the people who approve. Every statement is labelled as provided, assumption, recommendation or unknown. No prices, no promises; you can edit it before sending."
          />
          <AiArchitect />
        </Band>

        <Band id="how" label="how-title">
          <Head id="how-title" title={["Written rules,", "no guesswork."]} lead="The planner's rules are written out in full. Here is what decides each part of the blueprint." />
          <Sheet
            columns={["Part", "The rule"]}
            rows={[
              { title: "Pillars", text: "Each objective and team adds weight to Build, Automate or Grow. The leading pillar is recommended, plus any that scores at least half as much." },
              { title: "Components", text: "Components come from fixed rules: connecting systems proposes a typed API, repetitive intake proposes an agent with a review step, a portal objective proposes a client portal." },
              { title: "Guardrails", text: "Constraints add guardrails: sensitive data brings a data handling review, redaction and access logs; required approvals add a human approval step." },
              { title: "Phases", text: "Phases always follow how we work: Map, Prototype, Evaluate, Launch, Operate." },
              { title: "What it leaves out", text: "It never shows a price, a delivery date or a predicted result. Those need a conversation, not a form." },
            ]}
          />
        </Band>

        <Index
          id="next"
          title="Where to go next"
          groups={[
            { label: "Start", links: [{ label: "Start a project", href: "/start" }, { label: "Automation examples", href: "/automations" }] },
            { label: "Services", links: [{ label: "AI automation", href: "/services/ai-automation" }, { label: "Web app development", href: "/services/web-app-development" }] },
          ]}
        />

        <Close
          title="Tell us what you're planning."
          lead="Send the blueprint with your inquiry, or skip it and describe the work in your own words."
          primary={{ label: "Start a project", href: "/start" }}
          secondary={{ label: "Back to the planner", href: "#planner" }}
        />
      </Page>
    </>
  );
}
