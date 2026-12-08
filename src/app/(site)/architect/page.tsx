import type { Metadata } from "next";
import { ProjectArchitect } from "@/components/architect/ProjectArchitect";
import { Chapter, Checks, LandingHero, PillLinks } from "@/components/landing/Landing";
import { JsonLd } from "@/components/seo/blocks";
import { breadcrumbLd, organization } from "@/seo/jsonld";
import { abs, pageMetadata } from "@/seo/site";

const title = "Project Architect: Plan an AI or Software Project";
const description =
  "A rules-based planner, not an AI. Answer five short questions and get a blueprint: pillars, components, phases, guardrails and the questions we'd ask first.";

export const metadata: Metadata = pageMetadata({ title, description, path: "/architect" });

/**
 * The Project Architect: a rules-based planner. Five short questions map,
 * through rules written out in content/architect.ts, to a blueprint the
 * visitor can copy or send with their inquiry. No model, no network call.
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
      <LandingHero
        crumbs={[{ name: "Project Architect", path: "/architect" }]}
        eyebrow="Project Architect"
        tone="violet"
        title={["Plan the project", "before the first call."]}
        lead="A rules-based planner — not an AI. Your answers map to a blueprint we'd discuss on a first call: which pillar fits, the components we'd propose, the phases, the guardrails and the questions we'd ask."
        primary={{ label: "Start planning", href: "#planner" }}
        secondary={{ label: "Skip to the intake", href: "/start" }}
      />

      <Chapter
        id="planner"
        eyebrow="Rules-based planner"
        title={["Five questions.", "One blueprint."]}
        lead="A rules-based planner — not an AI. Your answers map to a blueprint we'd discuss on a first call. Nothing leaves this browser unless you send it."
      >
        <ProjectArchitect />
      </Chapter>

      <Chapter id="how" eyebrow="How it decides" title={["Written rules,", "no guesswork."]} light tone="violet">
        <Checks
          items={[
            "Each objective and team adds weight to Build, Automate or Grow. The leading pillar is recommended, plus any that scores at least half as much.",
            "Components come from fixed rules: connecting systems proposes a typed API, repetitive intake proposes an agent with a review step, a portal objective proposes a client portal.",
            "Constraints add guardrails: sensitive data brings a data handling review, redaction and access logs; required approvals add a human approval step.",
            "Phases always follow how we work: Map, Prototype, Evaluate, Launch, Operate.",
            "It never shows a price, a delivery date or a predicted result. Those need a conversation, not a form.",
          ]}
        />
        <PillLinks
          label="Where to go next"
          items={[
            { label: "Start a project", href: "/start" },
            { label: "Automation examples", href: "/automations" },
            { label: "AI automation", href: "/services/ai-automation" },
            { label: "Web app development", href: "/services/web-app-development" },
          ]}
        />
      </Chapter>
    </>
  );
}
