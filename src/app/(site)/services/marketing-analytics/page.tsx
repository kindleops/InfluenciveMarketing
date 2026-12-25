import type { Metadata } from "next";
import { AnalyticsPage } from "@/components/decisions/flagship/prism/AnalyticsPage";
import { ANALYTICS } from "@/components/growth/analytics/definition";
import { serviceBySlug } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * /services/marketing-analytics, composed in
 * decisions/flagship/prism/AnalyticsPage.tsx: a bicycle maker's orders
 * joined to their sessions in BigQuery, the report the team reads, and its
 * attribution models compared; what has to be right before a report is; the
 * prism; three counts of one month brought together and the credit split;
 * the questions, the onward index and the close.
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
  return <AnalyticsPage />;
}
