import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IndustryHubPage } from "@/components/industry-hub/IndustryHub";
import { hospitalityHub } from "@/components/industry-hub/hospitality/definition";
import { JsonLd } from "@/components/seo/blocks";
import { breadcrumbLd, faqLd, serviceLd } from "@/seo/jsonld";
import { industryBySlug, resolveRelated } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * Hospitality & luxury as an industry hub (src/components/industry-hub): the
 * whole offer for the industry, every service shown applied to a hospitality
 * business and linked on. Every other industry is still rendered by
 * ../[slug]/page.tsx; this static segment takes precedence over the dynamic
 * one for this one URL.
 *
 * Kept from the page it replaces: the metadata and canonical, the Service,
 * BreadcrumbList and FAQPage JSON-LD, the FAQ from the sector entry and the
 * related links (services are all in the offer; the rest are in the onward
 * index).
 *
 * Restore the shared template for this URL by deleting this folder.
 */

const SLUG = "hospitality-luxury";

export function generateMetadata(): Metadata {
  const p = industryBySlug(SLUG);
  if (!p) return {};
  return pageMetadata({
    title: p.metaTitle,
    description: p.metaDescription,
    path: `/industries/${p.slug}`,
  });
}

export default function HospitalityLuxury() {
  const p = industryBySlug(SLUG);
  if (!p) notFound();
  const path = `/industries/${p.slug}`;
  const related = resolveRelated(p.related, path).filter((e) => e.kind !== "service");
  // Labels in sentence case, as the rest of the page is: "Website Redesign" reads "Website redesign"; acronyms stay.
  const sentence = (t: string) => t.replace(/(?<=\s)([A-Z])([a-z]+)/g, (_, a: string, b: string) => a.toLowerCase() + b);
  const of = (kinds: string[]) => related.filter((e) => kinds.includes(e.kind)).map((e) => ({ label: sentence(e.title.split(":")[0]), href: e.path }));
  const trail = [
    { name: "Industries", path: "/industries" },
    { name: p.name, path },
  ];

  return (
    <>
      <JsonLd
        data={serviceLd({
          name: `Marketing for ${p.name}`,
          description: p.metaDescription,
          path,
          serviceType: "Marketing services",
          audience: p.name,
        })}
      />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, ...trail])} />
      <JsonLd data={faqLd(p.faqs)} />
      <IndustryHubPage
        def={hospitalityHub}
        path={path}
        faqs={p.faqs}
        onward={[
          { label: "Solutions", links: of(["solution", "use-case"]) },
          { label: "Guides", links: of(["guide", "playbook"]) },
          { label: "More", links: [...of(["compare", "alternative", "answer", "research", "insight", "work", "industry", "location"]), { label: "All industries", href: "/industries" }] },
        ]}
      />
    </>
  );
}
