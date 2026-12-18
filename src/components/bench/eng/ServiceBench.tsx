import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Index, Queries } from "@/components/bench/seo/Lower";
import seoLower from "@/components/bench/seo/lower.module.css";
import { CloseLight, Page, rise } from "@/components/kit/Kit";
import kit from "@/components/kit/kit.module.css";
import { Backdrop, GlowFrame } from "@/components/premium/Premium";
import pm from "@/components/premium/premium.module.css";
import { JsonLd } from "@/components/seo/blocks";
import { Button } from "@/components/ui/Button";
import { WORK_KIND, workForService, workName } from "@/content/work";
import { DISCIPLINE_NEED } from "@/seo/accents";
import { breadcrumbLd, faqLd, serviceLd } from "@/seo/jsonld";
import { answersForService, combosFor, industryBySlug, resolveRelated, serviceBySlug } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";
import { Scope, type Area } from "./Scope";
import hero from "./hero.module.css";
import l from "./lower.module.css";

/*
 * The AI and engineering service pages, built to the SEO benchmark
 * (/services/seo): a hero whose product frame plays this discipline's real
 * work; one art-directed section of the page's own; what the work covers on
 * one sheet, with who it is not for; the questions as a searchable console;
 * the onward links as one band; the close.
 *
 * From the registry entry, as the shared template had them: title,
 * description and canonical; the Service, BreadcrumbList and FAQPage
 * JSON-LD; the FAQs word for word; the industry pages, related pages,
 * answers and our own work; /start?need= with where it came from. The
 * engagement terms (shape, length, team) are not shown: the page makes no
 * commercial commitment. The demo keeps the #demo anchor the consultant
 * links to.
 */

export type BenchSpec = {
  slug: string;
  h1: [string, string];
  lead: string;
  /** The second way in, beside Start a project: an anchor on the page. */
  aside: { label: string; href: string };
  demo: ReactNode;
  /** The page's own section between the hero and the scope. */
  feature: ReactNode;
  scope: { lead: string; areas: Area[]; ground?: "paper" | "cool" };
  /** Who it is not for: three lines, any with a link onward. */
  notFor: ReactNode[];
  close: { title: string; lead: string };
  /** The hero's light (a lighting.css temperature). */
  light?: "silver" | "cobalt" | "violet" | "cyan" | "ivory";
};

export function benchMetadata(slug: string): Metadata {
  const p = serviceBySlug(slug);
  if (!p) return {};
  return pageMetadata({ title: p.metaTitle, description: p.metaDescription, path: `/services/${p.slug}` });
}

export const startHref = (slug: string) => {
  const p = serviceBySlug(slug);
  return p ? `/start?need=${DISCIPLINE_NEED[p.discipline]}&from=/services/${p.slug}` : "/start";
};

export function ServiceBench({ spec }: { spec: BenchSpec }) {
  const p = serviceBySlug(spec.slug);
  if (!p) notFound();
  const path = `/services/${p.slug}`;
  const start = startHref(p.slug);
  const industries = combosFor({ service: p.slug }).map((c) => ({ label: `${p.name} for ${industryBySlug(c.industry)!.name}`, href: `/services/${c.service}/${c.industry}` }));
  const related = resolveRelated(p.related, path).map((e) => ({ label: e.title, href: e.path }));
  const answers = answersForService(p.slug).map((a) => ({ label: a.question, href: `/answers/${a.slug}` }));
  const work = workForService(p.slug).map((w) => ({ label: `${workName(w)} (${WORK_KIND[w.kind].label.toLowerCase()})`, href: `/work/${w.slug}` }));
  // An answer can be both related and listed for the service: link it once.
  const seen = new Set(related.map((r) => r.href));
  const ownAnswers = answers.filter((a) => !seen.has(a.href));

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
      <Page>
        <section className={hero.hero} aria-labelledby="bench-title" data-light={spec.light ?? "silver"}>
          <Backdrop />
          <div className={hero.wrap}>
            <h1 id="bench-title" className={hero.h1}>
              <span className={`${pm.rise} ${pm.ink}`} style={rise(0)}>
                {spec.h1[0]}
              </span>{" "}
              <span className={`${pm.rise} ${kit.tone}`} style={rise(1)}>
                {spec.h1[1]}
              </span>
            </h1>
            <p className={`${hero.lead} ${pm.rise}`} style={rise(2)}>
              {spec.lead}
            </p>
            <div className={`${hero.actions} ${pm.rise}`} style={rise(3)}>
              <Button href={start} arrow>
                Start a project
              </Button>
              <a href={spec.aside.href} className={hero.link}>
                {spec.aside.label}
              </a>
            </div>
            <div className={hero.product}>
              <GlowFrame className={hero.frame}>{spec.demo}</GlowFrame>
            </div>
          </div>
        </section>

        {spec.feature}

        <section className={l.scope} id="scope" aria-labelledby="scope-title" data-light="silver" data-light-at="left">
          <div className={l.wrap}>
            <div className={l.scopeHead}>
              <h2 id="scope-title" className={l.title}>
                What the work covers
              </h2>
              <p className={l.scopeLead}>{spec.scope.lead}</p>
            </div>
            <Scope areas={spec.scope.areas} ground={spec.scope.ground} />
            <div className={l.fit}>
              <h3 className={l.fitTitle}>Not the right fit if you want</h3>
              <ul className={l.fitList} role="list">
                {spec.notFor.map((x, i) => (
                  <li key={i}>{x}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className={seoLower.faq} id="faq" aria-labelledby="faq-title">
          <div className={`${seoLower.wrap} ${seoLower.faqGrid}`}>
            <h2 id="faq-title" className={seoLower.faqTitle}>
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
            { label: "Our work", links: work },
            { label: "Related", links: [...related, { label: "All services", href: "/services" }] },
            { label: "Answers", links: [...ownAnswers, { label: "All answers", href: "/answers" }] },
          ]}
        />

        <section className={l.close} aria-labelledby="close-title" data-page-close="" data-light="matte">
          <CloseLight />
          <div className={`${l.wrap} ${l.closeGrid}`}>
            <div>
              <h2 id="close-title" className={`${l.title} ${pm.ink}`}>
                {spec.close.title}
              </h2>
              <p className={l.closeLead}>{spec.close.lead}</p>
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
