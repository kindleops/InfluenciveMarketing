import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SOLUTION_DEMOS } from "@/components/decisions/defs/solutions";
import { Hero, firstSentence } from "@/components/decisions/page/Hero";
import { Checklist, Plan } from "@/components/decisions/page/Interactive";
import { Block, Editorial, Pair, Questions } from "@/components/decisions/page/Lower";
import lower from "@/components/decisions/page/lower.module.css";
import { Stage } from "@/components/decisions/stage/Stage";
import { Close, Page } from "@/components/kit/Kit";
import { JsonLd } from "@/components/seo/blocks";
import { breadcrumbLd, serviceLd } from "@/seo/jsonld";
import { published, resolveRelated } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * A solution (/solutions/<slug>): one outcome a company is after.
 *
 *   1. The hero: the outcome in two tones, and the work as a short film in
 *      the tools it happens in, set at a fictional business
 *      (components/decisions/defs/solutions).
 *   2. The outcome in one line, beside the signs a reader can tick.
 *   3. The plan, step by step, on paper.
 *   4. What is delivered and what is tracked; questions; the close.
 *
 * Kept from the page this replaces: metadata and canonical, the Service,
 * BreadcrumbList and FAQPage JSON-LD, the outcome, every sign, plan step,
 * deliverable, measure and FAQ, and the related links.
 */

type Props = { params: Promise<{ slug: string }> };
const get = (slug: string) => published.solutions.find((p) => p.slug === slug);

export function generateStaticParams() {
  return published.solutions.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = get((await params).slug);
  if (!p) return {};
  return pageMetadata({ title: p.metaTitle, description: p.metaDescription, path: `/solutions/${p.slug}` });
}

export default async function SolutionLanding({ params }: Props) {
  const p = get((await params).slug);
  if (!p) notFound();
  const demo = SOLUTION_DEMOS[p.slug];
  if (!demo) throw new Error(`No demonstration for /solutions/${p.slug}`);
  const path = `/solutions/${p.slug}`;
  const trail = [
    { name: "Solutions", path: "/solutions" },
    { name: p.name, path },
  ];
  const start = `/start?from=${path}`;
  const related = resolveRelated(p.related, path);

  return (
    <>
      <JsonLd data={serviceLd({ name: p.name, description: p.metaDescription, path, serviceType: p.name })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, ...trail])} />
      <Page>
        <Hero crumbs={trail} title={p.hero.title} lead={firstSentence(p.hero.lead)} primary={{ label: "Start a project", href: start }} secondary={{ label: "See the plan", href: "#plan" }}>
          <Stage id="demo" scenes={demo.scenes} identity={demo.identity} label={demo.label} />
        </Hero>

        <Block id="outcome" title={<>What changes <em>when it&rsquo;s done.</em></>}>
          <div className={lower.angle}>
            <Editorial line={p.outcome} body={[p.hero.lead.slice(firstSentence(p.hero.lead).length).trim()].filter(Boolean)} />
            <Checklist items={p.signs} storageKey={`solution-signs:${p.slug}`} label="Signs you need this" done="apply to you" />
          </div>
        </Block>

        <Block id="plan" paper title={<>How we get <em>from here to there.</em></>}>
          <Plan steps={p.plan} label="The plan" />
        </Block>

        <Block id="deliverables" title={<>What you get, <em>and what we track.</em></>}>
          <Pair a={{ title: "Deliverables", items: p.deliverables }} b={{ title: "Measures", items: p.measures }} />
        </Block>

        <Questions
          faqs={p.faqs}
          groups={[
            { label: "Solutions", links: published.solutions.filter((x) => x.slug !== p.slug).map((x) => ({ label: x.name, href: `/solutions/${x.slug}` })) },
            { label: "Related", links: related.map((e) => ({ label: e.title, href: e.path })) },
          ]}
        />

        <Close title="Tell us what’s in the way." body="Someone senior reads every brief and replies with a view on where to start, before anyone talks scope." href={start} />
      </Page>
    </>
  );
}
