import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { Index, Queries } from "@/components/bench/seo/Lower";
import lower from "@/components/bench/seo/lower.module.css";
import hero from "@/components/bench/seo/hero.module.css";
import { CloseLight, Page, rise } from "@/components/kit/Kit";
import kit from "@/components/kit/kit.module.css";
import { Backdrop, GlowFrame } from "@/components/premium/Premium";
import pm from "@/components/premium/premium.module.css";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/Button";
import { DISCIPLINE_NEED } from "@/seo/accents";
import { breadcrumbLd, faqLd, serviceLd } from "@/seo/jsonld";
import { answersForService, combosFor, industryBySlug, resolveRelated, serviceBySlug } from "@/seo/registry";
import { Scope, type Area } from "./Scope";
import s from "./page.module.css";

/*
 * The growth service pages (paid media, local SEO, CRO, marketing
 * analytics, email), built to the SEO benchmark's standard
 * (docs/creative/VISUAL-SYSTEM.md, PHASE-II-DIRECTIVE §L and §M). One
 * shape, a definition per page, a different product in every part of it:
 *
 *   - the hero: the headline and the way in, then the page's film, the
 *     client's real tools with the work happening in them;
 *   - the page's own instrument, a working tool on the visitor's numbers;
 *   - what the work covers, on one sheet, with the tools each area runs
 *     in, and who it is not for;
 *   - the questions as a searchable console, the onward index, the close.
 *
 * From the registry entry, as the shared template had them: title,
 * description and canonical; the Service, BreadcrumbList and FAQPage
 * JSON-LD; the FAQs; the industry pages, related pages and answers;
 * /start?need=. The trail is in the BreadcrumbList markup only, as on the
 * other benchmark pages.
 */

export type GrowthDef = {
  slug: string;
  /** The two-tone headline: white, then gray. */
  title: [string, string];
  lead: string;
  film: ReactNode;
  /** The in-page link beside "Start a project", to the instrument. */
  toolLink: string;
  /** A second, larger instrument of its own, between the film and the tool. */
  feature?: ReactNode;
  /** "wide": the question above the instrument, which takes the full width. */
  tool: { title: string; lead: string; note?: string; node: ReactNode; layout?: "wide" };
  /**
   * Each page lays its sheet out its own way: "cards" a grid led by the
   * platforms, "split" the heading and the fit list beside a list, "pipeline"
   * the stages in order from left to right, "spine" the areas either side of
   * one line, as a flow is drawn; the default is the benchmark's table.
   */
  scope: { title: string; lead: string; areas: Area[]; layout?: "cards" | "split" | "pipeline" | "spine" };
  notFor: ReactNode[];
  close: { title: string; lead: string };
  /** Extra onward reading, kept from the page this replaces. */
  reading?: { label: string; href: string }[];
};

const PARTNER = { label: "How to choose the right partner", href: "/guides/how-to-choose-a-marketing-agency" };
const dedupe = (links: { label: string; href: string }[]) => links.filter((l, i) => links.findIndex((m) => m.href === l.href) === i);

export function GrowthPage({ def }: { def: GrowthDef }) {
  const p = serviceBySlug(def.slug);
  if (!p) notFound();
  const path = `/services/${p.slug}`;
  const start = `/start?need=${DISCIPLINE_NEED[p.discipline]}&from=${encodeURIComponent(path)}`;
  const linked = resolveRelated(p.related, path);
  const industries = combosFor({ service: p.slug }).map((c) => ({ label: industryBySlug(c.industry)!.name, href: `/services/${c.service}/${c.industry}` }));
  const related = linked.map((e) => ({ label: e.title, href: e.path }));
  const answers = answersForService(p.slug).map((a) => ({ label: a.question, href: `/answers/${a.slug}` }));
  const titleId = `${p.slug}-title`;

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
        <section className={hero.hero} aria-labelledby={titleId} data-light="silver">
          <Backdrop />
          <div className={hero.wrap}>
            <h1 id={titleId} className={hero.h1}>
              <span className={`${pm.rise} ${pm.ink}`} style={rise(0)}>
                {def.title[0]}
              </span>{" "}
              <span className={`${pm.rise} ${kit.tone}`} style={rise(1)}>
                {def.title[1]}
              </span>
            </h1>
            <p className={`${hero.lead} ${pm.rise}`} style={rise(2)}>
              {def.lead}
            </p>
            <div className={`${hero.actions} ${pm.rise}`} style={rise(3)}>
              <Button href={start} arrow>
                Start a project
              </Button>
              <a href="#tool" className={hero.link}>
                {def.toolLink}
              </a>
            </div>
            <div className={hero.product}>
              <GlowFrame className={hero.frame}>{def.film}</GlowFrame>
            </div>
          </div>
        </section>

        {def.feature}

        <section className={s.toolSection} data-layout={def.tool.layout} id="tool" aria-labelledby="tool-title" data-light="cobalt" data-light-at="right">
          <div className={s.toolWrap}>
            <div className={s.toolCopy}>
              <h2 id="tool-title" className={s.h2}>
                {def.tool.title}
              </h2>
              <p className={s.lead}>{def.tool.lead}</p>
              {def.tool.note && <p className={s.note}>{def.tool.note}</p>}
            </div>
            {def.tool.node}
          </div>
        </section>

        <section className={s.scope} data-layout={def.scope.layout} id="scope" aria-labelledby="scope-title" data-light="silver" data-light-at="left">
          <div className={s.wrap}>
            <div className={s.scopeHead}>
              <h2 id="scope-title" className={s.h2}>
                {def.scope.title}
              </h2>
              <p className={s.scopeLead}>{def.scope.lead}</p>
            </div>
            <Scope areas={def.scope.areas} />
            <div className={s.fit}>
              <h3 className={s.fitTitle}>Not the right fit if you want</h3>
              <ul className={s.fitList} role="list">
                {def.notFor.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className={lower.faq} id="faq" aria-labelledby="faq-title">
          <div className={`${lower.wrap} ${lower.faqGrid}`}>
            <h2 id="faq-title" className={lower.faqTitle}>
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
            { label: "Related", links: dedupe([...related, ...(def.reading ?? []), PARTNER, { label: "All services", href: "/services" }]) },
            { label: "Answers", links: [...answers, { label: "All answers", href: "/answers" }] },
          ]}
        />

        <section className={lower.close} aria-labelledby="close-title" data-page-close="" data-light="matte">
          <CloseLight />
          <div className={`${lower.wrap} ${lower.closeGrid}`}>
            <div>
              <h2 id="close-title" className={`${lower.closeTitle} ${pm.ink}`}>
                {def.close.title}
              </h2>
              <p className={lower.closeLead}>{def.close.lead}</p>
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
