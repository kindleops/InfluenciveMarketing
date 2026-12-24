import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { AnswerTopic } from "@/content/commercial/types";
import { JsonLd } from "@/components/seo/JsonLd";
import { AnswersLibrary } from "@/components/reading/AnswersLibrary";
import { Masthead, ReadingClose, ReadingPage } from "@/components/reading/Parts";
import { Contents } from "@/components/reading/Shelf";
import h from "@/components/reading/hub.module.css";
import { breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { published } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

const description = "Straight answers to the questions people ask about SEO, AI search, paid media, websites, agencies and measurement. The answer first, then the reasoning.";

export const metadata: Metadata = pageMetadata({ title: "Answers About AI, Software, SEO and Ads", description, path: "/answers" });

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
        title={`${items.length} answers about AI, software, SEO and ads`}
        dek="The questions buyers ask about AI agents, automation, software, search, paid media and measurement. Each is answered in the first paragraph, then explained, including when the answer is “it depends”."
        meta={[`${topics.length} topics`]}
        figure={<Contents title="Start with these" groups={[{ title: "One from each of five topics", items: topics.slice(0, 5).map((t) => items.find((a) => a.topic === t)!).map((a) => ({ href: `/answers/${a.slug}`, title: a.question, meta: a.topic })) }]} />}
      />
      <section className={h.paper} aria-label="Every question" data-sheet="">
        <div className={h.paperWrap}>
          <AnswersLibrary items={items.map((a) => ({ slug: a.slug, question: a.question, topic: a.topic, lead: a.shortAnswer.split(/(?<=[.!?])\s/)[0] }))} topics={topics} />
        </div>
      </section>
      <ReadingClose title="Ask us a question that isn’t here" lead="Tell us what you are weighing. We reply with a straight answer, and the reasoning behind it." />
    </ReadingPage>
  );
}
