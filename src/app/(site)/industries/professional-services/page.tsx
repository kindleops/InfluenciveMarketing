import { professionalHub } from "@/components/industry-hub/professional-services/definition";
import { hubMetadata, HubRoute } from "../_hub/hub-route";

/*
 * professional-services as an industry hub (src/components/industry-hub/professional-services): the whole
 * offer for the industry, every service shown applied to a business in it
 * and linked on. This static segment takes precedence over ../[slug] for
 * this one URL; delete the folder to restore the shared template.
 */

const SLUG = "professional-services";

export function generateMetadata() {
  return hubMetadata(SLUG);
}

export default function Page() {
  return <HubRoute slug={SLUG} def={professionalHub} />;
}
