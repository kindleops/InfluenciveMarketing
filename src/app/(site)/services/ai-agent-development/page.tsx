import { benchMetadata } from "@/components/bench/eng/ServiceBench";
import { AgentsPage } from "@/components/decisions/flagship/exam/AgentsPage";

/*
 * /services/ai-agent-development, composed in
 * decisions/flagship/exam/AgentsPage.tsx: a retailer's support agent in the
 * agent console (one run's trace, a larger request refused at the gate, the
 * next version held by its evals); the same agent's brief and the fifty
 * requests it must pass, for the visitor to change; the terms it is taken on
 * under; the questions, the onward index and the close.
 *
 * This static segment takes /services/ai-agent-development from
 * services/[slug]; its [industry] child keeps the industry pages on the
 * shared combo page. Delete this folder to restore the template here.
 */

export function generateMetadata() {
  return benchMetadata("ai-agent-development");
}

export default function AiAgentDevelopmentPage() {
  return <AgentsPage />;
}
