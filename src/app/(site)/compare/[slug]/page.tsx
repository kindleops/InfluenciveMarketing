import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { COMPARE_DEMOS } from "@/components/decisions/defs/compare";
import { Hero } from "@/components/decisions/page/Hero";
import { Asks, Block, Lists, Passage, Table } from "@/components/decisions/page/Lower";
import { Page } from "@/components/decisions/page/Page";
import { PaidModel } from "@/components/decisions/page/PaidModel";
import lower from "@/components/decisions/page/lower.module.css";
import { HEIGHTS } from "@/components/decisions/stage/heights";
import { Stage } from "@/components/decisions/stage/Stage";
import { Whole } from "@/components/decisions/page/words";
import { Close } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { decisionStill } from "@/components/optic/stills";
import { JsonLd } from "@/components/seo/JsonLd";
import { articleLd, breadcrumbLd } from "@/seo/jsonld";
import { published, resolveRelated } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * A comparison (/compare/<slug>): two ways of doing the same thing, set
 * out fairly.
 *
 *   1. The opening: the question, and a short film of the same work under
 *      each option (components/decisions/defs/compare). No business is
 *      named and neither option is staged to lose.
 *   2. The two options criterion by criterion, always side by side.
 *   3. Our view, then when each is the right call.
 *   4. For SEO against PPC, the paid search model to run your own numbers.
 *   5. Questions; the close.
 *
 * Kept from the page this replaces: metadata and canonical, the Article,
 * BreadcrumbList and FAQPage JSON-LD, both summaries, every criterion,
 * reason to choose, the verdict, every FAQ, the model and its report link,
 * and the related links.
 */

type Props = { params: Promise<{ slug: string }> };
const get = (slug: string) => published.compare.find((p) => p.slug === slug);

export function generateStaticParams() {
  return published.compare.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = get((await params).slug);
  if (!p) return {};
  return pageMetadata({ title: p.metaTitle, description: p.metaDescription, path: `/compare/${p.slug}` });
}

/** An option's name as it reads inside a sentence: "an in-house team", "project-based work", "SEO". */
function inSentence(name: string) {
  if (/^[A-Z]{2,}$/.test(name)) return name;
  const n = name[0].toLowerCase() + name.slice(1);
  if (n.endsWith("s")) return n;
  if (n.endsWith("-based")) return `${n} work`;
  return `${/^[aeiou]/.test(n) ? "an" : "a"} ${n}`;
}
/** An option's name in the rows of the table in a hand, where the page has already said which kind it is. */
const SHORT: Record<string, string> = {
  "Marketing agency": "Agency",
  "In-house team": "In-house",
  "Full-service agency": "Full-service",
  "Specialist agency": "Specialist",
};
const upperFirst = (t: string) => t[0].toUpperCase() + t.slice(1);

export default async function ComparePage({ params }: Props) {
  const p = get((await params).slug);
  if (!p) notFound();
  const demo = COMPARE_DEMOS[p.slug];
  if (!demo) throw new Error(`No demonstration for /compare/${p.slug}`);
  const path = `/compare/${p.slug}`;
  const [a, b] = p.options;
  const trail = [
    { name: "Compare", path: "/compare" },
    { name: p.name, path },
  ];
  const start = `/start?need=unsure&from=${path}`;
  const related = resolveRelated(p.related, path);
  const model = p.slug === "seo-vs-ppc";

  return (
    <>
      <JsonLd data={articleLd({ title: p.metaTitle, description: p.metaDescription, path, published: p.updated, updated: p.updated })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, ...trail])} />
      <Page hour="nightfall">
        <Hero crumbs={trail} title={p.hero.title} lead={p.hero.lead} primary={{ label: "See the comparison", href: "#compare" }} secondary={{ label: "Our view", href: "#verdict" }} film={demo.film} photo={decisionStill("compare", p.slug)}>
          <Stage id="demo" scenes={demo.scenes} label={demo.label} fit={HEIGHTS[path]} />
        </Hero>

        <Block id="compare" ground="porcelain" title={<><Whole>{upperFirst(inSentence(a.name))}</Whole> and <Whole>{inSentence(b.name)},</Whole> criterion by criterion</>}>
          <Table
            columns={[
              { name: a.name, short: SHORT[a.name], text: a.summary },
              { name: b.name, short: SHORT[b.name], text: b.summary },
            ]}
            rows={p.criteria.map((c) => ({ name: c.criterion, cells: [c.a, c.b] }))}
          />
        </Block>

        <Block id="verdict" ground="void" title="When each is the right call">
          <div className={lower.verdict}>
            <Passage text={[p.verdict]} />
            <Lists
              lists={[
                { title: `Choose ${inSentence(a.name)} when`, items: p.chooseA },
                { title: `Choose ${inSentence(b.name)} when`, items: p.chooseB },
              ]}
            />
          </div>
        </Block>

        {model && (
          <Block id="model" ground="porcelain" title="What can you afford to pay for a click?" lead="Work backwards from what a customer is worth. Your numbers stay in your browser.">
            <PaidModel />
            <p className={`${o.actions} ${lower.after}`}>
              <Link href="/research/paid-search-economics-high-ticket-services" className={o.link}>
                Read the report behind the model
              </Link>
            </p>
          </Block>
        )}

        <Asks
          ground={model ? "void" : "porcelain"}
          faqs={p.faqs}
          groups={[
            { label: "Other comparisons", links: published.compare.filter((x) => x.slug !== p.slug).map((x) => ({ label: x.name, href: `/compare/${x.slug}` })) },
            { label: "Related", links: related.map((e) => ({ label: e.title, href: e.path })) },
          ]}
        />

        <Close title="Tell us what you’re deciding between" lead="We’ll tell you what we would choose in your position, including when the answer isn’t us." href={start} action="Get a straight answer" />
      </Page>
    </>
  );
}
