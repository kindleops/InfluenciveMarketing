import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SearchDemo } from "@/components/bench/seo/SearchDemo";
import { Fit, Work } from "@/components/bench/seo/Work";
import { CLIENT } from "@/components/bench/seo/model";
import hero from "@/components/bench/seo/hero.module.css";
import work from "@/components/bench/seo/work.module.css";
import { Close, Disclosure, Faq, OnwardGroups, Page, Section } from "@/components/kit/Kit";
import { JsonLd } from "@/components/seo/blocks";
import { Button } from "@/components/ui/Button";
import { DISCIPLINE_NEED } from "@/seo/accents";
import { breadcrumbLd, faqLd, serviceLd } from "@/seo/jsonld";
import { answersForService, combosFor, industryBySlug, resolveRelated, serviceBySlug } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * /services/seo, the SEO benchmark page (docs/creative/VISUAL-SYSTEM.md):
 * a hero whose demonstration is a search intelligence product for one
 * query, lit by the house light; how the work runs, on paper, beside the
 * plan the same fictional firm receives after its audit, staged as sheets
 * that can put the demonstration on their step; the questions with who this
 * is not for; then the page kit.
 *
 * This static segment takes precedence over [slug] for /services/seo only.
 * It has no children, so /services/seo/<industry> still resolves through
 * services/[slug]/[industry], unchanged.
 *
 * From the registry entry, as before: title, description and canonical; the
 * Service, BreadcrumbList and FAQPage JSON-LD; the FAQs; the industry pages;
 * the related pages and the answers; /start?need=. The demonstration keeps the #demo-aeo
 * anchor that the services index and the capabilities data link to.
 *
 * The page this replaced (the audit workspace, src/components/stage3/seo,
 * still at the gated /preview/seo) comes back by reverting this commit.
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
  const start = `/start?need=${DISCIPLINE_NEED[p.discipline]}&from=${path}`;
  const industries = combosFor({ service: p.slug }).map((c) => ({ label: `${p.name} for ${industryBySlug(c.industry)!.name}`, href: `/services/${c.service}/${c.industry}` }));
  const related = resolveRelated(p.related, path).map((e) => ({ label: e.title, href: e.path }));
  const answers = answersForService(p.slug)
    .slice(0, 6)
    .map((a) => ({ label: a.question, href: `/answers/${a.slug}` }));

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
        <section className={hero.hero} aria-labelledby="seo-title" data-light="silver">
          <div className={hero.wrap}>
            <h1 id="seo-title" className={hero.h1}>
              Show up in search. <span>And in the answer.</span>
            </h1>
            <p className={hero.lead}>We make your site easy to find, worth quoting and cited in AI answers.</p>
            <div className={hero.actions}>
              <Button href={start} arrow>
                Start a Project
              </Button>
              <a href="#how" className={hero.link}>
                How it runs
              </a>
            </div>
            <div className={hero.product}>
              <SearchDemo id="demo-aeo" />
            </div>
            <div className={hero.note}>
              <Disclosure>Example data. {CLIENT} is a fictional company.</Disclosure>
            </div>
          </div>
        </section>

        <Work id="how" />

        <Section id="faq" title="Questions">
          <div className={work.faqGrid}>
            <Faq faqs={p.faqs} />
            <Fit />
          </div>
        </Section>

        <Section id="more" title="Keep reading">
          <OnwardGroups
            groups={[
              { label: "By industry", links: industries },
              { label: "Related", links: [...related, { label: "All services", href: "/services" }] },
              { label: "Answers", links: [...answers, { label: "All answers", href: "/answers" }] },
            ]}
          />
        </Section>

        <Close title="Find out what is holding your site back." body="Tell us about the site. We reply with where we would start." href={start} cta="Start a Project" />
      </Page>
    </>
  );
}
