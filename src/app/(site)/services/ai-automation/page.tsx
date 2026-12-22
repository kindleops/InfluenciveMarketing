import Link from "next/link";
import { AutomationDemo } from "@/components/bench/eng/ai-automation/Demo";
import { WorthIt } from "@/components/bench/eng/ai-automation/Feature";
import { Orchestration } from "@/components/decisions/flagship/ai/Orchestration";
import { ServiceBench, benchMetadata } from "@/components/bench/eng/ServiceBench";

/*
 * /services/ai-automation, built to the SEO benchmark (see ServiceBench):
 * the hero plays a distributor's accounts-payable morning (inbox sorted by
 * rules and a model, one invoice checked against the books and sent to a
 * person, the bill posted); then the same business's whole day, replayed
 * under limits the visitor sets (flagship/ai); then the sum that says whether a task is worth
 * automating, on the visitor's own figures.
 *
 * This static segment takes /services/ai-automation from services/[slug];
 * its [industry] child keeps /services/ai-automation/<industry> on the
 * shared combo page. Delete this folder to restore the template here.
 */

const SLUG = "ai-automation";

export function generateMetadata() {
  return benchMetadata(SLUG);
}

export default function AiAutomationPage() {
  return (
    <ServiceBench
      spec={{
        slug: SLUG,
        h1: ["Automate the busywork.", "Rules first, then a model."],
        lead: "Inboxes, invoices and forms handled end to end, with a person on anything costly.",
        aside: { label: "Worth automating?", href: "#worth-it" },
        demo: <AutomationDemo />,
        feature: (
          <>
            <Orchestration industry="service" />
            <WorthIt />
          </>
        ),
        light: "silver",
        scope: {
          lead: "From finding the work to handing it over, with the test set and the logs that keep it honest after launch.",
          areas: [
            { title: "Discovery", text: "Which tasks to automate, ranked by volume, error cost and how messy the input is.", items: ["Shadowing", "Volume and timing", "Baseline", "Poor candidates named"] },
            { title: "Documents and inboxes", text: "Email, PDFs and forms read, sorted and turned into fields you can check.", items: ["Classification", "Field extraction", "Validation against records"] },
            { title: "Integrations", text: "Results land in the systems your team already works in.", items: ["CRM", "Help desk", "Accounting", "ERP and scheduling"] },
            { title: "Rules and models", text: "Rules for anything predictable; a model only for the step that needs judgment.", items: ["Deterministic logic", "Model steps", "Fallbacks"] },
            { title: "Approval and exceptions", text: "A person before money moves or a customer hears back, and a queue for anything uncertain.", items: ["Approval steps", "Exception queue", "Named owner"] },
            { title: "Evaluation and cost", text: "Every change tested on real examples; every run logged with what it cost.", items: ["Evaluation set", "Run logs", "Spend per run", "Failure alerts"] },
          ],
        },
        notFor: [
          "A model acting on customers or money with no checkpoint.",
          "A process that changes every month, or that nobody can describe yet.",
          <>
            A website chatbot as an AI strategy. If it is the chat you need, see <Link href="/services/custom-ai-development">custom AI</Link>.
          </>,
        ],
        close: { title: "Which task eats your week?", lead: "Tell us what it is and how often. We reply with whether it is worth automating." },
      }}
    />
  );
}
