import Link from "next/link";
import type { ReactNode } from "react";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import type { ArticleBlock } from "@/content/library/types";
import type { Entry } from "@/seo/registry";
import { Asks, Masthead, ReadingClose, ReadingPage } from "./Parts";
import { Next } from "./Next";
import { Prose, headingId } from "./Prose";
import { Toc } from "./Toc";
import s from "./reading.module.css";

/*
 * The publication: guides, playbooks, research reports and essays. The
 * title and its figure, what the piece holds in short, the text in one
 * column with its contents beside it, the questions readers ask, the piece
 * to read next, and the close. Each route passes its own structured data.
 */
export function ArticleTemplate({
  trail,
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
  /** Every page above this one, and this one. */
  trail: { name: string; path: string }[];
  title: string;
  dek: string;
  meta: ReactNode[];
  plate?: ReactNode;
  /** Ahead of the text: a report's short version, a playbook's terms. */
  before?: ReactNode;
  blocks: ArticleBlock[];
  faqs?: { q: string; a: string }[];
  related: Entry[];
  close: { title: string; lead: string };
  contentsLabel?: string;
}) {
  return (
    <ReadingPage>
      <article aria-labelledby="page-title">
        <Masthead trail={trail} title={title} dek={dek} meta={meta} figure={plate} />
        <Text blocks={blocks} before={before} contentsLabel={contentsLabel}>
          <p className={s.signoff}>
            Written by the people who do this work.{" "}
            <Link href="/start" className={o.link}>
              Ask us about it
            </Link>
          </p>
        </Text>
      </article>
      {faqs && <Asks title="Questions readers ask" faqs={faqs} />}
      <Next entries={related} />
      <ReadingClose title={close.title} lead={close.lead} />
    </ReadingPage>
  );
}

/** The reading column with its contents beside it. */
export function Text({ blocks, before, contentsLabel, more = [], children }: { blocks: ArticleBlock[]; before?: ReactNode; contentsLabel: string; more?: { id: string; label: string }[]; children?: ReactNode }) {
  const chapters = [...blocks.flatMap((b) => (b.type === "h2" ? [{ id: headingId(b.text), label: b.text }] : [])), ...more];
  return (
    <Room ground="porcelain" className={s.body} data-sheet="">
      {before && <div className={o.wrap}>{before}</div>}
      <div className={s.sheet}>
        {chapters.length > 2 && <Toc label={contentsLabel} items={chapters} />}
        <Prose blocks={blocks} />
        {children}
      </div>
    </Room>
  );
}
