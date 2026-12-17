import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { AnswerTopic } from "@/content/commercial/types";
import { JsonLd } from "@/components/seo/blocks";
import { AnswersLibrary } from "@/components/reading/AnswersLibrary";
import { Masthead, ReadingClose, ReadingPage } from "@/components/reading/Parts";
import { Contents } from "@/components/reading/Shelf";
import { topicId } from "@/components/reading/topics";
import h from "@/components/reading/hub.module.css";
import { breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { published } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

const description = "Straight answers to the questions people ask about SEO, AI search, paid media, websites, agencies and measurement — the answer first, then the reasoning.";

export const metadata: Metadata = pageMetadata({ title: "Answers", description, path: "/answers" });

const ORDER: AnswerTopic[] = ["AI & automation", "Development", "SEO", "Local SEO", "AI search", "Paid media", "Websites & CRO", "Agencies", "Brand", "Measurement", "Content & email", "Industries"];

export default function AnswersHub() {
  const items = published.answers;
  if (!items.length) notFound();
  const topics = ORDER.filter((t) => items.some((a) => a.topic === t));
  return (
    <ReadingPage>
      <JsonLd data={collectionLd({ name: "Answers", description, path: "/answers", items: items.map((a) => ({ name: a.question, path: `/answers/${a.slug}` })) })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Answers", path: "/answers" }])} />
      <Masthead
        trail={[{ name: "Home", path: "/" }, { name: "Answers" }]}
        kicker={[<b key="k">Answers</b>]}
        title="Straight answers. Then the reasoning."
        dek="The questions buyers actually ask — about AI agents, automation, software, SEO, AI search, paid media and measurement. Each answered in the first paragraph, honestly, including when the answer is “it depends”."
        meta={[`${items.length} questions`, `${topics.length} topics`]}
        figure={<Contents title="By topic" grid groups={[{ title: `${topics.length} topics`, items: topics.map((t) => ({ href: `#${topicId(t)}`, title: t, meta: String(items.filter((a) => a.topic === t).length) })) }]} />}
      />
      <section className={h.paper} aria-label="Every question" data-sheet="">
        <div className={h.paperWrap}>
          <AnswersLibrary items={items.map((a) => ({ slug: a.slug, question: a.question, topic: a.topic, lead: a.shortAnswer.split(/(?<=[.!?])\s/)[0] }))} topics={topics} />
        </div>
      </section>
      <ReadingClose title="Not here? Ask us yours." lead="Tell us what you are weighing. We reply with a straight answer, and the reasoning behind it." />
    </ReadingPage>
  );
}
