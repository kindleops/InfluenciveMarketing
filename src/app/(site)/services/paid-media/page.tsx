import type { Metadata } from "next";
import { GrowthPage } from "@/components/growth/GrowthPage";
import { PAID } from "@/components/growth/paid/definition";
import { serviceBySlug } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * /services/paid-media, on the growth page template
 * (src/components/growth/GrowthPage.tsx) to the SEO benchmark's standard:
 * a brand's Google Ads, Ads Manager and GA4 with budgets, creative and
 * claimed sales moving; the same brand's season, run by the visitor
 * (decisions/flagship/paid); a bid-ceiling calculator; the scope sheet; the
 * questions, the onward index and the close.
 *
 * This static segment takes precedence over services/[slug]; its
 * [industry] folder keeps /services/paid-media/<industry> on the shared
 * service-by-industry page.
 */

export function generateMetadata(): Metadata {
  const p = serviceBySlug(PAID.slug);
  if (!p) return {};
  return pageMetadata({ title: p.metaTitle, description: p.metaDescription, path: `/services/${p.slug}` });
}

export default function PaidMediaServicePage() {
  return <GrowthPage def={PAID} />;
}
