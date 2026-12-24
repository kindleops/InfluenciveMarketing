import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { COMPARE_DEMOS } from "@/components/decisions/defs/compare";
import { Hero, Whole, firstSentence } from "@/components/decisions/page/Hero";
import { Versus } from "@/components/decisions/page/Interactive";
import { Block, Editorial, Pair, Questions } from "@/components/decisions/page/Lower";
import { PaidModel } from "@/components/decisions/page/PaidModel";
import lower from "@/components/decisions/page/lower.module.css";
import { Stage } from "@/components/decisions/stage/Stage";
import { Close, Page } from "@/components/kit/Kit";
import { JsonLd } from "@/components/seo/blocks";
import { articleLd, breadcrumbLd } from "@/seo/jsonld";
import { published, resolveRelated } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * A comparison (/compare/<slug>): two ways of doing the same thing, set
 * out fairly.
 *
 *   1. The hero: the question in two tones, and a short film of the same
 *      work under each option (components/decisions/defs/compare). No
 *      business is named and neither option is staged to lose.
 *   2. The two options criterion by criterion, on paper (one column at a
 *      time on a phone).
 *   3. When each is the right call, and our view.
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

  return (
    <>
      <JsonLd data={articleLd({ title: p.metaTitle, description: p.metaDescription, path, published: p.updated, updated: p.updated })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, ...trail])} />
      <Page>
        <Hero crumbs={trail} title={p.hero.title} lead={p.hero.lead} primary={{ label: "See the comparison", href: "#compare" }} secondary={{ label: "Skip to our view", href: "#verdict" }}>
          <Stage id="demo" scenes={demo.scenes} label={demo.label} />
        </Hero>

        <Block id="compare" paper title={<><Whole>{upperFirst(inSentence(a.name))}</Whole> and <Whole>{inSentence(b.name)},</Whole> <em>criterion by criterion.</em></>}>
          <div className={lower.summaries}>
            <p>
              <b>{a.name}.</b> {a.summary}
            </p>
            <p>
              <b>{b.name}.</b> {b.summary}
            </p>
          </div>
          <Versus a={a.name} b={b.name} rows={p.criteria} />
        </Block>

        <Block id="verdict" title={<>When each <em>is the right call.</em></>}>
          <Pair a={{ title: `Choose ${inSentence(a.name)} when`, items: p.chooseA }} b={{ title: `Choose ${inSentence(b.name)} when`, items: p.chooseB }} />
          <div className={lower.verdict}>
            <Editorial line={firstSentence(p.verdict)} body={[p.verdict.slice(firstSentence(p.verdict).length).trim()].filter(Boolean)} />
          </div>
        </Block>

        {p.slug === "seo-vs-ppc" && (
          <Block id="model" title={<>What can you afford <em>to pay for a click?</em></>} lead="Work backwards from what a customer is worth. Your numbers stay in your browser.">
            <PaidModel />
            <p className={lower.modelLink}>
              <Link href="/research/paid-search-economics-high-ticket-services">Read the report behind the model</Link>
            </p>
          </Block>
        )}

        <Questions
          faqs={p.faqs}
          groups={[
            { label: "Other comparisons", links: published.compare.filter((x) => x.slug !== p.slug).map((x) => ({ label: x.name, href: `/compare/${x.slug}` })) },
            { label: "Related", links: related.map((e) => ({ label: e.title, href: e.path })) },
          ]}
        />

        <Close title="Still weighing it up?" body="Tell us about the business and what you’re deciding between. We’ll give you our honest read, including when the answer isn’t us." href={start} cta="Get a straight answer" />
      </Page>
    </>
  );
}
