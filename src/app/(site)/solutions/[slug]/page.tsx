import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SOLUTION_DEMOS } from "@/components/decisions/defs/solutions";
import { Checklist } from "@/components/decisions/page/Checklist";
import { Hero } from "@/components/decisions/page/Hero";
import { Asks, Block, Lists, Passage, Steps } from "@/components/decisions/page/Lower";
import { Page } from "@/components/decisions/page/Page";
import lower from "@/components/decisions/page/lower.module.css";
import { Stage } from "@/components/decisions/stage/Stage";
import { Close } from "@/components/optic/Optic";
import { decisionStill } from "@/components/optic/stills";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbLd, serviceLd } from "@/seo/jsonld";
import { published, resolveRelated } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * A solution (/solutions/<slug>): one outcome a company is after.
 *
 *   1. The opening: the outcome, and the work as a short film in the tools
 *      it happens in, set at a fictional business
 *      (components/decisions/defs/solutions).
 *   2. The outcome, beside the signs a reader can tick.
 *   3. The plan, every step open.
 *   4. What is delivered and what is tracked; questions; the close.
 *
 * Kept from the page this replaces: metadata and canonical, the Service,
 * BreadcrumbList and FAQPage JSON-LD, the outcome, every sign, plan step,
 * deliverable, measure and FAQ, and the related links.
 */

/** What the film shows, where the title is one sentence and gives it no name. */
const FILM: Record<string, string> = {
  "go-to-market-strategy": "Positioning, the launch plan and the first results",
  rebrand: "An insurer’s identity, its words and the rollout",
  "website-redesign": "Every page counted before the new ones are built",
};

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
        <Hero crumbs={trail} title={p.hero.title} lead={p.hero.lead} primary={{ label: "Start a project", href: start }} secondary={{ label: "See the plan", href: "#plan" }} photo={decisionStill("solution", p.slug)} film={FILM[p.slug]}>
          <Stage id="demo" scenes={demo.scenes} identity={demo.identity} label={demo.label} />
        </Hero>

        <Block id="outcome" ground="porcelain" title="What changes when it&rsquo;s done">
          <div className={lower.lists}>
            <Passage text={[p.outcome]} />
            <Checklist items={p.signs} storageKey={`solution-signs:${p.slug}`} label="Signs you need this" done="apply to you" />
          </div>
        </Block>

        <Block id="plan" ground="void" beside title="How we get from here to there">
          <Steps steps={p.plan} />
        </Block>

        <Block id="deliverables" ground="porcelain" title="What you get, and what we track">
          <Lists
            lists={[
              { title: "Deliverables", items: p.deliverables },
              { title: "Measures", items: p.measures },
            ]}
          />
        </Block>

        <Asks
          ground="void"
          faqs={p.faqs}
          groups={[
            { label: "Solutions", links: published.solutions.filter((x) => x.slug !== p.slug).map((x) => ({ label: x.name, href: `/solutions/${x.slug}` })) },
            { label: "Related", links: related.map((e) => ({ label: e.title, href: e.path })) },
          ]}
        />

        <Close title="Tell us what’s in the way." lead="A person reads every brief and replies with a view on where to start, before anyone talks scope." href={start} />
      </Page>
    </>
  );
}
