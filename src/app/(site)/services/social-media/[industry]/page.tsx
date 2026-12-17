import ComboLanding, { generateMetadata as comboMetadata } from "../../[slug]/[industry]/page";

/*
 * /services/social-media/<industry>. The static social-media segment sits beside
 * services/[slug], so its nested pages are declared here and delegate to the
 * shared service-by-industry page with the slug fixed: whatever that page
 * renders, this URL renders, with the same metadata.
 */
type Props = { params: Promise<{ industry: string }> };

const SLUG = "social-media";
const withSlug = async (params: Props["params"]) => ({ slug: SLUG, industry: (await params).industry });

export async function generateMetadata({ params }: Props) {
  return comboMetadata({ params: withSlug(params) });
}

export default function SocialByIndustry({ params }: Props) {
  return <ComboLanding params={withSlug(params)} />;
}
