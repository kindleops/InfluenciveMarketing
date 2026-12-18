import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/blocks";
import { ArticleTemplate } from "@/components/reading/ArticleTemplate";
import { fmtDate } from "@/components/reading/Prose";
import { readingStyles as s } from "@/components/reading/Parts";
import { coverFor } from "@/components/reading/plates";
import { FORMAT_LABEL } from "@/components/reading/labels";
import { articleLd, breadcrumbLd, faqLd } from "@/seo/jsonld";
import { published, resolveRelated } from "@/seo/registry";
import { textOf, wordCount } from "@/seo/quality";
import { pageMetadata } from "@/seo/site";

type Props = { params: Promise<{ slug: string }> };
const get = (slug: string) => published.research.find((r) => r.slug === slug);

/* Reports that clear the gate; a study only with a complete, reviewed method. */
export function generateStaticParams() {
  return published.research.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = get((await params).slug);
  if (!r) return {};
  return pageMetadata({ title: r.metaTitle, description: r.metaDescription, path: `/research/${r.slug}`, type: "article", published: r.published, updated: r.updated });
}

export default async function ResearchPage({ params }: Props) {
  const r = get((await params).slug);
  if (!r) notFound();
  const path = `/research/${r.slug}`;
  const minutes = Math.max(1, Math.round(wordCount(textOf(r.body)) / 230));
  const m = r.methodology;
  return (
    <>
      <JsonLd data={articleLd({ title: r.title, description: r.metaDescription, path, published: r.published, updated: r.updated })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Research", path: "/research" }, { name: r.title, path }])} />
      {r.faqs && r.faqs.length > 0 && <JsonLd data={faqLd(r.faqs)} />}
      <ArticleTemplate
        trail={[{ name: "Home", path: "/" }, { name: "Research", path: "/research" }, { name: r.title }]}
        kicker={[<b key="k">Research</b>, FORMAT_LABEL[r.format]]}
        title={r.title}
        dek={r.dek}
        meta={[`${minutes} min read`, <time key="t" dateTime={r.updated}>Published {fmtDate(r.published)}</time>]}
        plate={coverFor("research", r.slug)}
        before={
          <>
            <section className={s.brief} aria-labelledby="short-title">
              <h2 id="short-title" className={s.briefLabel}>
                The short version
              </h2>
              <ol className={s.points} role="list">
                {r.keyPoints.map((k, i) => (
                  <li key={k}>
                    <span aria-hidden="true">{i + 1}</span>
                    {k}
                  </li>
                ))}
              </ol>
              <p className={s.basis}>
                <b>What this rests on</b>
                {r.basis} <Link href="/research#standards">How we publish</Link>
              </p>
            </section>
            {m && (
              <section className={s.brief} aria-labelledby="method-title">
                <h2 id="method-title" className={s.briefLabel}>
                  Methodology
                </h2>
                <dl className={s.glance}>
                  <div>
                    <dt>Sample</dt>
                    <dd>{m.sample}</dd>
                  </div>
                  <div>
                    <dt>Period</dt>
                    <dd>{m.period}</dd>
                  </div>
                  <div>
                    <dt>Sources</dt>
                    <dd>{m.sources.join("; ")}</dd>
                  </div>
                  <div>
                    <dt>Limitations</dt>
                    <dd>{m.limitations.join(" ")}</dd>
                  </div>
                </dl>
              </section>
            )}
          </>
        }
        blocks={r.body}
        faqs={r.faqs}
        related={resolveRelated(r.related, path)}
        contentsLabel="In this report"
        close={{ title: "Want this worked through with your numbers?", lead: "Tell us where things stand. We reply with what we would look at first, and why." }}
      />
    </>
  );
}
