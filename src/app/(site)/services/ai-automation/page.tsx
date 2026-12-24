import { benchMetadata } from "@/components/bench/eng/ServiceBench";
import { AiPage } from "@/components/optic/ai/AiPage";

/*
 * /services/ai-automation (the page itself: src/components/optic/ai).
 *
 * This static segment takes /services/ai-automation from services/[slug];
 * its [industry] child keeps /services/ai-automation/<industry> on the
 * shared combo page. Delete this folder to restore the template here.
 */
export function generateMetadata() {
  return benchMetadata("ai-automation");
}

export default function Page() {
  return <AiPage />;
}
