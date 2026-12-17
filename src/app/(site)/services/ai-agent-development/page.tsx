import Link from "next/link";
import { AgentDemo } from "@/components/bench/eng/agents/Demo";
import { Limits } from "@/components/bench/eng/agents/Feature";
import { ServiceBench, benchMetadata } from "@/components/bench/eng/ServiceBench";

/*
 * /services/ai-agent-development, built to the SEO benchmark (see
 * ServiceBench): the hero is the agent console on a retailer's support
 * agent (one run's trace span by span, a larger request refused at the
 * gate and handed to a person, the next version held by its evals); then
 * the agent's policy as an editor the visitor can change, with test
 * requests re-running against it. It replaces the architecture diagram
 * the template showed here.
 *
 * This static segment takes /services/ai-agent-development from
 * services/[slug]; its [industry] child keeps the industry pages on the
 * shared combo page. Delete this folder to restore the template here.
 */

const SLUG = "ai-agent-development";

export function generateMetadata() {
  return benchMetadata(SLUG);
}

export default function AiAgentDevelopmentPage() {
  return (
    <ServiceBench
      spec={{
        slug: SLUG,
        h1: ["Agents that finish the task.", "And stop when they should."],
        lead: "Agents that call your tools to finish real work, with scoped permissions, a person on anything irreversible, and evals before every release.",
        aside: { label: "Set the limits", href: "#limits" },
        demo: <AgentDemo />,
        feature: <Limits />,
        light: "violet",
        scope: {
          ground: "cool",
          lead: "The parts of an agent you don’t see in a demo, and the ones that decide whether it holds up.",
          areas: [
            { title: "Task and tools", text: "A narrow job, and tools with typed inputs, clear outputs and useful errors.", items: ["Function calling", "Tool descriptions", "Error handling"] },
            { title: "Your knowledge", text: "Answers from your documents and records, with the passages it used kept.", items: ["Retrieval", "Citations", "Freshness"] },
            { title: "Permissions", text: "Read and write access scoped to the job, checked before every call.", items: ["Allow-lists", "Spend and step caps", "Data masking"] },
            { title: "People in the loop", text: "Approval before anything costly or irreversible, in the tool your team uses.", items: ["Approval steps", "Hand-off notes", "Escalation"] },
            { title: "Evaluation", text: "Realistic cases from your own tickets, run on every change to a prompt, model or tool.", items: ["Test suites", "Regression gates", "Adversarial cases"] },
            { title: "In production", text: "Every run traced, with cost and a fallback when a model is down.", items: ["Tracing", "Cost limits", "Model fallback", "Alerts"] },
          ],
        },
        notFor: [
          "A fully autonomous agent on irreversible actions from day one.",
          <>
            A task a fixed workflow handles reliably. That is <Link href="/services/workflow-automation">workflow automation</Link>.
          </>,
          "Work where no one can say what a correct outcome looks like.",
        ],
        close: { title: "Tell us the task you want an agent to finish.", lead: "We reply with whether an agent is the right tool, and what it would need to be trusted." },
      }}
    />
  );
}
