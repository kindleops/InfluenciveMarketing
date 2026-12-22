import ComboLanding, { generateMetadata as comboMetadata } from "../../[slug]/[industry]/page";
import { publishedCombos } from "@/seo/registry";

/*
 * /services/custom-ai-development/<industry>. The static custom-ai-development segment sits beside
 * services/[slug], so its nested pages are declared here and delegate to
 * the shared service-by-industry page with the slug fixed: whatever that
 * page renders, this URL renders, with the same metadata.
 */
type Props = { params: Promise<{ industry: string }> };

const withSlug = async (params: Props["params"]) => ({ slug: "custom-ai-development", industry: (await params).industry });

// Only the published pairs exist: anything else is a 404, as it is under services/[slug].
export const dynamicParams = false;

export function generateStaticParams() {
  return publishedCombos.filter((c) => c.service === "custom-ai-development").map((c) => ({ industry: c.industry }));
}

export async function generateMetadata({ params }: Props) {
  return comboMetadata({ params: withSlug(params) });
}

export default function CustomAiDevelopmentByIndustry({ params }: Props) {
  return <ComboLanding params={withSlug(params)} />;
}
