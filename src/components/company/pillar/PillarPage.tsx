import Link from "next/link";
import type { ReactNode } from "react";
import { Index, Queries } from "@/components/bench/seo/Lower";
import lowerSeo from "@/components/bench/seo/lower.module.css";
import { Page } from "@/components/kit/Kit";
import { JsonLd } from "@/components/seo/blocks";
import { getWork } from "@/content/work";
import { PILLAR_PAGES, PILLARS, pillar, type PillarId } from "@/content/pillars";
import { breadcrumbLd, faqLd, serviceLd } from "@/seo/jsonld";
import { published, serviceBySlug } from "@/seo/registry";
import { Band, Close, Head, Hero } from "../Kit";
import { Asks, Sheet, Track } from "../Lower";
import s from "./pillar.module.css";

/*
 * /build, /automate, /grow: each pillar's flagship. The hero carries the
 * pillar's own demonstration (passed in by the route: a change shipped, a
 * queue worked, a week of growth read in one place); under it, in order:
 * why the pillar exists, what lives in it (one sheet, linked to the
 * services), how a project runs, what buyers tell us and where we would
 * start, how it meets the other two, the questions and the onward index.
 *
 * Kept from the page this replaces: the title, description and canonical
 * (pillarMetadata, in the route), the Service, BreadcrumbList and FAQPage
 * JSON-LD, every FAQ, the answers, services and further links, and the
 * call to /start?pillar=. Copy lives in src/content/pillars.ts.
 */

const SERVICE_TYPE = { build: "Software engineering", automate: "AI agents and workflow automation", grow: "Growth marketing" } as const;
const START_LABEL = { build: "Start building", automate: "Start automating", grow: "Start growing" } as const;
const TITLE: Record<PillarId, [string, string]> = {
  build: ["Software that holds", "the work together."],
  automate: ["AI that does the work,", "and stops when it should."],
  grow: ["Demand that finds", "the system, and stays."],
};
const CLOSE: Record<PillarId, { title: string; lead: string }> = {
  build: { title: "Tell us what the software has to hold.", lead: "The portal, the tool or the site, and who uses it. We reply with where we would start." },
  automate: { title: "Tell us which work keeps coming back.", lead: "The requests, the copying, the follow-ups. We reply with what we would automate first, and what we would leave to a person." },
  grow: { title: "Tell us where demand is leaking.", lead: "The channels, the tracking and what happens after a lead arrives. We reply with where we would start." },
};

export const pillarPath = (id: PillarId) => `/${id}`;

