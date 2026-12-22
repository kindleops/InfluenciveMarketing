import type { Metadata } from "next";
import { EmailPage } from "@/components/decisions/flagship/inbox/EmailPage";
import { EMAIL } from "@/components/growth/email/definition";
import { serviceBySlug } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * /services/email-marketing, composed in decisions/flagship/inbox/EmailPage.tsx:
 * a tea company's replenishment flow and segment in Klaviyo, and its
 * sending domain made to pass the mailbox providers' rules; one reader's
 * year of that company's mail, which the visitor sends; what the work
 * covers; the questions, the onward index and the close.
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
  return <EmailPage />;
}
