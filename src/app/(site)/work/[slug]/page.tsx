import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import { WORK_KIND, WORK_KIND_ORDER, WORK_STAGE, getWork, work, workName, workOfKind, type WorkItem } from "@/content/work";
import { published } from "@/seo/registry";
import { CaseFileHero } from "@/components/hubs/CaseFileHero";
import { WorkVisual } from "@/components/work/WorkVisual";
import { ShowcaseBody } from "@/components/work/ShowcaseBody";
import { ProjectCTA } from "@/components/home/ProjectCTA";
import { Quote } from "@/components/proof/Proof";
import { JsonLd } from "@/components/seo/JsonLd";
import { Section } from "@/components/ui/Surface";
import { breadcrumbLd, organization } from "@/seo/jsonld";
import { abs, pageMetadata } from "@/seo/site";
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
  const meta = pageMetadata({ title: workName(item), description: item.metaDescription ?? item.summary, path: `/work/${item.slug}` });
  const cover = item.shots?.find((x) => x.form !== "mobile");
  if (!cover) return meta;
  const images = [{ url: cover.src, width: 1600, height: 1000, alt: cover.alt }];
  return { ...meta, openGraph: { ...meta.openGraph, images }, twitter: { ...meta.twitter, images: [cover.src] } };
}

/**
 * Structured data for own products and internal systems: what the software
 * is and where it stands, with its screenshots. No ratings, offers or prices.
 */
function softwareLd(item: WorkItem) {
  const path = `/work/${item.slug}`;
  const shots = (item.shots ?? []).map((x) => abs(x.src));
  const status = item.stageLabel ?? (item.stage ? WORK_STAGE[item.stage] : undefined);
  const base = {
    "@context": "https://schema.org",
    name: workName(item),
    description: item.metaDescription ?? item.summary,
    url: abs(path),
    creator: organization,
    ...(status ? { creativeWorkStatus: status } : {}),
    ...(item.disciplines.length ? { keywords: item.disciplines.join(", ") } : {}),
  };
  if (!shots.length) return { ...base, "@type": "CreativeWork", about: item.archetype };
  return {
    ...base,
    "@type": item.slug === "agntei" ? "SoftwareApplication" : "WebApplication",
    applicationCategory: "BusinessApplication",
    image: shots[0],
    screenshot: shots,
  };
}

/** A long challenge reads as one large sentence, then the rest at body size. */
function splitLead(text: string): [string, string] {
  if (text.length < 220) return [text, ""];
  const i = text.search(/(?<=[.!?])\s/);
  return i < 0 ? [text, ""] : [text.slice(0, i), text.slice(i + 1)];
}

/** A section's heading, at the top of its left column: the number, then the words. */
function SectionHead({ id, no, children }: { id: string; no: string; children: ReactNode }) {
  return (
    <div className={styles.head} data-reveal="fade">
      <span className={styles.headNo} aria-hidden="true">
        ({no})
      </span>
      <h2 id={id} className={styles.headTitle}>
        {children}
      </h2>
    </div>
  );
}

export default async function WorkDetail({ params }: Props) {
  const item = getWork((await params).slug);
  if (!item) notFound();

  /* The catalogue's order, so a file's number matches its row on /work
     and "next" walks the catalogue as it is listed. */
  const order = WORK_KIND_ORDER.flatMap((k) => workOfKind(k));
  const next = order[(order.indexOf(item) + 1) % order.length];
  const showcase = !!item.capabilities?.length;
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
      {showcase && <JsonLd data={softwareLd(item)} />}
      <CaseFileHero
        crumbs={[
          { name: "Work", path: "/work" },
          { name: workName(item), path },
        ]}
        no={String(order.indexOf(item) + 1).padStart(2, "0")}
        total={String(order.length).padStart(2, "0")}
        title={workName(item)}
        lead={item.summary}
        kind={kind.label}
        kindNote={kind.tag.split(" · ")[1]}
        accent={item.accent}
        fields={[
          { label: "Kind", value: kind.label, w: 1 },
          ...(item.duration ? [{ label: "Timeline", value: item.duration, w: 1.3 }] : []),
          { label: item.kind === "concept" ? "For" : "What", value: item.archetype, w: 2 },
          { label: "System", value: item.engagement, w: 2.4 },
          { label: "Disciplines", value: item.disciplines.join(" · "), w: 1.7 },
          ...(item.stage ? [{ label: "Stage", value: item.stageLabel ?? WORK_STAGE[item.stage], w: 1 }] : []),
        ]}
        primary={{ label: "Start a project", href: "/start" }}
        secondary={{ label: "All work", href: "/work" }}
      />

      {showcase ? (
        <ShowcaseBody item={item} related={related} />
      ) : (
        <>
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
              <SectionHead id="challenge-title" no={idx()}>
                {item.kind === "internal" || item.kind === "product" ? "Why we built it" : "The challenge"}
              </SectionHead>
              <div className={styles.opening}>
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
              <SectionHead id="approach-title" no={idx()}>
                {item.kind === "concept" ? "The approach we would take" : "The approach"}
              </SectionHead>
              <ol className={styles.steps} role="list" data-stagger="" data-count={item.approach.length}>
                {item.approach.map((a, k) => (
                  <li key={a.step}>
                    <span className={styles.stepIdx}>{String(k + 1).padStart(2, "0")}</span>
                    <h3 className={styles.stepName}>{a.step}</h3>
                    <p className={styles.stepDetail}>{a.detail}</p>
                  </li>
                ))}
              </ol>
            </div>
          </Section>

          <Section tone="dark" labelledBy="system-title">
            <div className={styles.editorial}>
              <SectionHead id="system-title" no={idx()}>
                {item.kind === "concept" ? "The system we would build" : "The system built"}
              </SectionHead>
              <div className={styles.system}>
                {item.system.map((s, k) => (
                  <div key={s.name} className={styles.component} data-reveal="up" style={{ "--reveal-delay": `${(k % 2) * 80}ms` } as CSSProperties}>
                    <h3 className={styles.componentName}>{s.name}</h3>
                    <p className={styles.componentDetail}>{s.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </Section>

          <Section tone="lit" labelledBy="measure-title">
            <div className={styles.editorial}>
              <SectionHead id="measure-title" no={idx()}>
                {results.length ? "Results" : kind.measure}
              </SectionHead>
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
                <div className={styles.opening}>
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
                <SectionHead id="evidence-title" no={idx()}>
                  What supports this
                </SectionHead>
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
                <SectionHead id="shots-title" no={idx()}>
                  The software, running
                </SectionHead>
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
                <SectionHead id="services-title" no={idx()}>
                  The services it demonstrates
                </SectionHead>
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

        </>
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
