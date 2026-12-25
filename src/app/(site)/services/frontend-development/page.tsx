import { benchMetadata } from "@/components/bench/eng/service";
import { FrontendPage } from "@/components/decisions/flagship/frontend/FrontendPage";

/*
 * /services/frontend-development, composed in
 * decisions/flagship/frontend/FrontendPage.tsx.
 *
 * This static segment takes /services/frontend-development from
 * services/[slug]; its [industry] child keeps the industry pages on the
 * shared combo page.
 */

export function generateMetadata() {
  return benchMetadata("frontend-development");
}

export default function FrontendDevelopmentPage() {
  return <FrontendPage />;
}
