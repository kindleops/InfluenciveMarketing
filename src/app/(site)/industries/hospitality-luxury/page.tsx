import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectCTA } from "@/components/home/ProjectCTA";
import { JsonLd } from "@/components/seo/blocks";
import { HospitalityView } from "@/components/stage3/hospitality/HospitalityView";
import { archivo, plexMono, schibsted } from "@/components/stage3/fonts";
import "@/components/stage3/tokens.css";
import { breadcrumbLd, serviceLd } from "@/seo/jsonld";
import {
  answersForIndustry,
  combosFor,
  comboTitle,
  industryBySlug,
  KIND_LABEL,
  published,
  resolveRelated,
} from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * Hospitality & luxury: the approved flagship (reviewed at /preview/hospitality)
 * in place of the shared industry template. Every other industry is still
 * rendered by ../[slug]/page.tsx; this static segment takes precedence over
 * the dynamic one for this one URL.
 *
 * Kept from the template: the metadata and canonical, the Service and
 * BreadcrumbList JSON-LD, the breadcrumb trail (in the hero), the FAQ with its
 * FAQPage markup, the answers, services and key markets for the industry, the
 * "Keep reading" links and the site's shared close (ProjectCTA, whose choices
 * travel into /start as ?need= and ?from=). The template's own close
 * ("Tell us where growth is stuck") stepped aside for ProjectCTA there too.
 *
 * Restore the template for this URL by deleting this folder.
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
  const trail = [
    { name: "Industries", path: "/industries" },
    { name: p.name, path },
  ];
  const combos = combosFor({ industry: p.slug });
  const markets = published.locations.filter((m) =>
    m.sectors.some((x) => x.industry === p.slug),
  );

  return (
    <>
      <div
        className={`s3-root ${archivo.variable} ${schibsted.variable} ${plexMono.variable}`}
      >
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
        <HospitalityView
          crumbs={trail}
          faqs={p.faqs}
          faqSchema
          closeAction={false}
          onward={{
            industry: p.name,
            related: resolveRelated(p.related, path).map((e) => ({
              path: e.path,
              kind: KIND_LABEL[e.kind],
              title: e.title,
              summary: e.summary,
            })),
            services: combos.map((c) => ({
              href: `/services/${c.service}/${c.industry}`,
              label: comboTitle(c),
            })),
            markets: markets.map((m) => ({
              href: `/locations/${m.slug}`,
              label: m.city,
            })),
            answers: answersForIndustry(p.slug)
              .slice(0, 6)
              .map((q) => ({
                href: `/answers/${q.slug}`,
                label: q.question,
                text: q.shortAnswer.split(/(?<=[.!?])\s/)[0],
              })),
          }}
        />
      </div>
      <ProjectCTA />
    </>
  );
}
