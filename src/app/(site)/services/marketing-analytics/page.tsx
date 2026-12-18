import type { Metadata } from "next";
import { GrowthPage } from "@/components/growth/GrowthPage";
import { ANALYTICS } from "@/components/growth/analytics/definition";
import { serviceBySlug } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * /services/marketing-analytics, on the growth page template
 * (src/components/growth/GrowthPage.tsx) to the SEO benchmark's standard:
 * a bicycle maker's orders joined to their sessions in BigQuery, the
 * report the team reads, and its attribution models compared; an
 * attribution calculator; the scope sheet; the questions, the onward index
 * and the close.
 *
 * This static segment takes precedence over services/[slug]; its
 * [industry] folder keeps /services/marketing-analytics/<industry> on the shared
 * service-by-industry page.
 */

export function generateMetadata(): Metadata {
  const p = serviceBySlug(ANALYTICS.slug);
  if (!p) return {};
  return pageMetadata({ title: p.metaTitle, description: p.metaDescription, path: `/services/${p.slug}` });
}

export default function MarketingAnalyticsServicePage() {
  return <GrowthPage def={ANALYTICS} />;
}
