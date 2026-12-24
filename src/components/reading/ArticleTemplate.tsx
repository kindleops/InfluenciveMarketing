import type { ReactNode } from "react";
import Link from "next/link";
import type { ArticleBlock } from "@/content/library/types";
import { Queries } from "@/components/bench/seo/Lower";
import type { Entry } from "@/seo/registry";
import { Band, Masthead, ReadingClose, ReadingPage, Sheet } from "./Parts";
import { Onward } from "./Onward";
import { Prose, headingId } from "./Prose";
import { Toc } from "./Toc";
import { setFaqs } from "./typeset";
import s from "./reading.module.css";

/*
 * The publication template: guides, playbooks, research reports and essays.
 * A masthead with the article's own plate, the text on the paper sheet with
 * its contents in the margin, then the questions readers ask, where to go
 * next and one close. Each route passes its own JSON-LD, kicker and plate.
 */
export function ArticleTemplate({
  trail,
  kicker,
  title,
  dek,
  meta,
  plate,
  before,
  blocks,
  faqs,
  related,
  close,
  contentsLabel = "In this article",
}: {
  trail: { name: string; path?: string }[];
  kicker?: ReactNode[];
  title: string;
  dek: string;
  meta: ReactNode[];
  plate?: ReactNode;
  /** The brief above the text: a report's short version, a playbook's glance. */
  before?: ReactNode;
  blocks: ArticleBlock[];
  faqs?: { q: string; a: string }[];
  related: Entry[];
  close: { title: string; lead: string };
  contentsLabel?: string;
}) {
  const headings = blocks.filter((b): b is { type: "h2"; text: string } => b.type === "h2").map((h) => ({ id: headingId(h.text), label: h.text }));
  return (
    <ReadingPage>
      <article aria-labelledby="page-title">
        <Masthead trail={trail} kicker={kicker} title={title} titleSize={title.length > 56 ? "long" : undefined} dek={dek} meta={meta} figure={plate} />
        <Sheet side={headings.length > 2 ? <Toc label={contentsLabel} items={headings} /> : undefined} label="Article">
          {before}
          <Prose blocks={blocks} />
          <p className={s.signoff}>
            <span>Written by the people who do this work.</span>
            <Link href="/start">Ask us about it →</Link>
          </p>
        </Sheet>
      </article>
      {faqs && faqs.length > 0 && (
        <Band id="faq" title="Questions readers ask">
          <Queries faqs={setFaqs(faqs)} ask="/start" />
        </Band>
      )}
      <Onward entries={related} />
      <ReadingClose title={close.title} lead={close.lead} />
    </ReadingPage>
  );
}
