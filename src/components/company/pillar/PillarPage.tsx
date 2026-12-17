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
import { Bench, BenchNote } from "../Bench";
import { Asks } from "../Lower";
import s from "./pillar.module.css";

/*
 * /build, /automate, /grow: each pillar's flagship. The hero carries the
 * pillar's own demonstration (passed in by the route: a change shipped, a
 * queue worked, a week of growth read in one place); under it, in each
 * pillar's own order: why it exists and what lives in it (a bench to choose
 * from, linked to the services), what buyers tell us and where we would
 * start, how it meets the other two, then the questions and the onward index.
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

/* Each pillar's lower run in its own order, so the three read as three pages. */
const ORDER: Record<PillarId, ("what" | "familiar" | "connects")[]> = {
  build: ["what", "familiar", "connects"],
  automate: ["familiar", "what", "connects"],
  grow: ["what", "connects", "familiar"],
};
const FAMILIAR: Record<PillarId, [string, string]> = {
  build: ["If this sounds familiar,", "here’s where we’d start."],
  automate: ["The work that keeps", "coming back."],
  grow: ["What buyers tell us,", "and where we’d start."],
};

const firstSentence = (t: string) => t.match(/^.*?[.!?](?=\s|$)(?:\s.*?[.!?](?=\s|$))?/)?.[0] ?? t;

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
  const whyLead = copy.why.body[0] ?? "";

  return (
    <>
      <JsonLd data={serviceLd({ name: `${p.name}: ${SERVICE_TYPE[id]}`, description: copy.metaDescription, path, serviceType: SERVICE_TYPE[id] })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: p.name, path }])} />
      <JsonLd data={faqLd(copy.faqs)} />
      <Page>
        <Hero id={`${id}-title`} label={p.name} title={TITLE[id]} lead={p.plain} primary={start} secondary={{ label: `What lives in ${p.name}`, href: "#what" }}>
          {scene}
        </Hero>

        {ORDER[id].map((part) => {
          if (part === "what")
            return (
              <Band key="what" id="what" label="what-title" light="silver" at={id === "grow" ? "left" : "right"}>
                <Head id="what-title" title={copy.why.title} lead={whyLead} side={id !== "grow"} />
                <Bench
                  label={`What lives in ${p.name}`}
                  flip={id === "automate"}
                  items={p.capabilities.map((c) => ({
                    key: c.name,
                    name: c.name,
                    panel: (
                      <>
                        <h3>{c.name}</h3>
                        <p>{c.detail}</p>
                        {copy.capabilityNotes[c.name] && <BenchNote label="How we build it.">{copy.capabilityNotes[c.name]}</BenchNote>}
                      </>
                    ),
                  }))}
                />
                <nav className={s.services} aria-label={`${p.name} services`}>
                  <p className={s.servicesLabel}>Each has its own page:</p>
                  <ul role="list">
                    {services.map((x) => (
                      <li key={x.href}>
                        <Link href={x.href}>{x.label}</Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              </Band>
            );
          if (part === "familiar")
            return (
              <Band key="familiar" id="familiar" label="familiar-title" light={id === "automate" ? "silver" : undefined} at="left" tight={id !== "automate"}>
                <Head id="familiar-title" title={FAMILIAR[id]} />
                <Asks items={p.questions.map((q, i) => ({ q, a: copy.questionAnswers[i] ?? "" })).filter((x) => x.a)} />
              </Band>
            );
          return (
            <Band key="connects" id="connects" label="connects-title" tight>
              <div className={s.connects}>
                <h2 id="connects-title" className={s.connectsTitle}>
                  One system, <span>seen from three sides.</span>
                </h2>
                <ul className={s.others} role="list">
                  {others.map((x) => (
                    <li key={x.id}>
                      <Link href={pillarPath(x.id)} className={s.other}>
                        <span className={s.otherName}>
                          {x.name}
                          <svg width="16" height="16" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                            <path d="M1 7h11.2M7.6 2.2 12.4 7l-4.8 4.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </span>
                        <span className={s.otherText}>{firstSentence(copy.connects[x.id] ?? x.promise)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </Band>
          );
        })}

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
