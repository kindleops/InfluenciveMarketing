import type { Metadata } from "next";
import { WORK_KIND, WORK_KIND_ORDER, work, workCounts, workOfKind } from "@/content/work";
import { PageHero } from "@/components/layout/PageHero";
import { CaseStudyPreview } from "@/components/work/CaseStudyPreview";
import { WorkLedger } from "@/components/work/WorkLedger";
import { ProjectCTA } from "@/components/home/ProjectCTA";
import { ProofSection } from "@/components/proof/Proof";
import { JsonLd } from "@/components/seo/blocks";
import { Section } from "@/components/ui/Surface";
import { breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/site";
import styles from "./page.module.css";

const description =
  "Software, automation and growth systems we build: internal builds you can verify from source and engagement concepts, each labelled by kind and evidence.";

export const metadata: Metadata = pageMetadata({ title: "Work: Internal Builds and Concepts", description, path: "/work" });

/* Section headings per kind, in display order. */
const HEADING: Record<string, string> = {
  client: "Client work",
  product: "Products",
  internal: "Internal builds",
  concept: "Engagement concepts",
};

export default function WorkPage() {
  const groups = WORK_KIND_ORDER.map((kind) => ({ kind, items: workOfKind(kind) })).filter((g) => g.items.length);
  const counts = workCounts();

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Work", path: "/work" }])} />
      <JsonLd data={collectionLd({ name: "Work", description, path: "/work", items: work.map((w) => ({ name: w.title, path: `/work/${w.slug}` })) })} />
      <PageHero
        eyebrow="Work"
        visual={<WorkLedger />}
        title={["What we build,", <em key="a" className="t-accent">labelled honestly.</em>]}
        lead="Our own builds, and concepts for the systems we build for recurring types of company, across software, AI automation and growth. Every entry says what kind it is and what supports it. Client work is published here only with the client’s approval and results they have verified."
        meta={[
          ...counts.map((c) => ({ label: WORK_KIND[c.kind].plural, value: c.count })),
          { label: "Every claim", value: "Names its evidence" },
        ]}
      />

      {groups.map((g) => {
        const id = `work-${g.kind}`;
        return (
          <Section key={g.kind} tone="dark" labelledBy={id} spacing="tight">
            <div className={styles.groupHead}>
              <h2 id={id} className={styles.groupTitle}>
                {HEADING[g.kind]} <span className={styles.count}>{String(g.items.length).padStart(2, "0")}</span>
              </h2>
              <p className={styles.note} data-reveal="fade">
                {WORK_KIND[g.kind].note}
              </p>
            </div>
            <div className={styles.list}>
              {g.items.map((item, i) => (
                <CaseStudyPreview key={item.slug} item={item} index={i} layout="feature" />
              ))}
            </div>
          </Section>
        );
      })}

      <ProofSection />
      <ProjectCTA />
    </>
  );
}
