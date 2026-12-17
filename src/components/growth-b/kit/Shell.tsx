import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Index, Queries } from "@/components/bench/seo/Lower";
import { Page } from "@/components/kit/Kit";
import { JsonLd } from "@/components/seo/blocks";
import { Button } from "@/components/ui/Button";
import { WORK_KIND, workForService, workName } from "@/content/work";
import { DISCIPLINE_NEED } from "@/seo/accents";
import { breadcrumbLd, faqLd, serviceLd } from "@/seo/jsonld";
import { answersForService, combosFor, industryBySlug, resolveRelated, serviceBySlug } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";
import { Fit, Scope, type Area, type ScopeVariant } from "./Scope";
import s from "./page.module.css";

/*
 * The growth-service pages (web design, social media, branding, content
 * marketing, marketing automation) on the /services/seo benchmark's
 * pattern: one definition per page (its hero, its product, its own middle
 * section, its scope and fit, its close), set in this shell, which keeps
 * what the shared template carried from the registry entry: title,
 * description and canonical; the Service, BreadcrumbList and FAQPage
 * JSON-LD; the FAQs; the industry pages, related pages, answers and work;
 * and /start?need= with where the visitor came from.
 */

export type GrowthPage = {
  slug: string;
  title: [string, string];
  lead: string;
  /** The hero's second way in: an anchor to the page's own middle section. */
  second: { label: string; href: string };
  /** The hero product (a client component, server-rendered on its first frame). */
  product: ReactNode;
  /** The page's own middle section, whole. */
  middle: ReactNode;
  scope: { title: string; lead: string; label: string; areas: Area[]; variant?: ScopeVariant; columns?: string[] };
  fit: Parameters<typeof Fit>[0]["items"];
  close: { title: string; lead: string };
  /** A class that sets the page's paper and accent on the lower sheets. */
  tone?: string;
};

export function growthMetadata(slug: string): Metadata {
  const p = serviceBySlug(slug);
  if (!p) return {};
  return pageMetadata({ title: p.metaTitle, description: p.metaDescription, path: `/services/${p.slug}` });
}

export function startHref(slug: string) {
  const p = serviceBySlug(slug)!;
  const path = `/services/${p.slug}`;
  return `/start?need=${DISCIPLINE_NEED[p.discipline]}&from=${path}`;
}

export function GrowthShell({ page }: { page: GrowthPage }) {
  const p = serviceBySlug(page.slug);
  if (!p) notFound();
  const path = `/services/${p.slug}`;
  const start = startHref(p.slug);
  const industries = combosFor({ service: p.slug }).map((c) => ({ label: `${p.name} for ${industryBySlug(c.industry)!.name}`, href: `/services/${c.service}/${c.industry}` }));
  const related = resolveRelated(p.related, path).map((e) => ({ label: e.title, href: e.path }));
  const answers = answersForService(p.slug).map((a) => ({ label: a.question, href: `/answers/${a.slug}` }));
  const work = workForService(p.slug).map((w) => ({ label: `${workName(w)} · ${WORK_KIND[w.kind].label}`, href: `/work/${w.slug}` }));
  const id = p.slug;

  return (
    <>
      <JsonLd data={serviceLd({ name: p.name, description: p.metaDescription, path, serviceType: p.name })} />
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
          { name: p.name, path },
        ])}
      />
      <JsonLd data={faqLd(p.faqs)} />
      <Page className={page.tone}>
        <section className={s.hero} aria-labelledby={`${id}-title`} data-light="silver">
          <div className={s.heroWrap}>
            <h1 id={`${id}-title`} className={s.h1}>
              {page.title[0]} <span>{page.title[1]}</span>
            </h1>
            <p className={s.lead}>{page.lead}</p>
            <div className={s.actions}>
              <Button href={start} arrow>
                Start a project
              </Button>
              <a href={page.second.href} className={s.link}>
                {page.second.label}
              </a>
            </div>
            <div className={s.product}>{page.product}</div>
          </div>
        </section>

        {page.middle}

        <section className={s.scope} id="scope" aria-labelledby="scope-title" data-light="silver" data-light-at="left">
          <div className={s.wrap}>
            <div className={s.scopeHead}>
              <h2 id="scope-title" className={s.h2}>
                {page.scope.title}
              </h2>
              <p className={s.scopeLead}>{page.scope.lead}</p>
            </div>
            <div className={s.sheetStage}>
              <Scope areas={page.scope.areas} label={page.scope.label} variant={page.scope.variant} columns={page.scope.columns} />
            </div>
            <Fit items={page.fit} />
          </div>
        </section>

        <section className={s.faq} id="faq" aria-labelledby="faq-title">
          <div className={`${s.wrap} ${s.faqGrid}`}>
            <h2 id="faq-title" className={s.h2}>
              Questions
            </h2>
            <Queries faqs={p.faqs} ask={start} />
          </div>
        </section>

        <Index
          id="more"
          title="Keep reading"
          groups={[
            { label: "By industry", links: industries },
            { label: "Built by us", links: work },
            { label: "Related", links: [...related, { label: "All services", href: "/services" }] },
            { label: "Answers", links: answers.length ? [...answers, { label: "All answers", href: "/answers" }] : [] },
          ]}
        />

        <section className={s.close} aria-labelledby="close-title" data-page-close="" data-light="cobalt" data-light-at="right">
          <div className={`${s.wrap} ${s.closeGrid}`}>
            <div>
              <h2 id="close-title" className={s.closeTitle}>
                {page.close.title}
              </h2>
              <p className={s.closeLead}>{page.close.lead}</p>
            </div>
            <Button href={start} size="lg" arrow>
              Start a project
            </Button>
          </div>
        </section>
      </Page>
    </>
  );
}

/** A page's own middle section: the heading and a line beside its artefact, which carries the interaction. */
export function Middle({
  id,
  title,
  lead,
  note,
  light = "cobalt",
  stack,
  children,
}: {
  id: string;
  title: string;
  lead: string;
  note?: string;
  light?: string;
  /** The heading and line above the artefact, which takes the full width. */
  stack?: boolean;
  children: ReactNode;
}) {
  return (
    <section className={s.middle} id={id} aria-labelledby={`${id}-title`} data-light={light} data-light-at="right">
      <div className={`${s.wrap} ${stack ? s.middleStack : s.middleGrid}`}>
        <div className={s.middleCopy}>
          <h2 id={`${id}-title`} className={s.h2}>
            {title}
          </h2>
          <p className={s.middleLead}>{lead}</p>
          {note && <p className={s.middleNote}>{note}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}
