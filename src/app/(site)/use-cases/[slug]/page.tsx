import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { USE_CASE_DEMOS } from "@/components/decisions/defs/use-cases";
import { Checklist } from "@/components/decisions/page/Checklist";
import { Hero } from "@/components/decisions/page/Hero";
import { Asks, Block, Lists, Passage, unstopped } from "@/components/decisions/page/Lower";
import { Page } from "@/components/decisions/page/Page";
import { Stage } from "@/components/decisions/stage/Stage";
import { Close } from "@/components/optic/Optic";
import { decisionStill } from "@/components/optic/stills";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbLd, serviceLd } from "@/seo/jsonld";
import { published, resolveRelated } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * A use case (/use-cases/<slug>): a moment a company is in.
 *
 *   1. The opening: the moment, and the work as a short film set at a
 *      fictional business in that moment (components/decisions/defs/use-cases).
 *   2. The situation.
 *   3. The common mistakes and our plan, side by side.
 *   4. The checklist; questions; the close.
 *
 * Kept from the page this replaces: metadata and canonical, the Service,
 * BreadcrumbList and FAQPage JSON-LD, the situation, every risk, plan step,
 * checklist item and FAQ, and the related links. Plan titles that open
 * with a timing ("Weeks 1–4: ...") show without it: the order carries the
 * sequence, and a timeline is not something this page commits to.
 */

/** What the film shows, where the title is one sentence and gives it no name. */
const FILM: Record<string, string> = {
  "in-house-team-support": "Who covers what, and a runbook the team keeps",
};

type Props = { params: Promise<{ slug: string }> };
const get = (slug: string) => published.useCases.find((p) => p.slug === slug);

export function generateStaticParams() {
  return published.useCases.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = get((await params).slug);
  if (!p) return {};
  return pageMetadata({ title: p.metaTitle, description: p.metaDescription, path: `/use-cases/${p.slug}` });
}

const untimed = (t: string) => t.replace(/^(weeks?\s+[\d–-]+|next quarter|throughout):\s*/i, "").replace(/^./, (c) => c.toUpperCase());

export default async function UseCaseLanding({ params }: Props) {
  const p = get((await params).slug);
  if (!p) notFound();
  const demo = USE_CASE_DEMOS[p.slug];
  if (!demo) throw new Error(`No demonstration for /use-cases/${p.slug}`);
  const path = `/use-cases/${p.slug}`;
  const trail = [
    { name: "Use cases", path: "/use-cases" },
    { name: p.name, path },
  ];
  const start = `/start?from=${path}`;
  const related = resolveRelated(p.related, path);

  return (
    <>
      <JsonLd data={serviceLd({ name: p.name, description: p.metaDescription, path, serviceType: p.name })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, ...trail])} />
      <Page hour="daybreak">
        <Hero crumbs={trail} title={p.hero.title} lead={p.hero.lead} primary={{ label: "Start a project", href: start }} secondary={{ label: "The checklist", href: "#checklist" }} photo={decisionStill("case", p.slug)} film={FILM[p.slug]}>
          <Stage id="demo" scenes={demo.scenes} identity={demo.identity} label={demo.label} />
        </Hero>

        <Block id="situation" ground="porcelain" beside title={unstopped(p.situation.heading)}>
          <Passage text={p.situation.body} />
        </Block>

        <Block id="plan" ground="void" title="Common mistakes, and our plan">
          <Lists
            lists={[
              { title: "What goes wrong", items: p.risks },
              { title: "How we’d run it", items: p.plan.map((x) => ({ ...x, title: untimed(x.title) })) },
            ]}
          />
        </Block>

        <Block id="checklist" ground="porcelain" title="What done looks like">
          <Checklist items={p.checklist} storageKey={`use-case:${p.slug}`} done="done" wide />
        </Block>

        <Asks
          ground="void"
          faqs={p.faqs}
          groups={[
            { label: "Use cases", links: published.useCases.filter((x) => x.slug !== p.slug).map((x) => ({ label: x.name, href: `/use-cases/${x.slug}` })) },
            { label: "Related", links: related.map((e) => ({ label: e.title, href: e.path })) },
          ]}
        />

        <Close title="In the middle of this now?" lead="Tell us where things stand. A person will read it and reply with what they’d do first." href={start} />
      </Page>
    </>
  );
}
