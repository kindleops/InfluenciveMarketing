import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoChapter } from "@/components/demo/DemoChapter";
import { ProjectCTA } from "@/components/home/ProjectCTA";
import { RelatedRail } from "@/components/landing/Landing";
import { JsonLd } from "@/components/seo/blocks";
import { archivo, plexMono, schibsted } from "@/components/stage3/fonts";
import { SeoView } from "@/components/stage3/seo/SeoView";
import "@/components/stage3/tokens.css";
import { DISCIPLINE_NEED } from "@/seo/accents";
import { breadcrumbLd, faqLd, serviceLd } from "@/seo/jsonld";
import { resolveRelated, serviceBySlug } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * /services/seo: the approved SEO flagship (reviewed at /preview/seo), in
 * place of the shared service template that renders the other 17 services
 * (src/app/(site)/services/[slug]/page.tsx).
 *
 * This static segment takes precedence over [slug] for /services/seo only.
 * It has no children, so /services/seo/<industry> still resolves through
 * services/[slug]/[industry], unchanged.
 *
 * Kept from the template, from the same registry entry: title, description
 * and canonical; the Service, BreadcrumbList and FAQPage JSON-LD; the
 * breadcrumbs; the FAQs and the answers; the industry pages; /start?need=;
 * "Keep reading"; the second demonstration, answer readiness (#demo-aeo,
 * linked from the services index and the capabilities data); and the shared close. The template's own Convert stepped
 * aside there (its only secondary was #faq), so it is not rendered here.
 *
 * Restore the template for this URL by deleting this folder.
 */

const SLUG = "seo";

export function generateMetadata(): Metadata {
  const p = serviceBySlug(SLUG);
  if (!p) return {};
  return pageMetadata({ title: p.metaTitle, description: p.metaDescription, path: `/services/${p.slug}` });
}

export default function SeoServicePage() {
  const p = serviceBySlug(SLUG);
  if (!p) notFound();
  const path = `/services/${p.slug}`;
  const trail = [
    { name: "Services", path: "/services" },
    { name: p.name, path },
  ];

  return (
    <>
      <JsonLd data={serviceLd({ name: p.name, description: p.metaDescription, path, serviceType: p.name })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, ...trail])} />
      <JsonLd data={faqLd(p.faqs)} />
      <div className={`s3-root ${archivo.variable} ${schibsted.variable} ${plexMono.variable}`}>
        <SeoView page={p} shell="site" />
      </div>
      <DemoChapter id="aeo" anchor="demo-aeo" start={{ label: "Start a project", href: `/start?need=${DISCIPLINE_NEED[p.discipline]}` }} service={p.name} />
      <RelatedRail entries={resolveRelated(p.related, path)} />
      <ProjectCTA />
    </>
  );
}
