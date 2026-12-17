import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IndustryHubPage } from "../IndustryHub";
import type { IndustryHub } from "../types";
import { JsonLd } from "@/components/seo/blocks";
import { breadcrumbLd, faqLd, serviceLd } from "@/seo/jsonld";
import { answersForIndustry, industryBySlug, resolveRelated } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * The route body for an industry hub page, as the hospitality hub's route
 * is written (src/app/(site)/industries/hospitality-luxury/page.tsx), shared
 * by the hubs that follow it so each route folder is a few lines.
 *
 * Kept from the shared template each replaces: the metadata and canonical,
 * the Service, BreadcrumbList and FAQPage JSON-LD, the FAQ from the
 * industry entry, every related page, and the industry's answer pages (the
 * template's questions chapter), all in the onward index.
 */

export function hubMetadata(slug: string): Metadata {
  const p = industryBySlug(slug);
  if (!p) return {};
  return pageMetadata({ title: p.metaTitle, description: p.metaDescription, path: `/industries/${p.slug}` });
}

// Labels in sentence case, as the rest of the page is: "Website Redesign" reads "Website redesign"; acronyms stay.
const sentence = (t: string) => t.replace(/(?<=\s)([A-Z])([a-z]+)/g, (_, a: string, b: string) => a.toLowerCase() + b);

export function HubRoute({ slug, def }: { slug: string; def: IndustryHub }) {
  const p = industryBySlug(slug);
  if (!p) notFound();
  const path = `/industries/${p.slug}`;
  const related = resolveRelated(p.related, path).filter((e) => e.kind !== "service");
  const of = (kinds: string[]) => related.filter((e) => kinds.includes(e.kind)).map((e) => ({ label: sentence(e.title.split(":")[0]), href: e.path }));
  const answers = answersForIndustry(p.slug)
    .map((a) => ({ label: a.question, href: `/answers/${a.slug}` }))
    .filter((a) => !related.some((r) => r.path === a.href));
  const groups = [
    { label: "Solutions", links: of(["solution", "use-case"]) },
    { label: "Guides", links: of(["guide", "playbook", "research"]) },
    { label: "Answers", links: [...of(["answer"]), ...answers] },
    { label: "More", links: [...of(["compare", "alternative", "insight", "work", "industry", "location"]), { label: "All industries", href: "/industries" }] },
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