/** Only link to pages that are live: published services and work, real routes. */
function isLive(href: string) {
  const service = href.match(/^\/services\/([^/#?]+)$/);
  if (service) return !!serviceBySlug(service[1]);
  const work = href.match(/^\/work\/([^/#?]+)$/);
  if (work) return !!getWork(work[1]);
  return true;
}

export function PillarPage({ id, scene }: { id: PillarId; scene: ReactNode }) {
  const p = pillar(id);
  const copy = PILLAR_PAGES[id];
  const path = pillarPath(id);
  const start = { label: START_LABEL[id], href: `/start?pillar=${id}` };
  const others = PILLARS.filter((x) => x.id !== id);
  const services = p.services.filter((x) => isLive(x.href));
  const links = copy.links.filter((x) => isLive(x.href));
  const answers = copy.answers.map((slug) => published.answers.find((a) => a.slug === slug)).filter((a): a is NonNullable<typeof a> => !!a);
  const [whyLead, ...whyRest] = copy.why.body;

  return (
    <>
      <JsonLd data={serviceLd({ name: `${p.name}: ${SERVICE_TYPE[id]}`, description: copy.metaDescription, path, serviceType: SERVICE_TYPE[id] })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: p.name, path }])} />
      <JsonLd data={faqLd(copy.faqs)} />
      <Page>
        <Hero id={`${id}-title`} label={p.name} title={TITLE[id]} lead={p.plain} primary={start} secondary={{ label: "How a project runs", href: "#process" }}>
          {scene}
        </Hero>

        <Band id="why" label="why-title">
          <div className={s.why}>
            <h2 id="why-title" className={s.whyTitle}>
              {copy.why.title[0]} <span>{copy.why.title[1]}</span>
            </h2>
            <p className={s.whyLead}>{whyLead}</p>
            <div className={s.whyRest}>
              {whyRest.map((t) => (
                <p key={t.slice(0, 24)}>{t}</p>
              ))}
            </div>
          </div>
        </Band>

        <Band id="what" label="what-title" light="silver" at="right">
          <Head id="what-title" title={[`What lives in ${p.name}.`, "And the service for each."]} lead="Six kinds of work, and how we do each one. Each service below has its own page." side />
          <Sheet
            columns={["Capability", "What it is", "How we build it"]}
            rows={p.capabilities.map((c) => ({ title: c.name, text: c.detail, more: copy.capabilityNotes[c.name] }))}
          />
          <ul className={s.services} role="list">
            {services.map((x) => (
              <li key={x.href}>
                <Link href={x.href} className={s.service}>
                  <span className={s.serviceName}>{x.label}</span>
                  {copy.serviceNotes[x.href] && <span className={s.serviceNote}>{copy.serviceNotes[x.href]}</span>}
                  <svg className={s.serviceGo} width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <path d="M1 7h11.2M7.6 2.2 12.4 7l-4.8 4.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
              </li>
            ))}
          </ul>
        </Band>

        <Band id="process" label="process-title">
          <Head id="process-title" title={["How a project runs.", "Map, prototype, evaluate, launch, operate."]} />
          <Track steps={copy.process} label={`How a ${p.name} project runs`} />
        </Band>

        <Band id="familiar" label="familiar-title" light="silver" at="left">
          <Head id="familiar-title" title={["If this sounds familiar,", "here’s where we’d start."]} />
          <Asks items={p.questions.map((q, i) => ({ q, a: copy.questionAnswers[i] ?? "" })).filter((x) => x.a)} />
        </Band>

        <Band id="connects" label="connects-title" tight>
          <div className={s.connects}>
            <h2 id="connects-title" className={s.connectsTitle}>
              One system, <span>seen from three sides.</span>
            </h2>
            <ol className={s.ascent} role="list" aria-label="The three pillars">
              {PILLARS.map((x) =>
                x.id === id ? (
                  <li key={x.id} aria-current="page" className={s.pillarOn}>
                    <span className={s.pillarName}>{x.name}</span>
                    <span className={s.pillarPromise}>{x.promise}</span>
                  </li>
                ) : (
                  <li key={x.id}>
                    <Link href={pillarPath(x.id)} className={s.pillarLink}>
                      <span className={s.pillarName}>{x.name}</span>
                      <span className={s.pillarPromise}>{copy.connects[x.id] ?? x.promise}</span>
                      <span className={s.pillarGo}>Explore {x.name}</span>
                    </Link>
                  </li>
                ),
              )}
            </ol>
          </div>
        </Band>

        <section className={lowerSeo.faq} id="faq" aria-labelledby="faq-title">
          <div className={`${lowerSeo.wrap} ${lowerSeo.faqGrid}`}>
            <h2 id="faq-title" className={lowerSeo.faqTitle}>
              What people ask about {p.name}
            </h2>
            <Queries faqs={copy.faqs} ask={start.href} />
          </div>
        </section>

        <Index
          id="more"
          title="Keep reading"
          groups={[
            { label: "Answers", links: [...answers.map((a) => ({ label: a.question, href: `/answers/${a.slug}` })), { label: "All answers", href: "/answers" }] },
            { label: `More on ${p.name}`, links },
            { label: "The other pillars", links: others.map((o) => ({ label: o.name, href: pillarPath(o.id) })) },
          ]}
        />

        <Close title={CLOSE[id].title} lead={CLOSE[id].lead} primary={start} secondary={{ label: "Read the questions first", href: "#faq" }} />
      </Page>
    </>
  );
}
