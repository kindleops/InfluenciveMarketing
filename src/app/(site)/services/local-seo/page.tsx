import type { Metadata } from "next";
import { GrowthPage } from "@/components/growth/GrowthPage";
import { LOCAL } from "@/components/growth/local/definition";
import { serviceBySlug } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * /services/local-seo, on the growth page template
 * (src/components/growth/GrowthPage.tsx) to the SEO benchmark's standard:
 * a Phoenix trade business's Business Profile, a rank grid across its
 * service area, and its reviews and listings; a listing-consistency check;
 * the scope sheet; the questions, the onward index and the close.
 *
 * This static segment takes precedence over services/[slug]; its
 * [industry] folder keeps /services/local-seo/<industry> on the shared
 * service-by-industry page.
 */

export function generateMetadata(): Metadata {
  const p = serviceBySlug(LOCAL.slug);
  if (!p) return {};
  return pageMetadata({ title: p.metaTitle, description: p.metaDescription, path: `/services/${p.slug}` });
}

export default function LocalSeoServicePage() {
  return <GrowthPage def={LOCAL} />;
}
