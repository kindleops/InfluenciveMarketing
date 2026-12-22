import { benchMetadata } from "@/components/bench/eng/ServiceBench";
import { WebDesignPage } from "@/components/decisions/flagship/web/WebDesignPage";

/*
 * /services/web-design. This static segment takes the URL from
 * services/[slug]; its [industry] child keeps the industry pages on the
 * shared service-by-industry page.
 */

export function generateMetadata() {
  return benchMetadata("web-design");
}

export default function Page() {
  return <WebDesignPage />;
}
