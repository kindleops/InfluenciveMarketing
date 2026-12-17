import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { USE_CASE_DEMOS } from "@/components/decisions/defs/use-cases";
import { Hero, firstSentence } from "@/components/decisions/page/Hero";
import { Checklist, Sheet } from "@/components/decisions/page/Interactive";
import { Block, Editorial, Questions } from "@/components/decisions/page/Lower";
import { Stage } from "@/components/decisions/stage/Stage";
import { Close, Page } from "@/components/kit/Kit";
import { JsonLd } from "@/components/seo/blocks";
import { breadcrumbLd, serviceLd } from "@/seo/jsonld";
import { published, resolveRelated } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * A use case (/use-cases/<slug>): a moment a company is in.
 *
 *   1. The hero: the moment in two tones, and the work as a short film set
 *      at a fictional business in that moment (components/decisions/defs/use-cases).
 *   2. The situation, as an editorial case.
 *   3. What goes wrong and how we'd run it, on one paper sheet.
 *   4. The checklist; questions; the close.
 *
 * Kept from the page this replaces: metadata and canonical, the Service,
 * BreadcrumbList and FAQPage JSON-LD, the situation, every risk, plan step,
 * checklist item and FAQ, and the related links. Plan titles that open
 * with a timing ("Weeks 1–4: ...") show without it: the order carries the
 * sequence, and a timeline is not something this page commits to.
 */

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
  const [first, ...more] = p.situation.body;
  const line = firstSentence(first);

  return (
    <>
      <JsonLd data={serviceLd({ name: p.name, description: p.metaDescription, path, serviceType: p.name })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, ...trail])} />
      <Page>
        <Hero crumbs={trail} title={p.hero.title} lead={firstSentence(p.hero.lead)} primary={{ label: "Start a project", href: start }} secondary={{ label: "The checklist", href: "#checklist" }}>
          <Stage id="demo" scenes={demo.scenes} identity={demo.identity} label={demo.label} />
        </Hero>

        <Block id="situation" layout="split" title={p.situation.heading}>
          <Editorial line={line} body={[first.slice(line.length).trim(), ...more].filter(Boolean)} />
        </Block>

        <Block id="plan" paper title={<>What goes wrong, <em>and how we&rsquo;d run it.</em></>}>
          <Sheet
            label="Risks and plan"
            views={[
              { key: "risks", label: "What goes wrong", items: p.risks },
              { key: "plan", label: "How we’d run it", items: p.plan.map((x) => ({ ...x, title: untimed(x.title) })) },
            ]}
          />
        </Block>

        <Block id="checklist" layout="split" title={<>Before, during <em>and after.</em></>}>
          <Checklist items={p.checklist} storageKey={`use-case:${p.slug}`} label="Checklist" done="done" />
        </Block>

        <Questions
          faqs={p.faqs}
          groups={[
            { label: "Use cases", links: published.useCases.filter((x) => x.slug !== p.slug).map((x) => ({ label: x.name, href: `/use-cases/${x.slug}` })) },
            { label: "Related", links: related.map((e) => ({ label: e.title, href: e.path })) },
          ]}
        />

        <Close title="In the middle of this now?" body="Tell us where things stand. Someone senior will read it and reply with what they’d do first." href={start} />
      </Page>
    </>
  );
}
