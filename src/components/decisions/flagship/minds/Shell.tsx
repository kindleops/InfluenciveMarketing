import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { startHref } from "@/components/bench/eng/ServiceBench";
import hero from "@/components/bench/eng/hero.module.css";
import lower from "@/components/bench/eng/lower.module.css";
import { Index, Queries } from "@/components/bench/seo/Lower";
import seoLower from "@/components/bench/seo/lower.module.css";
import { CloseLight, Page, rise } from "@/components/kit/Kit";
import kit from "@/components/kit/kit.module.css";
import { GlowFrame } from "@/components/premium/Premium";
import pm from "@/components/premium/premium.module.css";
import { JsonLd } from "@/components/seo/blocks";
import { Button } from "@/components/ui/Button";
import { WORK_KIND, workForService, workName } from "@/content/work";
import { breadcrumbLd, faqLd, serviceLd } from "@/seo/jsonld";
import { answersForService, combosFor, industryBySlug, resolveRelated, serviceBySlug } from "@/seo/registry";
import env from "../../material/environments.module.css";
import s from "./shell.module.css";

/*
 * What the agent, custom AI, web app and workflow pages share: the way in and
 * the way out. The hero is the page's own film (#demo) in the signature
 * light; the end is the questions, the onward index and the close. Everything
 * between them is the page's (children): its instrument, and its own account
 * of the work.
 *
 * From the registry entry, word for word: the Service, BreadcrumbList and
 * FAQPage JSON-LD (title and description are set by the route), the FAQs, the
 * industry pages, our own work, related pages and answers, and the
 * /start?need= path.
 */
type Props = {
  slug: string;
  h1: [string, string];
  lead: string;
  aside: { label: string; href: string };
  demo: ReactNode;
  /** Which way the hero's light falls. */
  light?: "right" | "left" | "high" | "low";
  close: { title: string; lead: string };
  children: ReactNode;
};

export function Shell({ slug, h1, lead, aside, demo, light = "right", close, children }: Props) {
  const p = serviceBySlug(slug);
  if (!p) notFound();
  const path = `/services/${p.slug}`;
  const start = startHref(slug);
  const industries = combosFor({ service: slug }).map((c) => ({ label: industryBySlug(c.industry)!.name, href: `/services/${c.service}/${c.industry}` }));
  const related = resolveRelated(p.related, path).map((e) => ({ label: e.title, href: e.path }));
  const seen = new Set(related.map((r) => r.href));
  const answers = answersForService(slug)
    .map((a) => ({ label: a.question, href: `/answers/${a.slug}` }))
    .filter((a) => !seen.has(a.href));
  const work = workForService(slug).map((w) => ({ label: `${workName(w)} (${WORK_KIND[w.kind].label.toLowerCase()})`, href: `/work/${w.slug}` }));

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
        <section className={`${hero.hero} ${env.dusk} ${s.hero}`} aria-labelledby="bench-title" data-light-from={light}>
          <span className={s.light} aria-hidden="true" />
          <div className={hero.wrap}>
            <h1 id="bench-title" className={hero.h1}>
              <span className={`${pm.rise} ${pm.ink}`} style={rise(0)}>
                {h1[0]}
              </span>{" "}
              <span className={`${pm.rise} ${kit.tone} ${s.tone}`} style={rise(1)}>
                {h1[1]}
              </span>
            </h1>
            <p className={`${hero.lead} ${pm.rise} ${s.lead}`} style={rise(2)}>
              {lead}
            </p>
            <div className={`${hero.actions} ${pm.rise}`} style={rise(3)}>
              <Button href={start} arrow>
                Start a project
              </Button>
              <a href={aside.href} className={hero.link}>
                {aside.label}
              </a>
            </div>
            <div className={hero.product}>
              <GlowFrame className={hero.frame}>{demo}</GlowFrame>
            </div>
          </div>
        </section>

        {children}

        <section className={`${seoLower.faq} ${s.faq}`} id="faq" aria-labelledby="faq-title">
          <div className={`${seoLower.wrap} ${seoLower.faqGrid}`}>
            <h2 id="faq-title" className={seoLower.faqTitle}>
              Questions
            </h2>
            <div className={s.ask}>
              <Queries faqs={p.faqs} ask={start} />
            </div>
          </div>
        </section>

        <Index
          id="more"
          title="Keep reading"
          groups={[
            { label: "By industry", links: industries },
            { label: "Our work", links: work },
            { label: "Related", links: [...related, { label: "All services", href: "/services" }] },
            { label: "Answers", links: [...answers, { label: "All answers", href: "/answers" }] },
          ]}
        />

        <section className={lower.close} aria-labelledby="close-title" data-page-close="" data-light="matte">
          <CloseLight />
          <div className={`${lower.wrap} ${lower.closeGrid}`}>
            <div>
              <h2 id="close-title" className={`${lower.title} ${pm.ink}`}>
                {close.title}
              </h2>
              <p className={lower.closeLead}>{close.lead}</p>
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
