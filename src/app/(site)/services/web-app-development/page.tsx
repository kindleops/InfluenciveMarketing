import { benchMetadata } from "@/components/bench/eng/ServiceBench";
import { WebAppsPage } from "@/components/decisions/flagship/record/WebAppsPage";

/*
 * /services/web-app-development, composed in
 * decisions/flagship/record/WebAppsPage.tsx: a freight company's shipper
 * portal from pull request to preview to production; four people's screens
 * on one record, with the repository under them open to change; the work as
 * a ledger of what the owner keeps; the questions, the onward index and the
 * close.
 *
 * This static segment takes /services/web-app-development from
 * services/[slug]; its [industry] child keeps the industry pages on the
 * shared combo page. Delete this folder to restore the template here.
 */

export function generateMetadata() {
  return benchMetadata("web-app-development");
}

export default function WebAppDevelopmentPage() {
  return <WebAppsPage />;
}
