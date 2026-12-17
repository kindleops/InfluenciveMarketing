import Link from "next/link";
import { CustomAiDemo } from "@/components/bench/eng/custom-ai/Demo";
import { Access } from "@/components/bench/eng/custom-ai/Feature";
import { ServiceBench, benchMetadata } from "@/components/bench/eng/ServiceBench";

/*
 * /services/custom-ai-development, built to the SEO benchmark (see
 * ServiceBench): the hero is the model workspace on an instrument maker's
 * service assistant (an answer retrieved and cited with two passages
 * withheld by permission, three setups scored on one test set, a
 * fine-tune kept at its best checkpoint); then the same question asked
 * with different access.
 *
 * This static segment takes /services/custom-ai-development from
 * services/[slug]; its [industry] child keeps the industry pages on the
 * shared combo page. Delete this folder to restore the template here.
 */

const SLUG = "custom-ai-development";

export function generateMetadata() {
  return benchMetadata(SLUG);
}

export default function CustomAiDevelopmentPage() {
  return (
    <ServiceBench
      spec={{
        slug: SLUG,
        h1: ["Language models, grounded in your data.", "Tested before anyone depends on them."],
        lead: "Assistants, search and AI features that answer from your own documents, respect who may read what, and are scored before launch.",
        aside: { label: "Try the access rules", href: "#access" },
        demo: <CustomAiDemo />,
        feature: <Access />,
        light: "violet",
        scope: {
          lead: "Retrieval and prompting first. Fine-tuning only where a test set shows it earns its cost.",
          areas: [
            { title: "Retrieval (RAG)", text: "Answers drawn from your documents, with the passages used kept beside each one.", items: ["Indexing", "Chunking", "Citations", "Freshness"] },
            { title: "Permissions", text: "The assistant reads only what the person asking may read.", items: ["Access rules", "Audit log", "Data masking"] },
            { title: "Assistants and chat", text: "For staff or customers, with a clear refusal when the sources don’t say.", items: ["Internal help", "Customer support", "Hand-off to a person"] },
            { title: "Extraction", text: "Documents and messages turned into fields and categories you can check.", items: ["Structured output", "Classification", "Validation"] },
            { title: "AI in your product", text: "Features inside the software you already ship, behind your own design.", items: ["Search", "Drafting", "Summaries", "Streaming UI"] },
            { title: "Evaluation and models", text: "Setups compared on your own questions: quality, speed and cost.", items: ["Test sets", "Model choice", "Fine-tuning", "Your own cloud"] },
          ],
        },
        notFor: [
          "A model that is right every time with no review.",
          "Source documents that are missing, contradictory or badly out of date.",
          <>
            An agent that takes actions in your systems. That is <Link href="/services/ai-agent-development">agent development</Link>.
          </>,
        ],
        close: { title: "Tell us what people keep asking.", lead: "Tell us where the answers live and who may read them. We reply with how we would ground it, and how we would test it." },
      }}
    />
  );
}
