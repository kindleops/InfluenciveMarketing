import ComboLanding, { generateMetadata as comboMetadata } from "../../[slug]/[industry]/page";

/*
 * /services/backend-development/<industry>. The static backend-development
 * segment sits beside services/[slug], so its nested pages are declared here
 * and delegate to the shared service-by-industry page with the slug fixed:
 * whatever that page renders (today a 404, as no back-end pairing is
 * published) this URL renders, with the same metadata.
 */
type Props = { params: Promise<{ industry: string }> };

const withSlug = async (params: Props["params"]) => ({ slug: "backend-development", industry: (await params).industry });

export async function generateMetadata({ params }: Props) {
  return comboMetadata({ params: withSlug(params) });
}

export default function BackendByIndustry({ params }: Props) {
  return <ComboLanding params={withSlug(params)} />;
}
