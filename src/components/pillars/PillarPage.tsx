import { Ascent } from "@/components/brand/Ascent";
import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ProjectCTA } from "@/components/home/ProjectCTA";
import { Bento, Chapter, Convert, FaqList, LandingHero, PillLinks, Process, QuestionsChapter, Statement } from "@/components/landing/Landing";
import { SectionDock } from "@/components/landing/SectionDock";
import { JsonLd } from "@/components/seo/blocks";
import { Arrow } from "@/components/ui/Button";
import { getWork } from "@/content/work";
import { PILLAR_PAGES, PILLARS, pillar, type PillarId } from "@/content/pillars";
import { breadcrumbLd, serviceLd } from "@/seo/jsonld";
import { published, serviceBySlug } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";
import { PillarVisual } from "./PillarVisual";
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
const pad = (n: number) => String(n).padStart(2, "0");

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

      <LandingHero
        crumbs={trail}
        eyebrow={copy.eyebrow}
        tone={tone}
        title={[`${p.name}.`, p.promise]}
        lead={p.plain}
        primary={start}
        secondary={{ label: "How a project runs", href: "#process" }}
        facts={[
          { label: "Step", value: `${pad(p.step + 1)} of ${pad(PILLARS.length)}` },
          { label: "Works with", value: others.map((o) => o.name).join(" · ") },
        ]}
        visual={
          <div className={s.heroStage} data-pillar={id}>
            {/* The motif, with this pillar's plane lit. */}
            <div className={s.motif} aria-hidden="true">
              <Ascent variant="pillar" active={p.step} />
            </div>
            <PillarVisual id={id} />
          </div>
        }
      />

      <Chapter id="why" eyebrow={`Why ${p.name.toLowerCase()}`} title={copy.why.title}>
        <Statement body={copy.why.body} />
      </Chapter>

      <Chapter id="what" eyebrow="What we build" title={["What lives in", `${p.name}.`]} light tone={tone}>
        <Bento items={p.capabilities.map((c) => ({ title: c.name, detail: [c.detail, copy.capabilityNotes[c.name]].filter(Boolean).join(" ") }))} />
      </Chapter>

      <Chapter id="process" eyebrow="How a project runs" title={["Map, prototype, evaluate,", "launch, operate."]}>
        <Process items={copy.process} />
      </Chapter>

      <Chapter id="services" eyebrow="Services" title={[`${p.name} services,`, "and when to choose each."]} light tone={tone}>
        <ul className={s.services} role="list">
          {services.map((x, i) => (
            <li key={x.href} data-reveal="up" style={{ "--reveal-delay": `${(i % 3) * 70}ms` } as CSSProperties}>
              <Link href={x.href} className={`glass ${s.service}`} data-level="2" data-liquid="" data-interactive="true" data-pointer-light="">
                <span className={s.serviceIdx}>{pad(i + 1)}</span>
                <span className={s.serviceName}>{x.label}</span>
                {copy.serviceNotes[x.href] && <span className={s.serviceNote}>{copy.serviceNotes[x.href]}</span>}
                <span className={s.go}>
                  Open the service <Arrow />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Chapter>

      <Chapter id="brought" eyebrow="Questions buyers bring" title={["If this sounds familiar,", "here’s where we’d start."]}>
        <ol className={s.brought} role="list">
          {p.questions.map((q, i) => (
            <li key={q} className={`glass ${s.ask}`} data-level="2" data-liquid="" data-reveal="up" style={{ "--reveal-delay": `${i * 80}ms` } as CSSProperties}>
              <p className={s.askQuote}>“{q}”</p>
              {copy.questionAnswers[i] && (
                <div className={s.askAnswer}>
                  <p className={s.askLabel}>Where we’d start</p>
                  <p>{copy.questionAnswers[i]}</p>
                </div>
              )}
            </li>
          ))}
        </ol>
      </Chapter>

      <Chapter
        id="connects"
        eyebrow="One ascent"
        title={["How it connects", "to the other two."]}
        lead="Build, Automate and Grow are one system seen from three sides. Each makes the others work better, and each exposes the others’ gaps."
        light
        tone={tone}
      >
        <ol className={s.ascent} role="list" aria-label="The three pillars">
          {PILLARS.map((x) => (
            <li key={x.id} className={s.step} data-current={x.id === id || undefined} data-pillar={x.id} style={{ "--step": x.step } as CSSProperties}>
              <span className={s.stepIdx}>{pad(x.step + 1)}</span>
              {x.id === id ? (
                <span className={s.stepName} aria-current="page">
                  {x.name}
                </span>
              ) : (
                <Link href={pillarPath(x.id)} className={s.stepName}>
                  {x.name}
                </Link>
              )}
              <span className={s.stepPromise}>{x.promise}</span>
            </li>
          ))}
        </ol>
        <div className={s.links2}>
          {others.map((o) =>
            copy.connects[o.id] ? (
              <article key={o.id} className={`glass ${s.link}`} data-level="2" data-liquid="" data-pillar={o.id} data-reveal="up">
                <p className={s.linkPair}>
                  {p.name} <span aria-hidden="true">↔</span>
                  <span className="sr-only">and</span> {o.name}
                </p>
                <p className={s.linkText}>{copy.connects[o.id]}</p>
                <Link href={pillarPath(o.id)} className={s.go}>
                  Explore {o.name} <Arrow />
                </Link>
              </article>
            ) : null,
          )}
        </div>
      </Chapter>

      <Convert
        tone={tone}
        title={[`Start with ${p.name}.`, "Or start with the problem."]}
        text={`Tell us what is slowing the business down. If ${p.name} is the right place to begin, we’ll say so, and if another pillar comes first, we’ll say that too.`}
        primary={start}
        secondary={{ label: "Read the questions first", href: "#faq" }}
      />

      <QuestionsChapter items={answers} title={["Answers worth", "reading first."]} />

      {links.length > 0 && (
        <Chapter id="further" eyebrow="Further" title={["Where to", "go next."]}>
          <PillLinks label={`More on ${p.name}`} items={links} />
        </Chapter>
      )}

      <FaqList faqs={copy.faqs} title={[`What people ask`, `about ${p.name}.`]} />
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
