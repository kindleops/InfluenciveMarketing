import { benchMetadata } from "@/components/bench/eng/ServiceBench";
import { CustomAiPage } from "@/components/decisions/flagship/shelf/CustomAiPage";

/*
 * /services/custom-ai-development, composed in
 * decisions/flagship/shelf/CustomAiPage.tsx: an instrument maker's service
 * assistant (an answer retrieved and cited with two passages withheld by
 * permission, three setups scored on one test set, a fine-tune kept at its
 * best checkpoint); the same company's documents on a shelf, for the visitor
 * to ask, as anyone, with anything taken away; the parts of a build; the
 * questions, the onward index and the close.
 *
 * This static segment takes /services/custom-ai-development from
 * services/[slug]; its [industry] child keeps the industry pages on the
 * shared combo page. Delete this folder to restore the template here.
 */

export function generateMetadata() {
  return benchMetadata("custom-ai-development");
}

export default function CustomAiDevelopmentPage() {
  return <CustomAiPage />;
}
