import { dentalHub } from "@/components/industry-hub/dental/definition";
import { HubRoute, hubMetadata } from "@/components/industry-hub/shared-b/route";

/*
 * Dental and medical practices as an industry hub (src/components/industry-hub): the whole offer
 * for the industry, every service shown applied to a practice and
 * linked on. This static segment takes precedence over ../[slug] for this
 * one URL; delete the folder to restore the shared template.
 */

const SLUG = "dental-medical-practices";

export const generateMetadata = () => hubMetadata(SLUG);

export default function DentalMedical() {
  return <HubRoute slug={SLUG} def={dentalHub} />;
}
