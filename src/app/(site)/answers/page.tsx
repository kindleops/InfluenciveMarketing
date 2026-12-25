import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { AnswerTopic } from "@/content/commercial/types";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { JsonLd } from "@/components/seo/JsonLd";
import { AnswersLibrary } from "@/components/reading/AnswersLibrary";
import { firstSentence } from "@/components/reading/Next";
import { Masthead, ReadingClose, ReadingPage } from "@/components/reading/Parts";
import { breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { published } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";
import s from "@/components/reading/reading.module.css";

const description = "Straight answers to the questions people ask about SEO, AI search, paid media, websites, agencies and measurement. The answer first, then the reasoning.";

export const metadata: Metadata = pageMetadata({ title: "Answers About AI, Software, SEO and Ads", description, path: "/answers" });

const ORDER: AnswerTopic[] = ["AI & automation", "Development", "SEO", "Local SEO", "AI search", "Paid media", "Websites & CRO", "Agencies", "Brand", "Measurement", "Content & email", "Industries"];

export default function AnswersHub() {
  const items = published.answers;
  if (!items.length) notFound();
  const topics = ORDER.filter((t) => items.some((a) => a.topic === t));
  const trail = [
    { name: "Home", path: "/" },
    { name: "Answers", path: "/answers" },
  ];
  return (
    <ReadingPage>
      <JsonLd data={collectionLd({ name: "Answers", description, path: "/answers", items: items.map((a) => ({ name: a.question, path: `/answers/${a.slug}` })) })} />
      <JsonLd data={breadcrumbLd(trail)} />
      <Masthead trail={trail} title={`${items.length} answers about AI, software, SEO and ads`} dek="Each is answered in the first paragraph, then explained, including when the answer is “it depends”." />
      <Room ground="porcelain" className={s.search} aria-label="Every question" data-sheet="">
        <div className={o.wrap}>
          <AnswersLibrary items={items.map((a) => ({ slug: a.slug, question: a.question, topic: a.topic, lead: firstSentence(a.shortAnswer) }))} topics={topics} />
        </div>
      </Room>
      <ReadingClose day title="Ask us a question that isn’t here" lead="Tell us what you are weighing. We reply with a straight answer, and the reasoning behind it." />
    </ReadingPage>
  );
}
