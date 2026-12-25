import type { Metadata } from "next";
import { CroPage } from "@/components/decisions/flagship/crowd/CroPage";
import { CRO } from "@/components/growth/cro/definition";
import { serviceBySlug } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * /services/cro, composed in decisions/flagship/crowd/CroPage.tsx: a
 * coffee roaster's product page in a heatmap, the test written with its
 * sample planned, and the results read at that sample; the step visitors
 * trip on; the same test as a crowd the visitor sizes, watches and may call
 * early; what gets fixed and what gets tested; the questions, the onward
 * index and the close.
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
  return <CroPage />;
}
