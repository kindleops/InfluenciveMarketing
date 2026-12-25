import type { Metadata } from "next";
import { pageMetadata } from "@/seo/site";
import { notFound } from "next/navigation";
import { brand } from "@/config/brand";
import { getInsight, insights } from "@/content/insights";
import { JsonLd } from "@/components/seo/JsonLd";
import { ArticleTemplate } from "@/components/reading/ArticleTemplate";
import { fmtDate } from "@/components/reading/Prose";
import { plateFor } from "@/components/reading/plates";
import { breadcrumbLd } from "@/seo/jsonld";
import { allEntries } from "@/seo/registry";

type Props = { params: Promise<{ slug: string }> };

/** The last word of each essay: what its reader would do next. */
const CLOSE: Record<string, { title: string; lead: string }> = {
  "connected-systems": {
    title: "Tell us which tools should talk",
    lead: "List the tools you pay for. We reply with where we would start, and why.",
  },
  "ai-is-infrastructure": {
    title: "Show us one daily workflow",
    lead: "Describe it step by step. We reply with whether it is worth automating.",
  },
  "website-as-operating-system": {
    title: "Show us what your site should do",
    lead: "Tell us what happens after somebody fills in your form. We reply with where we would start.",
  },
};

export function generateStaticParams() {
  return insights.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = getInsight((await params).slug);
  if (!a) return {};
  return pageMetadata({ title: a.title, description: a.dek, path: `/insights/${a.slug}`, type: "article", published: a.date });
}

export default async function InsightPage({ params }: Props) {
  const a = getInsight((await params).slug);
  if (!a) notFound();
  const path = `/insights/${a.slug}`;
  const entries = allEntries();
  // The other essays first, then the library's method pieces.
  const more = [...entries.filter((e) => e.kind === "insight" && e.slug !== a.slug), ...entries.filter((e) => e.kind === "guide" || e.kind === "playbook").slice(0, 4)];

  const trail = [
    { name: "Home", path: "/" },
    { name: "Insights", path: "/insights" },
    { name: a.title, path },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.dek,
    datePublished: a.date,
    author: { "@type": "Organization", name: brand.name },
    publisher: { "@type": "Organization", name: brand.name },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <JsonLd data={breadcrumbLd(trail)} />
      <ArticleTemplate
        trail={trail}
        title={a.title}
        dek={a.dek}
        meta={[
          a.category,
          `${a.readingTime} read`,
          <time key="t" dateTime={a.date}>
            {fmtDate(a.date)}
          </time>,
          `Published by ${brand.name}`,
        ]}
        plate={plateFor("insight", a.slug)}
        blocks={a.body}
        related={more}
        contentsLabel="In this essay"
        close={CLOSE[a.slug] ?? { title: "Talk it through with us", lead: "Tell us what you are weighing. We reply with how we would think about it for your business." }}
      />
    </>
  );
}
