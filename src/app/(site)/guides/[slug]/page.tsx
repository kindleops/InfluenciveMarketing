import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { ArticleTemplate } from "@/components/reading/ArticleTemplate";
import { fmtDate } from "@/components/reading/Prose";
import { plateFor } from "@/components/reading/plates";
import { articleLd, breadcrumbLd, faqLd } from "@/seo/jsonld";
import { published, resolveRelated } from "@/seo/registry";
import { textOf, wordCount } from "@/seo/quality";
import { pageMetadata } from "@/seo/site";

type Props = { params: Promise<{ slug: string }> };
const get = (slug: string) => published.guides.find((g) => g.slug === slug);

/** The last word of each guide: what its reader would do next. */
const CLOSE: Record<string, { title: string; lead: string }> = {
  "technical-seo-audit": {
    title: "Have us run your audit",
    lead: "Send your address. We reply with what we would check first, and why.",
  },
  "website-migration-seo-checklist": {
    title: "Move your site with us",
    lead: "Tell us what is moving and when. We reply with what we would look at first, and why.",
  },
  "how-to-choose-a-marketing-agency": {
    title: "Ask us these questions first",
    lead: "Send us the questions from this guide. A person writes back.",
  },
  "marketing-attribution-models": {
    title: "Settle which numbers to trust",
    lead: "Tell us which reports disagree. We reply with what we would check first, and why.",
  },
  "landing-page-optimization": {
    title: "Show us the page you send ads to",
    lead: "Send the page and the ad that leads to it. We reply with what we would look at first, and why.",
  },
};

export function generateStaticParams() {
  return published.guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = get((await params).slug);
  if (!g) return {};
  return pageMetadata({ title: g.metaTitle, description: g.metaDescription, path: `/guides/${g.slug}`, type: "article", published: g.published, updated: g.updated });
}

export default async function GuidePage({ params }: Props) {
  const g = get((await params).slug);
  if (!g) notFound();
  const path = `/guides/${g.slug}`;
  const minutes = Math.max(1, Math.round(wordCount(textOf(g.body)) / 230));
  const trail = [
    { name: "Home", path: "/" },
    { name: "Guides", path: "/guides" },
    { name: g.title, path },
  ];
  return (
    <>
      <JsonLd data={articleLd({ title: g.title, description: g.metaDescription, path, published: g.published, updated: g.updated })} />
      <JsonLd data={breadcrumbLd(trail)} />
      {g.faqs && g.faqs.length > 0 && <JsonLd data={faqLd(g.faqs)} />}
      <ArticleTemplate
        trail={trail}
        title={g.title}
        dek={g.dek}
        meta={[
          `${g.level} guide`,
          `${minutes} min read`,
          <time key="t" dateTime={g.updated}>
            Updated {fmtDate(g.updated)}
          </time>,
        ]}
        plate={plateFor("guide", g.slug)}
        blocks={g.body}
        faqs={g.faqs}
        related={resolveRelated(g.related, path)}
        contentsLabel="In this guide"
        close={CLOSE[g.slug] ?? { title: "Have this done on your site", lead: "Tell us where things stand. We reply with what we would do first, and why." }}
      />
    </>
  );
}
