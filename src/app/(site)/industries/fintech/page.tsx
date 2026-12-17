import { fintechHub } from "@/components/industry-hub/fintech/definition";
import { HubRoute, hubMetadata } from "@/components/industry-hub/shared-b/route";

/*
 * Fintech as an industry hub (src/components/industry-hub): the whole offer
 * for the industry, every service shown applied to a fintech business and
 * linked on. This static segment takes precedence over ../[slug] for this
 * one URL; delete the folder to restore the shared template.
 */

const SLUG = "fintech";

export const generateMetadata = () => hubMetadata(SLUG);

export default function Fintech() {
  return <HubRoute slug={SLUG} def={fintechHub} />;
}
