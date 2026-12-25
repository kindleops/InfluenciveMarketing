import type { Metadata } from "next";
import Link from "next/link";
import { ProjectCTA } from "@/components/home/ProjectCTA";
import { Bento, Chapter, Convert, FaqList, PillLinks, Process, QuestionsChapter, Statement } from "@/components/landing/Landing";
import { SectionDock } from "@/components/landing/SectionDock";
import { curly } from "@/components/reading/typeset";
import { JsonLd } from "@/components/seo/JsonLd";
import { Arrow } from "@/components/ui/Button";
import { getWork } from "@/content/work";
import { PILLAR_PAGES, PILLARS, pillar, type PillarId } from "@/content/pillars";
import { breadcrumbLd, serviceLd } from "@/seo/jsonld";
import { published, serviceBySlug } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";
import { PillarHero } from "./PillarHero";
import s from "./PillarPage.module.css";

/*
 * One page per pillar — /build, /automate, /grow — all composed from the
 * landing kit so they sit in the same world as the service pages. The copy
 * lives in src/content/pillars.ts (PILLARS for the short fields the homepage
 * also reads, PILLAR_PAGES for the long form). Nothing here claims a past
 * client or a result.
 */

const TONE = { build: "blue", automate: "violet", grow: "teal" } as const;
const SERVICE_TYPE = { build: "Software engineering", automate: "AI agents and workflow automation", grow: "Growth marketing" } as const;
const START_LABEL = { build: "Start building", automate: "Start automating", grow: "Start growing" } as const;

export const pillarPath = (id: PillarId) => `/${id}`;

export function pillarMetadata(id: PillarId): Metadata {
  const copy = PILLAR_PAGES[id];
  return pageMetadata({ title: copy.metaTitle, description: copy.metaDescription, path: pillarPath(id) });
}

/** Only link to pages that are live: published services and work, real routes. */
function isLive(href: string) {
  const service = href.match(/^\/services\/([^/#?]+)$/);
  if (service) return !!serviceBySlug(service[1]);
  const work = href.match(/^\/work\/([^/#?]+)$/);
  if (work) return !!getWork(work[1]);
  return true;
}

export function PillarPage({ id }: { id: PillarId }) {
  const p = pillar(id);
  const copy = PILLAR_PAGES[id];
  const path = pillarPath(id);
  const tone = TONE[id];
  const start = { label: START_LABEL[id], href: `/start?pillar=${id}` };
  const trail = [{ name: p.name, path }];
  const others = PILLARS.filter((x) => x.id !== id);
  const services = p.services.filter((x) => isLive(x.href));
  const links = copy.links.filter((x) => isLive(x.href));
  const answers = copy.answers.map((slug) => published.answers.find((a) => a.slug === slug)).filter((a): a is NonNullable<typeof a> => !!a);

  return (
    <>
      <JsonLd data={serviceLd({ name: `${p.name}: ${SERVICE_TYPE[id]}`, description: copy.metaDescription, path, serviceType: SERVICE_TYPE[id] })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, ...trail])} />

      <PillarHero
        data={{
          id,
          path,
          name: p.name,
          promise: p.promise,
          lead: p.plain,
          primary: start,
          secondary: { label: "How a project runs", href: "#process" },
        }}
      />

      <Chapter id="why" title={copy.why.title}>
        <Statement body={copy.why.body} />
      </Chapter>

      <Chapter id="what" title={`What ${p.name} covers`} light tone={tone}>
        <Bento items={p.capabilities.map((c) => ({ title: c.name, detail: [c.detail, copy.capabilityNotes[c.name]].filter(Boolean).join(" ") }))} />
      </Chapter>

      <Chapter id="process" title="How a project runs">
        <Process items={copy.process} />
      </Chapter>

      <Chapter id="services" title={`${p.name} services, and when to choose each`} light tone={tone}>
        <ul className={s.services} role="list">
          {services.map((x) => (
            <li key={x.href}>
              <Link href={x.href} className={s.service}>
                <span className={s.serviceName}>{x.label}</span>
                {copy.serviceNotes[x.href] && <span className={s.serviceNote}>{copy.serviceNotes[x.href]}</span>}
                <Arrow />
              </Link>
            </li>
          ))}
        </ul>
      </Chapter>

      <Chapter id="brought" title="If this sounds familiar, here’s where we’d start">
        <ul className={s.brought} role="list">
          {p.questions.map((q, i) => (
            <li key={q}>
              <h3 className={s.quote}>“{curly(q)}”</h3>
              {copy.questionAnswers[i] && <p className={s.answer}>{curly(copy.questionAnswers[i])}</p>}
            </li>
          ))}
        </ul>
      </Chapter>

      <Chapter id="connects" title={`How ${p.name} works with ${others.map((o) => o.name).join(" and ")}`} light tone={tone}>
        <ul className={s.connects} role="list">
          {others.map((o) =>
            copy.connects[o.id] ? (
              <li key={o.id}>
                <h3 className={s.other}>
                  <Link href={pillarPath(o.id)}>{o.name}</Link>
                </h3>
                <p className={s.promise}>{o.promise}</p>
                <p className={s.answer}>{curly(copy.connects[o.id]!)}</p>
              </li>
            ) : null,
          )}
        </ul>
      </Chapter>

      <Convert stepAside
        tone={tone}
        title={[`Start with ${p.name}.`, "Or start with the problem."]}
        text={`Tell us what is slowing the business down. If ${p.name} is the right place to begin, we’ll say so, and if another pillar comes first, we’ll say that too.`}
        primary={start}
        secondary={{ label: "Read the questions first", href: "#faq" }}
      />

      <QuestionsChapter items={answers} title="Answers worth reading first" />

      {links.length > 0 && (
        <Chapter id="further" title="Where to go next">
          <PillLinks label={`More on ${p.name}`} items={links} />
        </Chapter>
      )}

      <FaqList faqs={copy.faqs} title={`What people ask about ${p.name}`} />
      <ProjectCTA />

      <SectionDock
        items={[
          { id: "what", label: "What" },
          { id: "process", label: "Process" },
          { id: "services", label: "Services" },
          { id: "connects", label: "Connects" },
          { id: "faq", label: "FAQ" },
        ]}
        cta={start}
      />
    </>
  );
}
