import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ArticleBlock } from "@/content/library/types";
import { Queries } from "@/components/bench/seo/Lower";
import { JsonLd } from "@/components/seo/blocks";
import { Brief } from "@/components/reading/Brief";
import { Onward } from "@/components/reading/Onward";
import { Band, Masthead, ReadingClose, ReadingPage, Sheet } from "@/components/reading/Parts";
import s from "@/components/reading/reading.module.css";
import { Prose, fmtDate, headingId } from "@/components/reading/Prose";
import { Toc } from "@/components/reading/Toc";
import { topicId } from "@/components/reading/topics";
import { curly, setFaqs } from "@/components/reading/typeset";
import { articleLd, breadcrumbLd, faqLd } from "@/seo/jsonld";
import { published, resolveRelated } from "@/seo/registry";
import { textOf, wordCount } from "@/seo/quality";
import { pageMetadata } from "@/seo/site";

type Props = { params: Promise<{ slug: string }> };
const get = (slug: string) => published.answers.find((p) => p.slug === slug);

export function generateStaticParams() {
  return published.answers.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = get((await params).slug);
  if (!p) return {};
  return pageMetadata({ title: p.metaTitle, description: p.metaDescription, path: `/answers/${p.slug}`, type: "article", updated: p.updated });
}

const firstSentence = (t: string) => t.split(/(?<=[.!?])\s/)[0];

/**
 * One question, answered. The answer comes first — in the page's first
 * paragraph and in the FAQ markup — so a reader, a search result and an AI
 * answer can all take it without digging. The reasoning follows on the
 * paper sheet, then the related questions, then where to go next.
 */
export default async function AnswerPage({ params }: Props) {
  const p = get((await params).slug);
  if (!p) notFound();
  const path = `/answers/${p.slug}`;
  const minutes = Math.max(1, Math.round(wordCount(textOf(p)) / 230));
  const siblings = published.answers.filter((a) => a.topic === p.topic && a.slug !== p.slug).slice(0, 6);
  const others = published.answers.filter((a) => a.topic !== p.topic && (p.related.answers ?? []).includes(a.slug));
  const trail = [
    { name: "Answers", path: "/answers" },
    { name: p.question, path },
  ];
  const blocks: ArticleBlock[] = p.sections.flatMap((x) => [
    { type: "h2" as const, text: x.heading },
    ...x.body.map((text) => ({ type: "p" as const, text })),
    ...(x.list ? [{ type: "list" as const, items: x.list }] : []),
    ...(x.table ? [{ type: "table" as const, ...x.table }] : []),
  ]);
  const contents = [...p.sections.map((x) => ({ id: headingId(x.heading), label: x.heading })), ...(p.faqs.length ? [{ id: "faq-title", label: "Related questions" }] : [])];
  const onward = [
    ...[...siblings, ...others].slice(0, 8).map((a) => ({ kind: "answer" as const, path: `/answers/${a.slug}`, title: a.question, summary: firstSentence(a.shortAnswer), label: a.topic === p.topic ? "Answer" : a.topic })),
    ...resolveRelated({ ...p.related, answers: undefined }, path),
  ];

  return (
    <ReadingPage>
      <JsonLd data={articleLd({ title: p.question, description: p.metaDescription, path, published: p.updated, updated: p.updated })} />
      {/* The page's own question leads the FAQ markup, answered in full. */}
      <JsonLd data={faqLd([{ q: p.question, a: p.shortAnswer }, ...p.faqs])} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, ...trail])} />

      <article aria-labelledby="page-title">
        <Masthead
          trail={[{ name: "Home", path: "/" }, { name: "Answers", path: "/answers" }, { name: p.topic, path: `/answers#${topicId(p.topic)}` }]}
          kicker={[<b key="k">Answer</b>, p.topic]}
          title={p.question}
          titleSize={p.question.length > 56 ? "long" : undefined}
          meta={[`${minutes} min read`, <time key="t" dateTime={p.updated}>Updated {fmtDate(p.updated)}</time>]}
          figure={<Brief title="Key points" points={p.keyPoints} />}
        >
          <p className={s.answerLabel}>The short answer</p>
          <p className={s.answer}>{curly(p.shortAnswer)}</p>
        </Masthead>
        <Sheet side={contents.length > 2 ? <Toc label="In this answer" items={contents} /> : undefined} label="The reasoning">
          <Prose blocks={blocks} />
        </Sheet>
      </article>

      {p.faqs.length > 0 && (
        <Band id="faq" title="Related questions">
          <Queries faqs={setFaqs(p.faqs)} ask="/start" />
        </Band>
      )}
      <Onward entries={onward} title={`More about ${p.topic}`} />
      <ReadingClose title="Want the answer for your business?" lead="Tell us where you are and what you’re weighing. We reply with a first view, specific to your situation." />
    </ReadingPage>
  );
}
