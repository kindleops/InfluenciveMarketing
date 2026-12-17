import { ecommerceHub } from "@/components/industry-hub/ecommerce/definition";
import { hubMetadata, HubRoute } from "../_hub/hub-route";

/*
 * ecommerce as an industry hub (src/components/industry-hub/ecommerce): the whole
 * offer for the industry, every service shown applied to a business in it
 * and linked on. This static segment takes precedence over ../[slug] for
 * this one URL; delete the folder to restore the shared template.
 */

const SLUG = "ecommerce";

export function generateMetadata() {
  return hubMetadata(SLUG);
}

export default function Page() {
  return <HubRoute slug={SLUG} def={ecommerceHub} />;
}
