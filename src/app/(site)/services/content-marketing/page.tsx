import { benchMetadata } from "@/components/bench/eng/ServiceBench";
import { ContentPage } from "@/components/decisions/flagship/content/ContentPage";

/*
 * /services/content-marketing. This static segment takes the URL from
 * services/[slug]; its [industry] child keeps the industry pages on the
 * shared service-by-industry page.
 */

export function generateMetadata() {
  return benchMetadata("content-marketing");
}

export default function Page() {
  return <ContentPage />;
}
