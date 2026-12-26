import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { AnswerTopic } from "@/content/commercial/types";
import type { ArticleBlock } from "@/content/library/types";
import { JsonLd } from "@/components/seo/JsonLd";
import { Text } from "@/components/reading/ArticleTemplate";
import { Next, firstSentence } from "@/components/reading/Next";
import { Asks, Masthead, ReadingClose, ReadingPage } from "@/components/reading/Parts";
import { fmtDate } from "@/components/reading/Prose";
import { topicId } from "@/components/reading/topics";
import { curly, heading } from "@/components/reading/typeset";
import s from "@/components/reading/reading.module.css";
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

/** The last word, by what the reader came to ask about: what to send, and what comes back. */
const CLOSE: Record<AnswerTopic, { title: string; lead: string }> = {
  "AI & automation": { title: "Bring us one task to automate", lead: "Describe a task your team does by hand today. We reply with whether it is worth automating." },
  Development: { title: "Tell us what you need built", lead: "A few lines are enough: who will use it, and what it has to do. We reply with where we would start." },
  SEO: { title: "Have us look at your search", lead: "Send your address and the search you want to win. We reply with what we would look at first, and why." },
  "Local SEO": { title: "Have us look at your local search", lead: "Send your address and the towns you serve. We reply with where we would start." },
  "AI search": { title: "See where AI search finds you", lead: "Send your address and a question your customers ask. We reply with what we would look at first, and why." },
  "Paid media": { title: "Show us your ad account", lead: "Tell us what you spend and what it has to return. We reply with where we would start." },
  "Websites & CRO": { title: "Show us your website", lead: "Send the address of the page that matters most. We reply with what we would look at first, and why." },
  Agencies: { title: "Ask us the hard questions", lead: "Ask who does the work, who owns the accounts and how you can leave. A person writes back." },
  Brand: { title: "Tell us what you want to be known for", lead: "Send your homepage and the two competitors you meet most. We reply with where we would start." },
  Measurement: { title: "Bring us your numbers", lead: "Tell us which reports disagree. We reply with what we would check first." },
  "Content & email": { title: "Show us what you send", lead: "Send one recent email or article. We reply with where we would start." },
  Industries: { title: "Tell us about your business", lead: "Tell us what you sell and who buys it. We reply with where we would start, and why." },
};

/**
 * One question, answered. The answer comes first, in the page's first
 * paragraph and in the FAQ markup, so a reader, a search result and an AI
 * answer can all take it without digging. It is set as the largest text
 * after the question; the reasoning follows in the reading column.
 */
export default async function AnswerPage({ params }: Props) {
  const p = get((await params).slug);
  if (!p) notFound();
  const path = `/answers/${p.slug}`;
  const minutes = Math.max(1, Math.round(wordCount(textOf(p)) / 230));
  const siblings = published.answers.filter((a) => a.topic === p.topic && a.slug !== p.slug).slice(0, 6);
  const others = published.answers.filter((a) => a.topic !== p.topic && (p.related.answers ?? []).includes(a.slug));
  const trail = [
    { name: "Home", path: "/" },
    { name: "Answers", path: "/answers" },
    { name: p.question, path },
  ];
  const blocks: ArticleBlock[] = p.sections.flatMap((x) => [
    { type: "h2" as const, text: x.heading },
    ...x.body.map((text) => ({ type: "p" as const, text })),
    ...(x.list ? [{ type: "list" as const, items: x.list }] : []),
    ...(x.table ? [{ type: "table" as const, ...x.table }] : []),
  ]);
  const onward = [
    ...[...siblings, ...others].slice(0, 8).map((a) => ({ kind: "answer" as const, path: `/answers/${a.slug}`, title: a.question, summary: a.shortAnswer, label: a.topic === p.topic ? "Answer" : a.topic })),
    ...resolveRelated({ ...p.related, answers: undefined }, path).map((e) => ({ ...e, summary: firstSentence(e.summary) })),
  ];

  return (
    <ReadingPage>
      <JsonLd data={articleLd({ title: p.question, description: p.metaDescription, path, published: p.updated, updated: p.updated })} />
      {/* The page's own question leads the FAQ markup, answered in full. */}
      <JsonLd data={faqLd([{ q: p.question, a: p.shortAnswer }, ...p.faqs])} />
      <JsonLd data={breadcrumbLd(trail)} />

      <article aria-labelledby="page-title">
        <Masthead
          trail={[...trail.slice(0, 2), { name: p.topic, path: `/answers#${topicId(p.topic)}` }, trail[2]]}
          title={p.question}
          meta={[
            `${minutes} min read`,
            <time key="t" dateTime={p.updated}>
              Updated {fmtDate(p.updated)}
            </time>,
          ]}
        >
          <p className={s.answer}>{heading(p.shortAnswer)}</p>
        </Masthead>
        <Text
          blocks={blocks}
          contentsLabel="In this answer"
          more={p.faqs.length ? [{ id: "faq-title", label: "Related questions" }] : []}
          before={
            <section className={s.short} aria-labelledby="points-title">
              <h2 id="points-title">Key points</h2>
              <ul role="list">
                {p.keyPoints.map((k) => (
                  <li key={k}>{curly(k)}</li>
                ))}
              </ul>
            </section>
          }
        />
      </article>

      <Asks title="Related questions" faqs={p.faqs} />
      <Next entries={onward} rest={`More about ${p.topic}`} />
      <ReadingClose {...CLOSE[p.topic]} />
    </ReadingPage>
  );
}
