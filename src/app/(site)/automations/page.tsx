import type { Metadata } from "next";
import { FlowTheater } from "@/components/flows/FlowTheater";
import { FlowLibrary } from "@/components/flows/FlowLibrary";
import { Index } from "@/components/bench/seo/Lower";
import { Page } from "@/components/kit/Kit";
import { Band, Close, Head, Hero } from "@/components/company/Kit";
import { JsonLd } from "@/components/seo/blocks";
import { FLOWS } from "@/content/flows";
import { breadcrumbLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/site";

const description =
  "Example automations across real tools, filterable by department, industry and stack: orders to QuickBooks, leads to HubSpot, AI-drafted replies, proposals, collections and leadership briefs.";

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
/** The library's size in words, so the copy stays true as flows are added. */
const count = WORDS[FLOWS.length] ?? String(FLOWS.length);
const Count = count[0].toUpperCase() + count.slice(1);
const tools = new Set(FLOWS.flatMap((f) => f.steps.map((x) => x.sys.name)).filter((n) => n !== "Agent")).size;

export const metadata: Metadata = pageMetadata({ title: "Automation Examples Across Your Tools", description, path: "/automations" });

/**
 * The automation library: example flows across the third-party systems
 * companies already run. The theater plays them in the hero, as the
 * homepage's "Watch the work move" does; the library lays them out in full
 * underneath. Examples of what we build, not records of client work.
 */
export default function AutomationsPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Automation examples", path: "/automations" }])} />
      <Page>
        <Hero
          id="automations-title"
          crumbs={[{ name: "Automation examples", path: "/automations" }]}
          label="Automation examples"
          title={["The work, moving", "between your tools."]}
          lead={`${Count} flows of the kind we build, across ${tools} tools you probably already pay for: what triggers each one, where a model decides, where a person signs off and what lands in every tool. Every value on screen is an example.`}
          primary={{ label: "Automate something", href: "/start?need=automation" }}
          secondary={{ label: `See all ${count}`, href: "#library" }}
          light="matte"
          wide
        >
          <div id="theater">
            <FlowTheater featured flows={FLOWS} label="Example automations" />
          </div>
        </Hero>

        <Band id="library" label="library-title">
          <Head
            id="library-title"
            title={[`${Count} flows,`, "step by step."]}
            lead="Filter by department, industry, objective, tool or the problem you're trying to fix. Each card shows the steps, where a person stays in charge, and a way to start one like it."
          />
          <FlowLibrary flows={FLOWS} />
        </Band>

        <Index
          id="build"
          title="Your tools, your rules."
          groups={[
            {
              label: "Build yours",
              links: [
                { label: "AI automation", href: "/services/ai-automation" },
                { label: "Workflow & process automation", href: "/services/workflow-automation" },
                { label: "AI agent development", href: "/services/ai-agent-development" },
              ],
            },
            {
              label: "Before you start",
              links: [
                { label: "n8n vs Zapier vs Make", href: "/answers/n8n-vs-zapier-vs-make" },
                { label: "What AI automation costs", href: "/answers/how-much-does-ai-automation-cost" },
              ],
            },
          ]}
        />

        <Close
          title="Every flow here is a starting shape."
          lead="Yours will have its own systems, exceptions and approvals, and we build it to be logged, retried and owned by someone on your team."
          primary={{ label: "Automate something", href: "/start?need=automation" }}
          secondary={{ label: "Browse the library", href: "#library" }}
        />
      </Page>
    </>
  );
}
