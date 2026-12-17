import { saasHub } from "@/components/industry-hub/b2b-saas/definition";
import { hubMetadata, HubRoute } from "../_hub/hub-route";

/*
 * b2b-saas as an industry hub (src/components/industry-hub/b2b-saas): the whole
 * offer for the industry, every service shown applied to a business in it
 * and linked on. This static segment takes precedence over ../[slug] for
 * this one URL; delete the folder to restore the shared template.
 */

const SLUG = "b2b-saas";

export function generateMetadata() {
  return hubMetadata(SLUG);
}

export default function Page() {
  return <HubRoute slug={SLUG} def={saasHub} />;
}
