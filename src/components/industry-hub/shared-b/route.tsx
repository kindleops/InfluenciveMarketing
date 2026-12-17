import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IndustryHubPage } from "../IndustryHub";
import type { IndustryHub } from "../types";
import { JsonLd } from "@/components/seo/blocks";
import { breadcrumbLd, faqLd, serviceLd } from "@/seo/jsonld";
import { answersForIndustry, industryBySlug, published, publishedCombos, resolveRelated } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * The route body for an industry hub page, as the hospitality hub's route
 * is written (src/app/(site)/industries/hospitality-luxury/page.tsx), shared
 * by the hubs that follow it so each route folder is a few lines.
 *
 * Kept from the shared template each replaces: the metadata and canonical,
 * the Service, BreadcrumbList and FAQPage JSON-LD, the FAQ from the
 * industry entry, every related page, and the industry's answer pages (the
 * template's questions chapter), all in the onward index, with the
 * template's key markets (its city pages) and, where it ran the paid-search
 * model, the report behind it.
 */

export function hubMetadata(slug: string): Metadata {
  const p = industryBySlug(slug);
  if (!p) return {};
  return pageMetadata({ title: p.metaTitle, description: p.metaDescription, path: `/industries/${p.slug}` });
}

// Labels in sentence case, as the rest of the page is: "Website Redesign" reads "Website redesign" and
// "Go-to-Market" reads "Go-to-market". Only whole words in title case change, so "B2B SaaS" and "AI" stay.
export const sentence = (t: string) => t.replace(/(?<=[\s-])[A-Z][a-z]+(?![A-Za-z0-9])/g, (w) => w.toLowerCase());

// The template these pages replace ran its paid-search model on these industries, linking the report behind it.
const MODEL_INDUSTRIES = new Set(["law-firms", "dental-medical-practices", "professional-services", "home-services", "real-estate"]);
const MODEL_REPORT = { label: "The economics of paid search in high-ticket services", href: "/research/paid-search-economics-high-ticket-services" };

export function HubRoute({ slug, def }: { slug: string; def: IndustryHub }) {
  const p = industryBySlug(slug);
  if (!p) notFound();
  const path = `/industries/${p.slug}`;
  const all = resolveRelated(p.related, path);
  const related = all.filter((e) => e.kind !== "service");
  // The offer links each service's page for this industry where one exists; the general service page the
  // template also linked is kept in "More".
  const offered = new Set(published.services.map((v) => (publishedCombos.some((c) => c.service === v.slug && c.industry === p.slug) ? `/services/${v.slug}/${p.slug}` : `/services/${v.slug}`)));
  const services = all.filter((e) => e.kind === "service" && !offered.has(e.path)).map((e) => ({ label: sentence(e.title.split(":")[0]), href: e.path }));
  const of = (kinds: string[]) => related.filter((e) => kinds.includes(e.kind)).map((e) => ({ label: sentence(e.title.split(":")[0]), href: e.path }));
  const answers = answersForIndustry(p.slug)
    .map((a) => ({ label: a.question, href: `/answers/${a.slug}` }))
    .filter((a) => !related.some((r) => r.path === a.href));
  // The key markets the template listed for the industry, each a city page.
  const markets = published.locations.filter((m) => m.sectors.some((x) => x.industry === p.slug)).map((m) => ({ label: m.city, href: `/locations/${m.slug}` }));
  const guides = of(["guide", "playbook", "research"]);
  if (MODEL_INDUSTRIES.has(p.slug) && !guides.some((g) => g.href === MODEL_REPORT.href)) guides.push(MODEL_REPORT);
  const groups = [
    { label: "Solutions", links: of(["solution", "use-case"]) },
    { label: "Guides", links: guides },
    { label: "Answers", links: [...of(["answer"]), ...answers] },
    { label: "Key markets", links: markets },
    { label: "More", links: [...services, ...of(["compare", "alternative", "insight", "work", "industry", "location"]).filter((l) => !markets.some((m) => m.href === l.href)), { label: "All industries", href: "/industries" }] },
  ].filter((g) => g.links.length);

  return (
    <>
      <JsonLd data={serviceLd({ name: `Marketing for ${p.name}`, description: p.metaDescription, path, serviceType: "Marketing services", audience: p.name })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Industries", path: "/industries" }, { name: p.name, path }])} />
      <JsonLd data={faqLd(p.faqs)} />
      <IndustryHubPage def={def} path={path} faqs={p.faqs} onward={groups} />
    </>
  );
}
