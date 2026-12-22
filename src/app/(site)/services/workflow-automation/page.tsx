import { benchMetadata } from "@/components/bench/eng/ServiceBench";
import { WorkflowsPage } from "@/components/decisions/flagship/passage/WorkflowsPage";

/*
 * /services/workflow-automation, composed in
 * decisions/flagship/passage/WorkflowsPage.tsx: a heating company's service
 * request through the builder, a retry with the same key and the week's
 * runs; one supplier's bill at every place it stops, for the visitor to
 * spoil, with the platform question under it; the work in the order it is
 * done; the questions, the onward index and the close.
 *
 * This static segment takes /services/workflow-automation from
 * services/[slug]; its [industry] child keeps the industry pages on the
 * shared combo page. Delete this folder to restore the template here.
 */

export function generateMetadata() {
  return benchMetadata("workflow-automation");
}

export default function WorkflowAutomationPage() {
  return <WorkflowsPage />;
}
