import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { WORK_KIND, workForService, workName } from "@/content/work";
import { DISCIPLINE_NEED } from "@/seo/accents";
import { breadcrumbLd, faqLd, serviceLd } from "@/seo/jsonld";
import { answersForService, combosFor, industryBySlug, resolveRelated, serviceBySlug } from "@/seo/registry";
import type { LinkGroup } from "./Optic";

/*
 * What a service page owes the rest of the site, whatever it looks like:
 * its structured data, where its start link goes, and every internal link
 * the shared template carried.
 */

/** `encoded`: the growth pages have always sent the page they are percent-encoded. The intake reads both. */
export const startHref = (slug: string, encoded = false) => {
  const p = serviceBySlug(slug);
  if (!p) return "/start";
  const from = `/services/${p.slug}`;
  return `/start?need=${DISCIPLINE_NEED[p.discipline]}&from=${encoded ? encodeURIComponent(from) : from}`;
};

/** `extra`: reading a page keeps beyond what its registry entry names. */
export function serviceLinks(slug: string, extra: { label: string; href: string }[] = []) {
  const p = serviceBySlug(slug);
  if (!p) notFound();
  const path = `/services/${p.slug}`;
  const related = resolveRelated(p.related, path).map((e) => ({ label: e.title, href: e.path }));
  const at = (...roots: string[]) => related.filter((r) => roots.some((root) => r.href.startsWith(`/${root}/`)));
  const services = at("services");
  const industries = at("industries");
  const reading = related.filter((r) => !services.includes(r) && !industries.includes(r));
  // An answer can be both related and listed for the service: link it once.
  const seen = new Set(related.map((r) => r.href));
  const groups: LinkGroup[] = [
    { label: `${p.name} by industry`, links: combosFor({ service: p.slug }).map((c) => ({ label: industryBySlug(c.industry)!.name, href: `/services/${c.service}/${c.industry}` })) },
    { label: "Services", links: [...services, { label: "All services", href: "/services" }] },
    { label: "Industries", links: industries },
    {
      label: "Answers and guides",
      links: [
        ...reading,
        ...extra.filter((x) => !seen.has(x.href)),
        ...answersForService(p.slug).map((a) => ({ label: a.question, href: `/answers/${a.slug}` })).filter((a) => !seen.has(a.href)),
        { label: "All answers", href: "/answers" },
      ],
    },
    { label: "Our work", links: workForService(p.slug).map((w) => ({ label: `${workName(w)} (${WORK_KIND[w.kind].label.toLowerCase()})`, href: `/work/${w.slug}` })) },
  ];
  return { p, path, start: startHref(p.slug), groups };
}

/** Home, Services, this page: the breadcrumb on the page and in its structured data. */
export function serviceTrail(slug: string) {
  return [
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
    { name: serviceBySlug(slug)?.name ?? "", path: `/services/${slug}` },
  ];
}

/** The Service, BreadcrumbList and FAQPage structured data. */
export function ServiceLd({ slug }: { slug: string }) {
  const p = serviceBySlug(slug);
  if (!p) return null;
  const path = `/services/${p.slug}`;
  return (
    <>
      <JsonLd data={serviceLd({ name: p.name, description: p.metaDescription, path, serviceType: p.name })} />
      <JsonLd data={breadcrumbLd(serviceTrail(slug))} />
      <JsonLd data={faqLd(p.faqs)} />
    </>
  );
}
