import type { Metadata } from "next";
import { benchMetadata } from "@/components/bench/eng/ServiceBench";
import { BrandPage } from "@/components/optic/brand/BrandPage";

/*
 * /services/branding. The page is composed in components/optic/brand around
 * the studio table (components/decisions/flagship/brand); its title,
 * description, structured data, FAQs and links come from the registry entry,
 * as on every service page.
 *
 * This static segment takes the path from services/[slug]; its [industry]
 * child keeps any industry pages on the shared combo page.
 */

export function generateMetadata(): Metadata {
  return benchMetadata("branding");
}

export default function BrandingServicePage() {
  return <BrandPage />;
}
