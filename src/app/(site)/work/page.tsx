import type { Metadata } from "next";
import { WORK_KIND, WORK_KIND_ORDER, work, workName, workOfKind } from "@/content/work";
import { Page } from "@/components/kit/Kit";
import { Band, Close, Head, Hero } from "@/components/company/Kit";
import { CatalogScene, type CatalogEntry } from "@/components/company/work/CatalogScene";
import { Entries } from "@/components/company/work/Entries";
import { ProofSection } from "@/components/proof/Proof";
import { JsonLd } from "@/components/seo/blocks";
import { breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/site";

const description =
  "Our own products and internal builds, each checked against its source and local runs, and engagement concepts, every entry labeled by kind and evidence.";

export const metadata: Metadata = pageMetadata({ title: "Work: Own Products, Internal Builds, Concepts", description, path: "/work" });

/* Section headings per kind, in display order. */
const HEADING: Record<string, string> = {
  client: "Client work",
  product: "Own products",
  internal: "Internal builds",
  showcase: "Engineering showcases",
  concept: "Engagement concepts",
};

/** /work: the catalog as a window, then every entry by kind. */
export default function WorkPage() {
  const groups = WORK_KIND_ORDER.map((kind) => ({ kind, items: workOfKind(kind) })).filter((g) => g.items.length);
  const entries: CatalogEntry[] = groups
    .flatMap((g) => g.items)
    .map((w) => ({
      slug: w.slug,
      name: workName(w),
      kind: WORK_KIND[w.kind].label,
      look: w.kind === "concept" ? "concept" : "built",
      stage: w.kind === "concept" ? "No client named" : w.duration,
      archetype: w.archetype,
      parts: w.system.slice(0, 5).map((x) => x.name),
      measures: w.signals,
      measuresLabel: w.kind === "concept" ? "Would measure" : "Checked",
      shot: w.shots?.find((x) => x.form !== "mobile"),
    }));

  return (
    <Page>
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Work", path: "/work" }])} />
      <JsonLd data={collectionLd({ name: "Work", description, path: "/work", items: work.map((w) => ({ name: w.title, path: `/work/${w.slug}` })) })} />
      <Hero
        id="work-title"
        crumbs={[{ name: "Work", path: "/work" }]}
        label="Work"
        title={["What we build,", "labeled honestly."]}
        lead="Our own products and internal builds, and concepts for the systems we build for recurring types of company, across software, AI automation and growth. Every entry says what kind it is, where it stands and how it was checked. Client work is published here only with the client’s approval and results they have verified."
        primary={{ label: "Start a project", href: "/start" }}
        secondary={{ label: "Every entry", href: `#work-${groups[0]?.kind ?? "product"}` }}
      >
        <CatalogScene entries={entries} />
      </Hero>

      {groups.map((g, i) => {
        const id = `work-${g.kind}`;
        return (
          <Band key={g.kind} id={`group-${g.kind}`} label={id} tight={i > 0}>
            <Head id={id} title={`${HEADING[g.kind]} · ${String(g.items.length).padStart(2, "0")}`} lead={WORK_KIND[g.kind].note} side />
            <Entries items={g.items} />
          </Band>
        );
      })}

      <ProofSection />
      <Close
        title="Have something worth building?"
        lead="Tell us what you are building or trying to change: six short questions, plus optional detail."
        primary={{ label: "Start a project", href: "/start" }}
        secondary={{ label: "Plan it with the Project Architect", href: "/architect" }}
      />
    </Page>
  );
}
