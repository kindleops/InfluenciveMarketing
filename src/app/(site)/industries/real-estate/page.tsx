import { realEstateHub } from "@/components/industry-hub/real-estate/definition";
import { HubRoute, hubMetadata } from "@/components/industry-hub/shared-b/route";

/*
 * Real estate as an industry hub (src/components/industry-hub): the whole offer
 * for the industry, every service shown applied to a brokerage and
 * linked on. This static segment takes precedence over ../[slug] for this
 * one URL; delete the folder to restore the shared template.
 */

const SLUG = "real-estate";

export const generateMetadata = () => hubMetadata(SLUG);

export default function RealEstate() {
  return <HubRoute slug={SLUG} def={realEstateHub} />;
}
