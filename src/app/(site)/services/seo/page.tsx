import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Console } from "@/components/bench/seo/Console";
import { LiveCheck } from "@/components/bench/seo/LiveCheck";
import { Fit, Queries, Scope } from "@/components/bench/seo/Lower";
import { SeoClose } from "@/components/bench/seo/Close";
import { SITE } from "@/components/bench/seo/model";
import lower from "@/components/bench/seo/lower.module.css";
import check from "@/components/bench/seo/livecheck.module.css";
import { SearchEngineering } from "@/components/decisions/flagship/organic/SearchEngineering";
import { Page } from "@/components/kit/Kit";
import { FilmOpening } from "@/components/optic/FilmOpening";
import { Onward, Optic, Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { JsonLd } from "@/components/seo/JsonLd";
import { DISCIPLINE_NEED } from "@/seo/accents";
import { breadcrumbLd, faqLd, serviceLd } from "@/seo/jsonld";
import { answersForService, combosFor, industryBySlug, resolveRelated, serviceBySlug } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * /services/seo, the SEO benchmark page (docs/creative/VISUAL-SYSTEM.md,
 * docs/handoff/PHASE-II-DIRECTIVE.md §L):
 *   - the hero: our search workspace, open on one site, played as a short
 *     film in three acts (the crawl and its fixes, the results page and its
 *     AI answer, a year of rankings), which the visitor can take over;
 *   - the search engineering instrument, on the film's site, in the
 *     visitor's hands: nine stages over one page graph;
 *   - "Check your own site": the same workspace pointed at the visitor's own
 *     address, running the public read-only audit live (SEO_LIVE_CHECK;
 *     off, it offers the check by way of /start);
 *   - what the work covers, six areas on one sheet, with who it is not for;
 *   - the questions, which can be searched;
 *   - the onward links;
 *   - the close.
 *
 * This static segment takes precedence over [slug] for /services/seo only.
 * It has no children, so /services/seo/<industry> still resolves through
 * services/[slug]/[industry], unchanged.
 *
 * From the registry entry, as before: title, description and canonical; the
 * Service, BreadcrumbList and FAQPage JSON-LD; the FAQs; the industry pages;
 * the related pages and the answers; /start?need=. The console keeps the
 * #demo-aeo anchor that the services index and the capabilities data link to.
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
  const industries = combosFor({ service: p.slug }).map((c) => ({ label: industryBySlug(c.industry)!.name, href: `/services/${c.service}/${c.industry}` }));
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
      <Optic>
        <FilmOpening
          id="seo-title"
          title={["Show up in search", "and in the answer"]}
          lead="We fix what stops search engines reading your site, then build the pages that rank and get quoted in AI answers."
          aside={{ label: "Check your site", href: "#check" }}
          href={start}
        >
          <Console id="demo-aeo" />
        </FilmOpening>

        <Page>
          <SearchEngineering service={SLUG} industry="service" identity={{ mark: SITE.initial, name: SITE.name, color: "#2f45c8" }} />

          <section className={check.section} id="check" aria-labelledby="check-title" data-light="cobalt" data-light-at="right">
            <div className={check.wrap}>
              <div className={check.copy}>
                <h2 id="check-title" className={check.h2}>
                  Check your own site.
                </h2>
                <p className={check.lead}>A real check reads your robots.txt, homepage and sitemap the way a search engine does, and says what it finds, area by area.</p>
                <p className={check.note}>It only reads: nothing on your site changes. Rankings, traffic and AI citations need access we only get with you.</p>
              </div>
              <LiveCheck start={start} />
            </div>
          </section>

          <section className={lower.scope} id="scope" aria-labelledby="scope-title" data-light="silver" data-light-at="left">
            <div className={lower.wrap}>
              <div className={lower.scopeHead}>
                <h2 id="scope-title" className={lower.scopeTitle}>
                  What the work covers
                </h2>
                <p className={lower.scopeLead}>Six areas, taken in the order your site needs them. The workspace above is where we run and report all six.</p>
              </div>
              <div className={lower.sheetStage}>
                <Scope />
              </div>
              <Fit />
            </div>
          </section>
        </Page>

        <Room id="faq" aria-labelledby="faq-title">
          <div className={`${o.wrap} ${o.grid}`}>
            <div className={o.asksTitle}>
              <h2 id="faq-title" className={o.headline}>
                Questions
              </h2>
            </div>
            <div className={o.asks}>
              <Queries faqs={p.faqs} ask={start} />
            </div>
          </div>
        </Room>

        <Room id="more" tight aria-labelledby="more-title" style={{ paddingTop: 0 }}>
          <Onward
            groups={[
              { label: "By industry", links: industries },
              { label: "Related", links: [...related, { label: "All services", href: "/services" }] },
              { label: "Answers", links: [...answers, { label: "All answers", href: "/answers" }] },
            ]}
          />
        </Room>

        <SeoClose href={start} />
      </Optic>
    </>
  );
}
