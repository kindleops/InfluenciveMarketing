import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HospitalityPage } from "@/components/hospitality/HospitalityPage";
import { JsonLd } from "@/components/seo/blocks";
import { breadcrumbLd, faqLd, serviceLd } from "@/seo/jsonld";
import { industryBySlug, resolveRelated } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * Hospitality & luxury: the benchmark page (docs/creative/VISUAL-SYSTEM.md) in
 * place of the shared industry template. Every other industry is still
 * rendered by ../[slug]/page.tsx; this static segment takes precedence over
 * the dynamic one for this one URL.
 *
 * Kept from the page it replaces: the metadata and canonical, the Service,
 * BreadcrumbList and FAQPage JSON-LD, the FAQ from the sector entry and the
 * related links. The earlier flagship is still at the gated
 * /preview/hospitality (src/components/stage3/hospitality).
 *
 * Restore the template for this URL by deleting this folder.
 */

const SLUG = "hospitality-luxury";

/** The page is written in British English; a shared guide title is shown in it here. */
const british = (t: string) => t.replace(/optimiz/g, "optimis");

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
  const related = resolveRelated(p.related, path);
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
      <HospitalityPage
        path={path}
        faqs={p.faqs}
        onward={[
          { label: "Services", links: related.filter((e) => e.kind === "service").map((e) => ({ label: e.title, href: e.path })) },
          { label: "Guides", links: related.filter((e) => e.kind === "guide").map((e) => ({ label: british(e.title.split(":")[0]), href: e.path })) },
          { label: "More", links: [...related.filter((e) => e.kind !== "service" && e.kind !== "guide").map((e) => ({ label: e.title, href: e.path })), { label: "All industries", href: "/industries" }] },
        ]}
      />
    </>
  );
}
