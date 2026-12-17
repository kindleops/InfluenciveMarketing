import Link from "next/link";
import { WorkflowDemo } from "@/components/bench/eng/workflow/Demo";
import { Platform } from "@/components/bench/eng/workflow/Feature";
import { ServiceBench, benchMetadata } from "@/components/bench/eng/ServiceBench";

/*
 * /services/workflow-automation, built to the SEO benchmark (see
 * ServiceBench): the hero is the workflow builder on a heating and air
 * company's service requests (one run end to end, a rate-limited step
 * retried with the same key, the week's executions with the failure that
 * waits for its owner); then the platform question (n8n, Make, Zapier or
 * code) answered from the visitor's own facts.
 *
 * This static segment takes /services/workflow-automation from
 * services/[slug]; its [industry] child keeps the industry pages on the
 * shared combo page. Delete this folder to restore the template here.
 */

const SLUG = "workflow-automation";

export function generateMetadata() {
  return benchMetadata(SLUG);
}

export default function WorkflowAutomationPage() {
  return (
    <ServiceBench
      spec={{
        slug: SLUG,
        h1: ["Map the process first.", "Then make it run on its own."],
        lead: "Workflows across the tools you already pay for, in n8n, Make, Zapier or code, with retries, safe repeats and an owner for every failure.",
        aside: { label: "Which platform?", href: "#platform" },
        demo: <WorkflowDemo />,
        feature: <Platform />,
        light: "cyan",
        scope: {
          lead: "The map comes first. Often it shows steps that can simply be removed before anything is automated.",
          areas: [
            { title: "Process mapping", text: "Every step, system, decision and exception, from the people who do the work.", items: ["Walk-throughs", "Exceptions", "Steps to remove"] },
            { title: "Platform choice", text: "n8n, Make, Zapier, your existing platform or code, chosen by who will maintain it.", items: ["Volume", "Hosting", "Data rules", "Cost per run"] },
            { title: "The build", text: "Triggers, mapping, branches and integrations, tested against real scenarios.", items: ["Versioned workflows", "Credential store", "Test runs"] },
            { title: "Reliability", text: "Runs that survive timeouts, rate limits and the same webhook arriving twice.", items: ["Idempotency keys", "Retries with backoff", "Error queue"] },
            { title: "AI steps", text: "A model only where a step reads free text, with structured output and a review path.", items: ["Classification", "Drafting", "Validation"] },
            { title: "Ownership", text: "A catalog of every workflow, its owner and what to do when it fails.", items: ["Documentation", "Failure alerts", "Expiring credentials"] },
          ],
        },
        notFor: [
          "A process still being invented. Automation would freeze the wrong version.",
          "Dozens of workflows built with no owner or documentation.",
          <>
            Work that happens a handful of times a month. If it needs reading and judgment, see <Link href="/services/ai-automation">AI automation</Link>.
          </>,
        ],
        close: { title: "Show us the process someone has to push.", lead: "Tell us the steps and the tools. We reply with what we would remove, what we would automate, and on which platform." },
      }}
    />
  );
}
