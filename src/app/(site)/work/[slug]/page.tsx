import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { WORK_KIND, WORK_STAGE, getWork, work, workName } from "@/content/work";
import { published } from "@/seo/registry";
import { PageHero } from "@/components/layout/PageHero";
import { WorkVisual, workPlates } from "@/components/work/WorkVisual";
import { ProjectCTA } from "@/components/home/ProjectCTA";
import { Quote } from "@/components/proof/Proof";
import { JsonLd } from "@/components/seo/blocks";
import { Eyebrow } from "@/components/ui/Typography";
import { Section } from "@/components/ui/Surface";
import { breadcrumbLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/site";
import styles from "./page.module.css";

type Props = { params: Promise<{ slug: string }> };

/* Only published, complete entries get a route; anything else is a 404,
   never rendered on demand. */
export const dynamicParams = false;

export function generateStaticParams() {
  return work.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = getWork((await params).slug);
  if (!item) return {};
  return pageMetadata({ title: workName(item), description: item.metaDescription ?? item.summary, path: `/work/${item.slug}` });
}

/** A long challenge reads as one large sentence, then the rest at body size. */
function splitLead(text: string): [string, string] {
  if (text.length < 220) return [text, ""];
  const i = text.search(/(?<=[.!?])\s/);
  return i < 0 ? [text, ""] : [text.slice(0, i), text.slice(i + 1)];
}

export default async function WorkDetail({ params }: Props) {
  const item = getWork((await params).slug);
  if (!item) notFound();

  const i = work.findIndex((w) => w.slug === item.slug);
  const next = work[(i + 1) % work.length];
  const related = (item.services ?? []).map((slug) => published.services.find((p) => p.slug === slug)).filter((p): p is NonNullable<typeof p> => !!p);
  const kind = WORK_KIND[item.kind];
  const results = item.kind === "client" && item.approval.approved ? item.results : [];
  const [lead, rest] = splitLead(item.challenge);
  const path = `/work/${item.slug}`;
  let n = 0;
  const idx = () => String(++n).padStart(2, "0");

  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Work", path: "/work" },
          { name: workName(item), path },
        ])}
      />
      <PageHero
        eyebrow={kind.tag}
        accent={item.accent}
        plate={workPlates[item.visual]}
        crumbs={[
          { name: "Work", path: "/work" },
          { name: workName(item), path },
        ]}
        title={[workName(item)]}
        lead={item.summary}
        meta={[
          { label: item.kind === "concept" ? "For" : "What", value: item.archetype },
          { label: "System", value: item.engagement },
          { label: "Timeline", value: item.duration },
          ...(item.stage ? [{ label: "Stage", value: WORK_STAGE[item.stage] }] : []),
        ]}
      />

      <div className={`container ${styles.mediaWrap}`}>
        <div className={`glass ${styles.media}`} data-level="3" data-pointer-light="" data-reveal="scale" data-card="">
          <div className={styles.mediaInner}>
            <WorkVisual kind={item.visual} accent={item.accent} />
          </div>
        </div>
        <ul className={styles.disciplines} role="list" aria-label="Disciplines">
          {item.disciplines.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
        <p className={styles.kindNote}>
          <b>{kind.label}.</b> {kind.note}
        </p>
      </div>

      <Section tone="dark" labelledBy="challenge-title">
        <div className={styles.editorial}>
          <Eyebrow index={idx()}>
            <span id="challenge-title">{item.kind === "internal" || item.kind === "product" ? "Why we built it" : "The challenge"}</span>
          </Eyebrow>
          <div>
            <p className={styles.statement} data-reveal="up">
              {lead}
            </p>
            {rest && (
              <p className={styles.statementRest} data-reveal="up">
                {rest}
              </p>
            )}
          </div>
        </div>
      </Section>

      <Section tone="raised" labelledBy="approach-title">
        <div className={styles.editorial}>
          <Eyebrow index={idx()}>
            <span id="approach-title">{item.kind === "concept" ? "The approach we would take" : "The approach"}</span>
          </Eyebrow>
          <ol className={styles.steps} role="list" data-stagger="">
            {item.approach.map((a, k) => (
              <li key={a.step}>
                <span className={styles.stepIdx}>{String(k + 1).padStart(2, "0")}</span>
                <p className={styles.stepName}>{a.step}</p>
                <p className={styles.stepDetail}>{a.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section tone="dark" labelledBy="system-title">
        <div className={styles.editorial}>
          <Eyebrow index={idx()}>
            <span id="system-title">{item.kind === "concept" ? "The system we would build" : "The system built"}</span>
          </Eyebrow>
          <div className={styles.system}>
            {item.system.map((s, k) => (
              <div key={s.name} className={styles.component} data-reveal="up" style={{ "--reveal-delay": `${(k % 2) * 80}ms` } as CSSProperties}>
                <p className={styles.componentName}>{s.name}</p>
                <p className={styles.componentDetail}>{s.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section tone="lit" labelledBy="measure-title">
        <div className={styles.editorial}>
          <Eyebrow index={idx()}>
            <span id="measure-title">{results.length ? "Results" : kind.measure}</span>
          </Eyebrow>
          {results.length ? (
            <dl className={styles.results}>
              {results.map((r) => (
                <div key={r.label} data-reveal="up">
                  <dt>{r.label}</dt>
                  <dd>{r.value}</dd>
                  {r.context && <p>{r.context}</p>}
                  <p>Verified: {r.source}</p>
                </div>
              ))}
            </dl>
          ) : (
            <div>
              <p className={styles.measureLead} data-reveal="up">
                {item.kind === "concept"
                  ? "Each signal would be baselined before work begins and reported against throughout, so the system is judged on what it changes, not what it delivers."
                  : "These are checks that run against the system itself. They are about whether it works as described, not about traffic, rankings or revenue."}
              </p>
              <ol className={styles.signals} role="list" data-stagger="">
                {item.signals.map((s, k) => (
                  <li key={s}>
                    <span>{String(k + 1).padStart(2, "0")}</span>
                    {s}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
        {item.kind === "client" && item.testimonial && (
          <div className={styles.quote}>
            <Quote t={{ ...item.testimonial, company: item.client }} />
          </div>
        )}
      </Section>

      {item.evidence.length > 0 && (
        <Section tone="dark" labelledBy="evidence-title">
          <div className={styles.editorial}>
            <Eyebrow index={idx()}>
              <span id="evidence-title">What supports this</span>
            </Eyebrow>
            <ul className={styles.evidence} role="list">
              {item.evidence.map((e) => (
                <li key={e.claim} data-reveal="up">
                  <p className={styles.evClaim}>{e.claim}</p>
                  <p className={styles.evSupport}>{e.support}</p>
                  {e.ref && <code className={styles.evRef}>{e.ref}</code>}
                </li>
              ))}
            </ul>
          </div>
        </Section>
      )}

      {item.shots && item.shots.length > 0 && (
        <Section tone="dark" labelledBy="shots-title">
          <div className={styles.editorial}>
            <Eyebrow index={idx()}>
              <span id="shots-title">The software, running</span>
            </Eyebrow>
            <p className={styles.shotsNote}>Captured from local runs on synthetic data. No customer, financial or personal records appear.</p>
            <div className={styles.shots}>
              {item.shots.map((x) => (
                <figure key={x.src} className={styles.shot}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- static, pre-sized screenshots */}
                  <img src={x.src} alt={x.alt} loading="lazy" decoding="async" width={1440} height={900} />
                  <figcaption>{x.caption}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </Section>
      )}

      {related.length > 0 && (
        <Section tone="dark" labelledBy="services-title">
          <div className={styles.editorial}>
            <Eyebrow index={idx()}>
              <span id="services-title">The services it demonstrates</span>
            </Eyebrow>
            <ul className={styles.related} role="list">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={`/services/${r.slug}`}>{r.name}</Link>
                </li>
              ))}
            </ul>
          </div>
        </Section>
      )}

      {next && next.slug !== item.slug && (
        <section className={styles.next} aria-label="Next">
          <Link href={`/work/${next.slug}`} className={styles.nextLink} data-cursor="Next">
            <span className="container">
              <span className={styles.nextLabel}>Next · {WORK_KIND[next.kind].label}</span>
              <span className={styles.nextTitle}>
                {workName(next)}
                <svg width="48" height="48" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="M1 7h11.2M7.6 2.2 12.4 7l-4.8 4.8" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className={styles.nextMeta}>{next.engagement}</span>
            </span>
          </Link>
        </section>
      )}

      <ProjectCTA />
    </>
  );
}
