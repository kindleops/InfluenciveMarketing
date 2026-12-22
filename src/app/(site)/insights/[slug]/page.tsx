import type { Metadata } from "next";
import { pageMetadata } from "@/seo/site";
import { notFound } from "next/navigation";
import { brand } from "@/config/brand";
import { getInsight, insights } from "@/content/insights";
import { JsonLd } from "@/components/seo/blocks";
import { ArticleTemplate } from "@/components/reading/ArticleTemplate";
import { fmtDate } from "@/components/reading/Prose";
import { coverFor } from "@/components/reading/plates";
import { breadcrumbLd } from "@/seo/jsonld";
import { allEntries } from "@/seo/registry";

type Props = { params: Promise<{ slug: string }> };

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
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Insights", path: "/insights" }, { name: a.title, path }])} />
      <ArticleTemplate
        trail={[{ name: "Home", path: "/" }, { name: "Insights", path: "/insights" }, { name: a.title }]}
        kicker={[<b key="k">Essay</b>, a.category]}
        title={a.title}
        dek={a.dek}
        meta={[`${a.readingTime} read`, <time key="t" dateTime={a.date}>{fmtDate(a.date)}</time>, `Published by ${brand.name}`]}
        plate={coverFor("insight", a.slug)}
        blocks={a.body}
        related={more}
        contentsLabel="In this essay"
        close={{ title: "Want to talk it through?", lead: "Tell us what you are weighing. We reply with how we would think about it for your business." }}
      />
    </>
  );
}
