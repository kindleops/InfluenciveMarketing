import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/blocks";
import { ArticleTemplate } from "@/components/reading/ArticleTemplate";
import { fmtDate } from "@/components/reading/Prose";
import { readingStyles as s } from "@/components/reading/Parts";
import { coverFor } from "@/components/reading/plates";
import { curly } from "@/components/reading/typeset";
import { articleLd, breadcrumbLd, faqLd } from "@/seo/jsonld";
import { published, resolveRelated } from "@/seo/registry";
import { textOf, wordCount } from "@/seo/quality";
import { pageMetadata } from "@/seo/site";

type Props = { params: Promise<{ slug: string }> };
const get = (slug: string) => published.playbooks.find((p) => p.slug === slug);

export function generateStaticParams() {
  return published.playbooks.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = get((await params).slug);
  if (!p) return {};
  return pageMetadata({ title: p.metaTitle, description: p.metaDescription, path: `/playbooks/${p.slug}`, type: "article", published: p.published, updated: p.updated });
}

export default async function PlaybookPage({ params }: Props) {
  const p = get((await params).slug);
  if (!p) notFound();
  const path = `/playbooks/${p.slug}`;
  const minutes = Math.max(1, Math.round(wordCount(textOf(p.body)) / 230));
  const glance = [
    { label: "Time to set up", value: p.atAGlance.time },
    { label: "Who’s involved", value: p.atAGlance.team },
    { label: "Tools", value: p.atAGlance.tools.join(", ") },
    { label: "What you end up with", value: p.atAGlance.output },
  ];
  return (
    <>
      <JsonLd data={articleLd({ title: p.title, description: p.metaDescription, path, published: p.published, updated: p.updated })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Playbooks", path: "/playbooks" }, { name: p.title, path }])} />
      {p.faqs && p.faqs.length > 0 && <JsonLd data={faqLd(p.faqs)} />}
      <ArticleTemplate
        trail={[{ name: "Home", path: "/" }, { name: "Playbooks", path: "/playbooks" }]}
        kicker={[<b key="k">Playbook</b>]}
        title={p.title}
        dek={p.dek}
        meta={[`${minutes} min read`, <time key="t" dateTime={p.updated}>Updated {fmtDate(p.updated)}</time>]}
        plate={coverFor("playbook", p.slug)}
        before={
          <section className={s.brief} aria-labelledby="glance-title">
            <h2 id="glance-title" className={s.briefLabel}>
              At a glance
            </h2>
            <dl className={s.glance}>
              {glance.map((g) => (
                <div key={g.label}>
                  <dt>{g.label}</dt>
                  <dd>{curly(g.value)}</dd>
                </div>
              ))}
            </dl>
          </section>
        }
        blocks={p.body}
        faqs={p.faqs}
        related={resolveRelated(p.related, path)}
        contentsLabel="In this playbook"
        close={{ title: "Want this running in your business?", lead: "Tell us where things stand. We reply with where we would start, and why." }}
      />
    </>
  );
}
