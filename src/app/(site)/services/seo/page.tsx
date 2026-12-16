import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SearchDemo } from "@/components/bench/seo/SearchDemo";
import { CLIENT } from "@/components/bench/seo/model";
import hero from "@/components/bench/seo/hero.module.css";
import { Close, Disclosure, Faq, Onward, Outcomes, Page, Section, Steps } from "@/components/kit/Kit";
import { JsonLd } from "@/components/seo/blocks";
import { Button } from "@/components/ui/Button";
import { DISCIPLINE_NEED } from "@/seo/accents";
import { breadcrumbLd, faqLd, serviceLd } from "@/seo/jsonld";
import { answersForService, combosFor, industryBySlug, resolveRelated, serviceBySlug } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * /services/seo, the SEO benchmark page (docs/creative/VISUAL-SYSTEM.md):
 * a hero whose demonstration is a search results page, then the page kit.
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

const OUTCOMES = [
  {
    title: "A site search engines can read",
    body: "Every page that should rank can be crawled, indexed and understood. We find what is in the way and fix it in order of impact.",
  },
  {
    title: "Pages that answer the question",
    body: "Content planned from what your buyers search for, written with your experts, and structured so results pages and AI answers can quote it.",
  },
  {
    title: "Reporting tied to revenue",
    body: "Organic performance read against leads and sales, section by section, so you can see which work paid for itself and where to invest next.",
  },
];

const HOW = [
  {
    when: "Fixed scope",
    title: "Audit",
    body: "We crawl the site, read your search data and rank what is holding it back. You get a short plan in priority order.",
  },
  {
    when: "Every month",
    title: "Build",
    body: "Fixes and new pages ship in waves, in your CMS or alongside your developers. Each release is noted so its effect can be read later.",
  },
  {
    when: "Every quarter",
    title: "Review",
    body: "We report what moved, what did not and why, then extend what works. The minimum term is six months.",
  },
];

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
        <section className={hero.hero} aria-labelledby="seo-title">
          <div className={hero.wrap}>
            <div className={hero.copy}>
              <h1 id="seo-title" className={hero.h1}>
                Show up in search. <span>And in the answer.</span>
              </h1>
              <p className={hero.lead}>We fix what stops search engines reading your site, put clear answers on your pages, and earn the mentions that get you cited.</p>
              <div className={hero.actions}>
                <Button href={start} arrow>
                  Start a project
                </Button>
                <a href="#how" className={hero.link}>
                  How it runs
                </a>
              </div>
            </div>
            <div className={hero.product}>
              <SearchDemo id="demo-aeo" />
              <div className={hero.note}>
                <Disclosure>Example data. {CLIENT} is a fictional company.</Disclosure>
              </div>
            </div>
          </div>
        </section>

        <Section id="outcomes" title="What you get">
          <Outcomes items={OUTCOMES} />
        </Section>

        <Section id="how" title="How an engagement runs" lead="A retainer that starts with a fixed-scope audit.">
          <Steps items={HOW} />
        </Section>

        <Section id="faq" title="Questions">
          <Faq faqs={p.faqs} />
        </Section>

        <Section id="more" title="Keep reading">
          {industries.length > 0 && (
            <div className={hero.group}>
              <h3 className={hero.groupTitle}>By industry</h3>
              <Onward links={industries} />
            </div>
          )}
          <div className={hero.group}>
            <h3 className={hero.groupTitle}>Related</h3>
            <Onward links={[...related, { label: "All services", href: "/services" }, { label: "Plan it with the Project Architect", href: "/architect" }]} />
          </div>
          <div className={hero.group}>
            <h3 className={hero.groupTitle}>Answers</h3>
            <Onward links={[...answers, { label: "All answers", href: "/answers" }]} />
          </div>
        </Section>

        <Close title="Find out what is holding your site back." body="Tell us about the site and what you want it to earn. We reply with where we would start." href={start} />
      </Page>
    </>
  );
}
