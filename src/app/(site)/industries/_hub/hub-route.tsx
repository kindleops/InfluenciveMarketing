import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IndustryHubPage } from "@/components/industry-hub/IndustryHub";
import type { IndustryHub } from "@/components/industry-hub/types";
import { JsonLd } from "@/components/seo/blocks";
import { breadcrumbLd, faqLd, serviceLd } from "@/seo/jsonld";
import { answersForIndustry, industryBySlug, published, publishedCombos, resolveRelated } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * What the ecommerce, B2B SaaS, healthcare, professional services and home
 * services hubs share as routes: the metadata, the Service, BreadcrumbList
 * and FAQPage JSON-LD, the FAQ from the industry's entry and the onward
 * index, exactly as the hospitality hub's route does. On top of that the
 * index keeps every link the shared template page carried for these
 * industries: the answers written for the industry and the markets where
 * it is a key sector, and the related services' own pages where the offer
 * links their page for the industry instead. Each industry's own folder (../<slug>/page.tsx) names
 * its definition; this private folder is not a route.
 */

export function hubMetadata(slug: string): Metadata {
  const p = industryBySlug(slug);
  if (!p) return {};
  return pageMetadata({ title: p.metaTitle, description: p.metaDescription, path: `/industries/${p.slug}` });
}

export function HubRoute({ slug, def }: { slug: string; def: IndustryHub }) {
  const p = industryBySlug(slug);
  if (!p) notFound();
  const path = `/industries/${p.slug}`;
  const all = resolveRelated(p.related, path);
  const related = all.filter((e) => e.kind !== "service");
  // Labels in sentence case, as the rest of the page is: "Website Redesign" reads "Website redesign"; acronyms stay.
  const sentence = (t: string) => t.replace(/(?<=\s)([A-Z])([a-z]+)/g, (_, a: string, b: string) => a.toLowerCase() + b);
  const of = (kinds: string[]) => related.filter((e) => kinds.includes(e.kind)).map((e) => ({ label: sentence(e.title.split(":")[0]), href: e.path }));
  const answers = answersForIndustry(p.slug)
    .slice(0, 6)
    .map((a) => ({ label: a.question, href: `/answers/${a.slug}` }));
  // Related services are in the offer; where the offer links a service's page for this industry instead, the service's own page is kept here.
  const services = all
    .filter((e) => e.kind === "service" && publishedCombos.some((c) => `/services/${c.service}` === e.path && c.industry === p.slug))
    .map((e) => ({ label: sentence(e.title.split(":")[0]), href: e.path }));
  const markets = published.locations.filter((m) => m.sectors.some((x) => x.industry === p.slug)).map((m) => ({ label: m.city, href: `/locations/${m.slug}` }));
  const trail = [
    { name: "Industries", path: "/industries" },
    { name: p.name, path },
  ];
  const groups = [
    { label: "Services", links: services },
    { label: "Solutions", links: of(["solution", "use-case"]) },
    { label: "Guides", links: of(["guide", "playbook"]) },
    { label: "Answers", links: answers.length ? [...answers, { label: "All answers", href: "/answers" }] : [] },
    { label: "Markets", links: markets },
    { label: "More", links: [...of(["compare", "alternative", "answer", "research", "insight", "work", "industry", "location"]), { label: "All industries", href: "/industries" }] },
  ].filter((g) => g.links.length);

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
      <IndustryHubPage def={def} path={path} faqs={p.faqs} onward={groups} />
    </>
  );
}
