import type { Metadata } from "next";
import { benchMetadata } from "@/components/bench/eng/ServiceBench";
import { BrandingPage } from "@/components/decisions/flagship/brand/BrandingPage";

/*
 * /services/branding, a page of its own: the specimen-sheet hero, the
 * argument, and the studio table where three identities are created and
 * applied (src/components/decisions/flagship/brand).
 *
 * This static segment takes /services/branding from services/[slug]; its
 * [industry] child keeps any industry pages on the shared combo page.
 * Delete this folder to restore the template here.
 */

export function generateMetadata(): Metadata {
  return benchMetadata("branding");
}

export default function BrandingServicePage() {
  return <BrandingPage />;
}
