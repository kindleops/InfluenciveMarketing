import { lawHub } from "@/components/industry-hub/law/definition";
import { HubRoute, hubMetadata } from "@/components/industry-hub/shared-b/route";

/*
 * Law firms as an industry hub (src/components/industry-hub): the whole offer
 * for the industry, every service shown applied to a law firm and
 * linked on. This static segment takes precedence over ../[slug] for this
 * one URL; delete the folder to restore the shared template.
 */

const SLUG = "law-firms";

export const generateMetadata = () => hubMetadata(SLUG);

export default function LawFirms() {
  return <HubRoute slug={SLUG} def={lawHub} />;
}
