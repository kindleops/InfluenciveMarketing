import ComboLanding, { generateMetadata as comboMetadata } from "../../[slug]/[industry]/page";
import { publishedCombos } from "@/seo/registry";

/*
 * /services/marketing-analytics/<industry>. The static segment sits beside
 * services/[slug], so its nested pages are declared here and delegate to
 * the shared service-by-industry page with the slug fixed: whatever that
 * page renders, this URL renders, with the same metadata. Only industries
 * with a published page are built; every other such URL is a 404.
 */
type Props = { params: Promise<{ industry: string }> };

const withSlug = async (params: Props["params"]) => ({ slug: "marketing-analytics", industry: (await params).industry });

/** Only published industry pages exist; anything else is a 404, as it was on the shared route. */
export const dynamicParams = false;

export function generateStaticParams() {
  return publishedCombos.filter((c) => c.service === "marketing-analytics").map((c) => ({ industry: c.industry }));
}

export async function generateMetadata({ params }: Props) {
  return comboMetadata({ params: withSlug(params) });
}

export default function MarketingAnalyticsByIndustry({ params }: Props) {
  return <ComboLanding params={withSlug(params)} />;
}
