import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectCTA } from "@/components/home/ProjectCTA";
import { RelatedRail } from "@/components/landing/Landing";
import { SectionDock } from "@/components/landing/SectionDock";
import { JsonLd } from "@/components/seo/blocks";
import { BackendFlagship } from "@/components/stage3/backend-engineering/BackendFlagship";
import { archivo, plexMono, schibsted } from "@/components/stage3/fonts";
import "@/components/stage3/tokens.css";
import { WORK_KIND, workForService, workName } from "@/content/work";
import { DISCIPLINE_NEED } from "@/seo/accents";
import { breadcrumbLd, serviceLd } from "@/seo/jsonld";
import { answersForService, resolveRelated, serviceBySlug } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";
import s from "./page.module.css";

/*
 * /services/backend-development: the back-end engineering flagship
 * (reviewed at /preview/backend-engineering) in place of the shared service
 * template. Every other service still renders from services/[slug]; this
 * static segment only takes this one URL, and its [industry] child keeps
 * /services/backend-development/<industry> on the shared combo page.
 *
 * Kept from the template: the registry's metadata and canonical, the
 * Service, BreadcrumbList and FAQPage JSON-LD (the FAQ is the registry's,
 * shown in the flagship's own form), the visible breadcrumb trail, Start
 * links carrying ?need=, the links to our own products, the section dock,
 * "Keep reading" (with the answers the template listed separately) and the
 * shared close, ProjectCTA.
 *
 * Restore the template for this URL by deleting this folder: services/[slug]
 * renders it again.
 */
const SLUG = "backend-development";

export async function generateMetadata(): Promise<Metadata> {
  const p = serviceBySlug(SLUG);
  if (!p) return {};
  return pageMetadata({ title: p.metaTitle, description: p.metaDescription, path: `/services/${p.slug}` });
}

export default function BackendDevelopment() {
  const p = serviceBySlug(SLUG);
  if (!p) notFound();
  const path = `/services/${p.slug}`;
  const start = { label: "Start a project", href: `/start?need=${DISCIPLINE_NEED[p.discipline]}` };
  const trail = [
    { name: "Services", path: "/services" },
    { name: p.name, path },
  ];
  const work = workForService(p.slug).map((w) => ({ label: `${workName(w)} (${WORK_KIND[w.kind].label.toLowerCase()})`, href: `/work/${w.slug}` }));
  // One list of onward reading: the registry's related pages, then any
  // answer the template showed in its separate "Questions buyers ask first".
  const answers = answersForService(p.slug).map((a) => a.slug);
  const related = resolveRelated({ ...p.related, answers: [...new Set([...(p.related.answers ?? []), ...answers])] }, path);

  return (
    <>
      <JsonLd data={serviceLd({ name: p.name, description: p.metaDescription, path, serviceType: p.name })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, ...trail])} />
      <div className={`s3-root ${archivo.variable} ${schibsted.variable} ${plexMono.variable}`}>
        <BackendFlagship
          shell="site"
          start={start.href}
          crumbs={trail}
          lower={{
            faqs: p.faqs,
            fit: p.fit,
            terms: [
              { label: "Shape", value: p.engagement.model },
              { label: "Length", value: p.engagement.duration },
              { label: "Team", value: p.engagement.team },
            ],
            work,
          }}
        />
      </div>
      <RelatedRail entries={related} />
      <p className={`container ${s.more}`}>
        <Link href="/answers">All answers</Link>
      </p>
      <ProjectCTA />
      <SectionDock
        items={[
          { id: "be-run", label: "See it work" },
          { id: "be-parts", label: "Included" },
          { id: "be-engage", label: "Process" },
          { id: "be-fit", label: "Fit" },
          { id: "faq", label: "FAQ" },
        ]}
        cta={start}
      />
    </>
  );
}
