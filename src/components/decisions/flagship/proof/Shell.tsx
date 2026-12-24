import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { Index, Queries } from "@/components/bench/seo/Lower";
import lower from "@/components/bench/seo/lower.module.css";
import hero from "@/components/bench/seo/hero.module.css";
import { Mark } from "@/components/growth/Mark";
import type { Area } from "@/components/growth/Scope";
import { CloseLight, Page, rise } from "@/components/kit/Kit";
import kit from "@/components/kit/kit.module.css";
import { GlowFrame } from "@/components/premium/Premium";
import pm from "@/components/premium/premium.module.css";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/Button";
import { DISCIPLINE_NEED } from "@/seo/accents";
import { breadcrumbLd, faqLd, serviceLd } from "@/seo/jsonld";
import { answersForService, combosFor, industryBySlug, resolveRelated, serviceBySlug } from "@/seo/registry";
import env from "../../material/environments.module.css";
import s from "./shell.module.css";

/*
 * What the conversion, email and analytics pages share: the way in and the
 * way out. The hero is the page's own film in the signature light; the end is
 * the questions, the onward index and the close. Everything between them is
 * the page's (children): its instrument, and its own account of the work.
 *
 * From the registry entry, word for word: title and description (set by the
 * route), the Service, BreadcrumbList and FAQPage JSON-LD, the FAQs, the
 * industry pages, related pages and answers, and the /start?need= path.
 */
type Props = {
  slug: string;
  title: [string, string];
  lead: string;
  film: ReactNode;
  toolLink: string;
  close: { title: string; lead: string };
  children: ReactNode;
};

const PARTNER = { label: "How to choose the right partner", href: "/guides/how-to-choose-a-marketing-agency" };
const once = (links: { label: string; href: string }[]) => links.filter((l, i) => links.findIndex((m) => m.href === l.href) === i);

export function Shell({ slug, title, lead, film, toolLink, close, children }: Props) {
  const p = serviceBySlug(slug);
  if (!p) notFound();
  const path = `/services/${p.slug}`;
  const start = `/start?need=${DISCIPLINE_NEED[p.discipline]}&from=${encodeURIComponent(path)}`;
  const industries = combosFor({ service: p.slug }).map((c) => ({ label: industryBySlug(c.industry)!.name, href: `/services/${c.service}/${c.industry}` }));
  const related = resolveRelated(p.related, path).map((e) => ({ label: e.title, href: e.path }));
  const answers = answersForService(p.slug).map((a) => ({ label: a.question, href: `/answers/${a.slug}` }));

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
        <section className={`${hero.hero} ${env.dusk} ${s.hero}`} aria-labelledby={`${slug}-title`}>
          <span className={s.light} aria-hidden="true" />
          <div className={hero.wrap}>
            <h1 id={`${slug}-title`} className={hero.h1}>
              <span className={`${pm.rise} ${pm.ink}`} style={rise(0)}>
                {title[0]}
              </span>{" "}
              <span className={`${pm.rise} ${kit.tone} ${s.tone}`} style={rise(1)}>
                {title[1]}
              </span>
            </h1>
            <p className={`${hero.lead} ${pm.rise} ${s.lead}`} style={rise(2)}>
              {lead}
            </p>
            <div className={`${hero.actions} ${pm.rise}`} style={rise(3)}>
              <Button href={start} arrow>
                Start a project
              </Button>
              <a href="#tool" className={hero.link}>
                {toolLink}
              </a>
            </div>
            <div className={hero.product}>
              <GlowFrame className={hero.frame}>{film}</GlowFrame>
            </div>
          </div>
        </section>

        {children}

        <section className={`${lower.faq} ${s.faq}`} id="faq" aria-labelledby="faq-title">
          <div className={`${lower.wrap} ${lower.faqGrid}`}>
            <h2 id="faq-title" className={lower.faqTitle}>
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
            { label: "Related", links: once([...related, PARTNER, { label: "All services", href: "/services" }]) },
            { label: "Answers", links: [...answers, { label: "All answers", href: "/answers" }] },
          ]}
        />

        <section className={lower.close} aria-labelledby="close-title" data-page-close="" data-light="matte">
          <CloseLight />
          <div className={`${lower.wrap} ${lower.closeGrid}`}>
            <div>
              <h2 id="close-title" className={`${lower.closeTitle} ${pm.ink}`}>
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

/** The products an area of the work runs in, by mark and name. */
export function Tools({ area }: { area: Area }) {
  return (
    <span className={s.tools}>
      {area.tools.map((t) => (
        <span key={t.name}>
          <Mark name={t.mark} size={15} label={t.name} />
          <span>{t.name}</span>
        </span>
      ))}
    </span>
  );
}
