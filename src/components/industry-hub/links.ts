import { published, publishedCombos, serviceBySlug } from "@/seo/registry";
import type { HubOfferGroup } from "./types";

/*
 * Where a service links from an industry hub: the service-for-this-industry
 * page where one is published, otherwise the service's own page. Only
 * published pages are linked, so a hub never links to a 404; a slug that is
 * not a published service is a mistake in the definition and fails the build.
 */

export interface ServiceLink {
  service: string;
  name: string;
  href: string;
  /** True when the link goes to the service-for-this-industry page. */
  forIndustry: boolean;
}

export function serviceLink(service: string, industry: string): ServiceLink {
  const page = serviceBySlug(service);
  if (!page) throw new Error(`Industry hub "${industry}": "${service}" is not a published service.`);
  const combo = publishedCombos.some((c) => c.service === service && c.industry === industry);
  return { service, name: page.name, href: combo ? `/services/${service}/${industry}` : `/services/${service}`, forIndustry: combo };
}

/**
 * The offer index with every published service in it: the definition's
 * groups as written, then any service the definition does not mention (a
 * service added to the site later) in a closing group, so the hub always
 * presents the whole offer.
 */
export function fullOffer(groups: HubOfferGroup[], industry: string) {
  const listed = new Set(groups.flatMap((g) => g.items.map((i) => i.service)));
  const rest = published.services.filter((p) => !listed.has(p.slug));
  const all = rest.length ? [...groups, { title: "Also", items: rest.map((p) => ({ service: p.slug, line: "" })) }] : groups;
  return all.map((g) => ({ title: g.title, items: g.items.map((i) => ({ ...serviceLink(i.service, industry), line: i.line })) }));
}
