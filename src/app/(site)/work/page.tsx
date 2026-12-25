import type { Metadata } from "next";
import { WORK_KIND, WORK_KIND_ORDER, work, workOfKind, type WorkKind } from "@/content/work";
import { Close, Crumbs, Optic, Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { plan } from "@/components/optic/cases/parts";
import { ProofSection } from "@/components/proof/Proof";
import { JsonLd } from "@/components/seo/JsonLd";
import { Shelf } from "@/components/optic/cases/Shelf";
import { WorkLines, WorkRoom, staged } from "@/components/work/Rooms";
import { breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/site";
import s from "./page.module.css";

const description =
  "Our own products and internal builds, each checked against its source and local runs, and engagement concepts, every entry labeled by kind and evidence.";

export const metadata: Metadata = pageMetadata({ title: "Work: Own Products, Internal Builds, Concepts", description, path: "/work" });

/* Section headings per kind. */
const HEADING: Record<WorkKind, string> = {
  client: "Client work",
  product: "Own products",
  internal: "Internal build",
  showcase: "Engineering showcases",
  concept: "Engagement concepts",
};

/**
 * /work: the products first and the system behind this website, a scene to
 * each, then the four concepts by the piece each one works with. A kind with
 * nothing published has no heading.
 */
export default function WorkPage() {
  const groups = WORK_KIND_ORDER.map((kind) => ({ kind, items: workOfKind(kind) })).filter((g) => g.items.length);
  const rooms = staged(work);
  const shown = new Set(rooms.map((w) => w.kind));
  const lines = groups.map((g) => ({ ...g, items: g.items.filter((w) => !rooms.includes(w)) })).filter((g) => g.items.length);

  return (
    <Optic>
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Work", path: "/work" }])} />
      <JsonLd data={collectionLd({ name: "Work", description, path: "/work", items: work.map((w) => ({ name: w.title, path: `/work/${w.slug}` })) })} />

      <Room as="header" bleed className={s.open} aria-labelledby="page-title">
        <div className={o.wrap}>
          <Crumbs trail={[{ name: "Home", path: "/" }, { name: "Work", path: "/work" }]} />
          <div className={s.head}>
            <h1 id="page-title" className={o.display}>
              Software we build for ourselves
            </h1>
            <p className={o.lede}>Our own products, the system behind this website, and concepts for systems we would build.</p>
          </div>
        </div>
      </Room>

      {groups
        .filter((g) => shown.has(g.kind))
        .map((g) => (
          <section key={g.kind} aria-labelledby={`work-${g.kind}`}>
            <div className={`${o.wrap} ${s.kind}`} data-kind={g.kind}>
              <h2 id={`work-${g.kind}`} className={o.sub}>
                {HEADING[g.kind]}
              </h2>
              <p className={o.small}>
                {WORK_KIND[g.kind].note}
                {g.kind === "product" && " Every screen was captured on synthetic data."}
              </p>
            </div>
            {rooms
              .filter((w) => w.kind === g.kind)
              .map((w) => (
                <WorkRoom key={w.slug} item={w} />
              ))}
          </section>
        ))}

      <Room ground="porcelain" as="div">
        {lines.map((g) => (
          <section key={g.kind} aria-labelledby={`lines-${g.kind}`}>
            <div className={`${o.wrap} ${s.toldHead}`}>
              <h2 id={`lines-${g.kind}`} className={o.headline}>
                {HEADING[g.kind]}
              </h2>
              <p className={o.lede}>{WORK_KIND[g.kind].note}</p>
            </div>
            {g.kind === "concept" ? (
              <Shelf />
            ) : (
              <div className={o.wrap}>
                <WorkLines items={g.items} />
              </div>
            )}
          </section>
        ))}
        <div className={o.wrap}>
          <p className={`${o.body} ${s.client}`}>Client work appears here only with the client’s approval and results they have verified.</p>
        </div>
      </Room>

      <ProofSection />
      <Close title="Tell us what you need built" lead="A person reads every brief and replies with a first view of the work." href="/start?from=work">
        {plan}
      </Close>
    </Optic>
  );
}
