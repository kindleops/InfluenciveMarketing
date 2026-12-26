import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { ArticleTemplate } from "@/components/reading/ArticleTemplate";
import { fmtDate } from "@/components/reading/Prose";
import { plateFor } from "@/components/reading/plates";
import { FORMAT_LABEL } from "@/components/reading/labels";
import { curly } from "@/components/reading/typeset";
import { articleLd, breadcrumbLd, faqLd } from "@/seo/jsonld";
import { published, resolveRelated } from "@/seo/registry";
import { textOf, wordCount } from "@/seo/quality";
import { pageMetadata } from "@/seo/site";
import o from "@/components/optic/optic.module.css";
import s from "@/components/reading/reading.module.css";

type Props = { params: Promise<{ slug: string }> };
const get = (slug: string) => published.research.find((r) => r.slug === slug);

/* Reports that clear the gate; a study only with a complete, reviewed method. */
/** The last word of each report: what its reader would do next. */
const CLOSE: Record<string, { title: string; lead: string }> = {
  "why-saas-homepages-lose-the-sale": {
    title: "Send us your homepage",
    lead: "We reply with what we would look at first, and why.",
  },
  "organic-search-after-ai-overviews": {
    title: "Plan your search program again",
    lead: "Send ten searches that matter to you. We reply with where we would start, and why.",
  },
  "anatomy-of-a-50k-month-acquisition-system": {
    title: "Bring us your monthly budget",
    lead: "Tell us what you spend and where. We reply with what we would look at first, and why.",
  },
};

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
  const trail = [
    { name: "Home", path: "/" },
    { name: "Research", path: "/research" },
    { name: r.title, path },
  ];
  return (
    <>
      <JsonLd data={articleLd({ title: r.title, description: r.metaDescription, path, published: r.published, updated: r.updated })} />
      <JsonLd data={breadcrumbLd(trail)} />
      {r.faqs && r.faqs.length > 0 && <JsonLd data={faqLd(r.faqs)} />}
      <ArticleTemplate
        trail={trail}
        title={r.title}
        dek={r.dek}
        meta={[
          FORMAT_LABEL[r.format],
          `${minutes} min read`,
          <time key="t" dateTime={r.published}>
            Published {fmtDate(r.published)}
          </time>,
        ]}
        plate={plateFor("research", r.slug)}
        before={
          <>
            <div className={s.short}>
              <section aria-labelledby="basis-title">
                <h2 id="basis-title">What this rests on</h2>
                <p>{curly(r.basis)}</p>
                <p>
                  <Link href="/research#standards" className={o.link}>
                    How we publish
                  </Link>
                </p>
              </section>
              <section aria-labelledby="short-title">
                <h2 id="short-title">The short version</h2>
                <ul role="list">
                  {r.keyPoints.map((k) => (
                    <li key={k}>{curly(k)}</li>
                  ))}
                </ul>
              </section>
            </div>
            {m && (
              <section className={s.short} aria-labelledby="method-title">
                <h2 id="method-title">Methodology</h2>
                <dl>
                  <div>
                    <dt>Sample</dt>
                    <dd>{curly(m.sample)}</dd>
                  </div>
                  <div>
                    <dt>Period</dt>
                    <dd>{curly(m.period)}</dd>
                  </div>
                  <div>
                    <dt>Sources</dt>
                    <dd>{curly(m.sources.join("; "))}</dd>
                  </div>
                  <div>
                    <dt>Limitations</dt>
                    <dd>{curly(m.limitations.join(" "))}</dd>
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
        close={CLOSE[r.slug] ?? { title: "Work this through with your numbers", lead: "Tell us where things stand. We reply with what we would look at first, and why." }}
      />
    </>
  );
}
