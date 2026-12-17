import type { Metadata } from "next";
import { GrowthPage } from "@/components/growth/GrowthPage";
import { CRO } from "@/components/growth/cro/definition";
import { serviceBySlug } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * /services/cro, on the growth page template
 * (src/components/growth/GrowthPage.tsx) to the SEO benchmark's standard:
 * a coffee roaster's product page in a heatmap, the test written with its
 * sample planned, and the results read at that sample; a test-length
 * calculator; the scope sheet; the questions, the onward index and the
 * close.
 *
 * This static segment takes precedence over services/[slug]; its
 * [industry] folder keeps /services/cro/<industry> on the shared
 * service-by-industry page.
 */

export function generateMetadata(): Metadata {
  const p = serviceBySlug(CRO.slug);
  if (!p) return {};
  return pageMetadata({ title: p.metaTitle, description: p.metaDescription, path: `/services/${p.slug}` });
}

export default function CroServicePage() {
  return <GrowthPage def={CRO} />;
}
