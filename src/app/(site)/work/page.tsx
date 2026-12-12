import type { Metadata } from "next";
import { WORK_KIND, WORK_KIND_ORDER, work, workName, workOfKind, type WorkKind } from "@/content/work";
import { WorkHero } from "@/components/hubs/WorkHero";
import { CaseStudyPreview } from "@/components/work/CaseStudyPreview";
import { WorkCover } from "@/components/work/Cover";
import { ProjectCTA } from "@/components/home/ProjectCTA";
import { ProofSection } from "@/components/proof/Proof";
import { JsonLd } from "@/components/seo/blocks";
import { Section } from "@/components/ui/Surface";
import { breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/site";
import styles from "./page.module.css";

const description =
  "Our own products and internal builds, each checked against its source and local runs, and engagement concepts, every entry labelled by kind and evidence.";

export const metadata: Metadata = pageMetadata({ title: "Work: Own Products, Internal Builds, Concepts", description, path: "/work" });

/* Section headings per kind, in display order. */
const HEADING: Record<string, string> = {
  client: "Client work",
  product: "Own products",
  internal: "Internal builds",
  showcase: "Engineering showcases",
  concept: "Engagement concepts",
};

/* Built work wears a solid tag, a concept a dashed one. */
const look = (k: WorkKind) => (k === "concept" ? "concept" : k === "client" ? "client" : "built") as "built" | "concept" | "client";

export default function WorkPage() {
  const groups = WORK_KIND_ORDER.map((kind) => ({ kind, items: workOfKind(kind) })).filter((g) => g.items.length);

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Work", path: "/work" }])} />
      <JsonLd data={collectionLd({ name: "Work", description, path: "/work", items: work.map((w) => ({ name: w.title, path: `/work/${w.slug}` })) })} />
      <WorkHero
        crumbs={[{ name: "Work", path: "/work" }]}
        title={["What we build,", "labelled honestly."]}
        lead="Our own products and internal builds, and concepts for the systems we build for recurring types of company, across software, AI automation and growth. Every entry says what kind it is, where it stands and how it was checked. Client work is published here only with the client’s approval and results they have verified."
        entries={groups.flatMap((g) => g.items).map((w, i) => ({
          slug: w.slug,
          no: String(i + 1).padStart(2, "0"),
          name: workName(w),
          archetype: w.archetype,
          label: WORK_KIND[w.kind].label,
          look: look(w.kind),
          disciplines: w.disciplines,
          duration: w.duration,
        }))}
        legend={[...new Set<WorkKind>([...work.map((w) => w.kind), "client"])].map((k) => ({ label: WORK_KIND[k].label, look: look(k), note: WORK_KIND[k].note }))}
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
                <CaseStudyPreview key={item.slug} item={item} index={i} layout="feature" media={item.shots?.length ? <WorkCover item={item} /> : undefined} />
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
