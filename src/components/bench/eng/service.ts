import type { Metadata } from "next";
import { DISCIPLINE_NEED } from "@/seo/accents";
import { serviceBySlug } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * What every service page with a route of its own takes from its registry
 * entry. Kept apart from any page component, so asking for a title does not
 * bring a page's styles along.
 */

export function benchMetadata(slug: string): Metadata {
  const p = serviceBySlug(slug);
  if (!p) return {};
  return pageMetadata({ title: p.metaTitle, description: p.metaDescription, path: `/services/${p.slug}` });
}

export const startHref = (slug: string) => {
  const p = serviceBySlug(slug);
  return p ? `/start?need=${DISCIPLINE_NEED[p.discipline]}&from=/services/${p.slug}` : "/start";
};
