import { BackendPage } from "@/components/optic/backend/BackendPage";
import { benchMetadata } from "@/components/bench/eng/ServiceBench";

/*
 * /services/backend-development. The page is composed in
 * components/optic/backend; its title, description, structured data, FAQs
 * and links come from the registry entry, as on every service page.
 *
 * This static segment takes the path from services/[slug]; its [industry]
 * child keeps the industry pages on the shared combo page.
 */

export function generateMetadata() {
  return benchMetadata("backend-development");
}

export default function Page() {
  return <BackendPage />;
}
