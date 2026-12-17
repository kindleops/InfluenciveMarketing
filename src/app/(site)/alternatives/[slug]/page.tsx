import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ALTERNATIVE_DEMOS } from "@/components/decisions/defs/compare";
import { Hero, firstSentence } from "@/components/decisions/page/Hero";
import { Checklist, Routes } from "@/components/decisions/page/Interactive";
import { Block, Editorial, Questions, Scorecard } from "@/components/decisions/page/Lower";
import lower from "@/components/decisions/page/lower.module.css";
import { Stage } from "@/components/decisions/stage/Stage";
import { Close, Page } from "@/components/kit/Kit";
import { JsonLd } from "@/components/seo/blocks";
import { articleLd, breadcrumbLd } from "@/seo/jsonld";
import { published, resolveRelated } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * Alternatives (/alternatives/<slug>): what else a company could do instead
 * of one familiar route, with each route's trade-offs.
 *
 *   1. The hero, and a short film of the work covered another way
 *      (components/decisions/defs/compare). No business is named.
 *   2. What you'd be replacing, beside the usual reasons to change.
 *   3. Every realistic route, master and detail, on paper.
 *   4. How to decide, as a checklist; questions; the close.
 *
 * Kept from the page this replaces: metadata and canonical, the Article,
 * BreadcrumbList and FAQPage JSON-LD, every reason, route, trade-off,
 * decision question and FAQ, and the related links.
 */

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
  const [first, ...more] = p.replacing.body;
  const line = firstSentence(first);

  return (
    <>
      <JsonLd data={articleLd({ title: p.metaTitle, description: p.metaDescription, path, published: p.updated, updated: p.updated })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, ...trail])} />
      <Page>
        <Hero crumbs={trail} title={p.hero.title} lead={firstSentence(p.hero.lead)} primary={{ label: "Compare the routes", href: "#options" }} secondary={{ label: "How to decide", href: "#decide" }}>
          <Stage id="demo" scenes={demo.scenes} label={demo.label} />
        </Hero>

        <Block id="replacing" title={p.replacing.heading}>
          <div className={lower.angle}>
            <Editorial line={line} body={[first.slice(line.length).trim(), ...more].filter(Boolean)} />
            <Scorecard title="Why people look elsewhere" items={p.reasons} />
          </div>
        </Block>

        <Block id="options" paper title={<>Every realistic route, <em>with its trade-offs.</em></>}>
          <Routes routes={p.options} label="The routes" />
        </Block>

        <Block id="decide" title={<>How to choose <em>between them.</em></>}>
          <Checklist items={p.howToDecide} storageKey={`alternatives:${p.slug}`} label="Questions to answer" done="answered" />
        </Block>

        <Questions
          faqs={p.faqs}
          groups={[
            { label: "Other alternatives", links: published.alternatives.filter((x) => x.slug !== p.slug).map((x) => ({ label: x.name, href: `/alternatives/${x.slug}` })) },
            { label: "Related", links: related.map((e) => ({ label: e.title, href: e.path })) },
          ]}
        />

        <Close title="Not sure which route fits?" body="Tell us what you have today and what isn’t working. We’ll tell you which route we’d take in your position, even when it isn’t us." href={start} cta="Get a straight answer" />
      </Page>
    </>
  );
}
