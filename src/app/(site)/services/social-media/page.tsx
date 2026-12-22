import type { Metadata } from "next";
import { benchMetadata } from "@/components/bench/eng/ServiceBench";
import { SocialPage } from "@/components/decisions/flagship/social/SocialPage";

/*
 * /services/social-media, a page of its own: the hero, one day of shooting
 * on a light table (src/components/decisions/flagship/social), and the same
 * kind of day at six other businesses, each the door to its industry page.
 *
 * This static segment takes /services/social-media from services/[slug]; its
 * [industry] child keeps the industry pages on the shared combo page. Delete
 * this folder to restore the template here.
 */

export function generateMetadata(): Metadata {
  return benchMetadata("social-media");
}

export default function SocialMediaServicePage() {
  return <SocialPage />;
}
