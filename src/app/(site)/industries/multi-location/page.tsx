import { multiHub } from "@/components/industry-hub/multi/definition";
import { HubRoute, hubMetadata } from "@/components/industry-hub/shared-b/route";

/*
 * Multi-location and franchise as an industry hub (src/components/industry-hub): the whole offer
 * for the industry, every service shown applied to a multi-location brand and
 * linked on. This static segment takes precedence over ../[slug] for this
 * one URL; delete the folder to restore the shared template.
 */

const SLUG = "multi-location";

export const generateMetadata = () => hubMetadata(SLUG);

export default function MultiLocation() {
  return <HubRoute slug={SLUG} def={multiHub} />;
}
