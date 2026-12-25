import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ALTERNATIVE_DEMOS } from "@/components/decisions/defs/compare";
import { Checklist } from "@/components/decisions/page/Checklist";
import { Hero } from "@/components/decisions/page/Hero";
import { Asks, Block, Passage, Rows, Table, unstopped } from "@/components/decisions/page/Lower";
import { Page } from "@/components/decisions/page/Page";
import lower from "@/components/decisions/page/lower.module.css";
import { Stage } from "@/components/decisions/stage/Stage";
import { Close } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { decisionStill } from "@/components/optic/stills";
import { JsonLd } from "@/components/seo/JsonLd";
import { articleLd, breadcrumbLd } from "@/seo/jsonld";
import { published, resolveRelated } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * Alternatives (/alternatives/<slug>): what else a company could do instead
 * of one familiar route, with each route's trade-offs.
 *
 *   1. The opening, and a short film of the work covered another way
 *      (components/decisions/defs/compare). No business is named.
 *   2. What you'd be replacing, beside the usual reasons to change.
 *   3. Every realistic route, with what it suits and what it costs.
 *   4. How to decide, as steps to tick off; questions; the close.
 *
 * Kept from the page this replaces: metadata and canonical, the Article,
 * BreadcrumbList and FAQPage JSON-LD, every reason, route, trade-off,
 * decision step and FAQ, and the related links.
 */

/** What the film shows, where the title is one sentence and gives it no name. */
const FILM: Record<string, string> = {
  "in-house-marketing-team": "A year of marketing work, and who covers it",
  "traditional-marketing-agency": "Last year’s agency work, handed out again",
};

type Props = { params: Promise<{ slug: string }> };
const get = (slug: string) => published.alternatives.find((p) => p.slug === slug);

export function generateStaticParams() {
  return published.alternatives.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = get((await params).slug);
  if (!p) return {};
  return pageMetadata({ title: p.metaTitle, description: p.metaDescription, path: `/alternatives/${p.slug}` });
}

export default async function AlternativesPage({ params }: Props) {
  const p = get((await params).slug);
  if (!p) notFound();
  const demo = ALTERNATIVE_DEMOS[p.slug];
  if (!demo) throw new Error(`No demonstration for /alternatives/${p.slug}`);
  const path = `/alternatives/${p.slug}`;
  const trail = [
    { name: "Alternatives", path: "/alternatives" },
    { name: p.name, path },
  ];
  const start = `/start?need=unsure&from=${path}`;
  const related = resolveRelated(p.related, path);

  return (
    <>
      <JsonLd data={articleLd({ title: p.metaTitle, description: p.metaDescription, path, published: p.updated, updated: p.updated })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, ...trail])} />
      <Page>
        <Hero crumbs={trail} title={p.hero.title} lead={p.hero.lead} primary={{ label: "Compare the routes", href: "#options" }} secondary={{ label: "How to decide", href: "#decide" }} photo={decisionStill("alternatives", p.slug)} film={FILM[p.slug]}>
          <Stage id="demo" scenes={demo.scenes} label={demo.label} />
        </Hero>

        <Block id="replacing" ground="porcelain" title={unstopped(p.replacing.heading)}>
          <div className={lower.lists}>
            <Passage text={p.replacing.body} />
            <div>
              <h3 className={o.title}>Why people look elsewhere</h3>
              <Rows items={p.reasons} />
            </div>
          </div>
        </Block>

        <Block id="options" ground="void" title="Every realistic route, with its trade-offs">
          <Table columns={[{ name: "Best for" }, { name: "Trade-offs" }]} rows={p.options.map((r) => ({ name: r.name, cells: [r.bestFor, r.tradeoffs] }))} stack />
        </Block>

        <Block id="decide" ground="porcelain" beside title="How to choose between them">
          <Checklist items={p.howToDecide} storageKey={`alternatives:${p.slug}`} label="Work through these first" done="done" />
        </Block>

        <Asks
          ground="void"
          faqs={p.faqs}
          groups={[
            { label: "Other alternatives", links: published.alternatives.filter((x) => x.slug !== p.slug).map((x) => ({ label: x.name, href: `/alternatives/${x.slug}` })) },
            { label: "Related", links: related.map((e) => ({ label: e.title, href: e.path })) },
          ]}
        />

        <Close title="Not sure which route fits?" lead="Tell us what you have today and what isn’t working. We’ll tell you which route we’d take in your position, even when it isn’t us." href={start} action="Get a straight answer" />
      </Page>
    </>
  );
}
