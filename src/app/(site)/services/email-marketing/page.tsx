import type { Metadata } from "next";
import { GrowthPage } from "@/components/growth/GrowthPage";
import { EMAIL } from "@/components/growth/email/definition";
import { serviceBySlug } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * /services/email-marketing, on the growth page template
 * (src/components/growth/GrowthPage.tsx) to the SEO benchmark's standard:
 * a tea company's replenishment flow and segment in Klaviyo, and its
 * sending domain made to pass the mailbox providers' rules; a sender
 * check; the scope sheet; the questions, the onward index and the close.
 *
 * This static segment takes precedence over services/[slug]; its
 * [industry] folder keeps /services/email-marketing/<industry> on the shared
 * service-by-industry page.
 */

export function generateMetadata(): Metadata {
  const p = serviceBySlug(EMAIL.slug);
  if (!p) return {};
  return pageMetadata({ title: p.metaTitle, description: p.metaDescription, path: `/services/${p.slug}` });
}

export default function EmailMarketingServicePage() {
  return <GrowthPage def={EMAIL} />;
}
