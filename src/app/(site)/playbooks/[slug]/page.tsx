import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { ArticleTemplate } from "@/components/reading/ArticleTemplate";
import { fmtDate } from "@/components/reading/Prose";
import { plateFor } from "@/components/reading/plates";
import { curly } from "@/components/reading/typeset";
import { articleLd, breadcrumbLd, faqLd } from "@/seo/jsonld";
import { published, resolveRelated } from "@/seo/registry";
import { textOf, wordCount } from "@/seo/quality";
import { pageMetadata } from "@/seo/site";
import s from "@/components/reading/reading.module.css";

type Props = { params: Promise<{ slug: string }> };
const get = (slug: string) => published.playbooks.find((p) => p.slug === slug);

/** The last word of each playbook: what its reader would do next. */
const CLOSE: Record<string, string> = {
  "creative-testing-system": "Run your next test with us",
  "speed-to-lead": "Let us build your lead routing",
  "topic-cluster-program": "Map your first topic with us",
};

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
  const trail = [
    { name: "Home", path: "/" },
    { name: "Playbooks", path: "/playbooks" },
    { name: p.title, path },
  ];
  return (
    <>
      <JsonLd data={articleLd({ title: p.title, description: p.metaDescription, path, published: p.published, updated: p.updated })} />
      <JsonLd data={breadcrumbLd(trail)} />
      {p.faqs && p.faqs.length > 0 && <JsonLd data={faqLd(p.faqs)} />}
      <ArticleTemplate
        trail={trail}
        title={p.title}
        dek={p.dek}
        meta={[
          `${minutes} min read`,
          <time key="t" dateTime={p.updated}>
            Updated {fmtDate(p.updated)}
          </time>,
        ]}
        plate={plateFor("playbook", p.slug)}
        before={
          <section className={s.short} aria-labelledby="glance-title">
            <h2 id="glance-title">At a glance</h2>
            <dl>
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
        close={{ title: CLOSE[p.slug] ?? "Have this set up for your team", lead: "Tell us where things stand. We reply with where we would start, and why." }}
      />
    </>
  );
}
