import Link from "next/link";
import type { CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { HeroCrumbs } from "../Landing";
import type { HeroLinks } from "./types";
import s from "./answers.module.css";

/*
 * The answers hub: quiet, and set in type. The questions are the design: a
 * run of real questions from the library, typeset as one long paragraph, each
 * a link to its answer. One at a time is lit, slowly, as if being read.
 * No glow, no panel, no chrome.
 */

export function AnswersHero({
  crumbs,
  title,
  lead,
  primary,
  secondary,
  questions,
  total,
  topics,
}: HeroLinks & { title: [string, string]; lead: string; questions: { q: string; href: string; topic: string }[]; total: number; topics: number }) {
  return (
    <section className={s.hero} aria-labelledby="page-title">
      <div className={`container ${s.frame}`}>
        <HeroCrumbs crumbs={crumbs} className={s.crumbs} />

        <div className={s.head}>
          <h1 id="page-title" className={s.title}>
            <span>{title[0]}</span> <span>{title[1]}</span>
          </h1>
          <p className={s.count}>
            <b>{total}</b> questions
            <br />
            <b>{topics}</b> topics
          </p>
        </div>

        <nav className={s.run} aria-label="Questions from the library" style={{ "--n": questions.length } as CSSProperties}>
          <ol role="list">
            {questions.map((x, i) => (
              <li key={x.href} style={{ "--i": i } as CSSProperties}>
                <Link href={x.href} className={s.q}>
                  {x.q}
                </Link>
                <span className={s.topic}>{x.topic}</span>
              </li>
            ))}
          </ol>
        </nav>

        <div className={s.foot}>
          <p className={s.lead}>{lead}</p>
          <div className={s.ctas}>
            <Button href={primary.href} arrow size="lg">
              {primary.label}
            </Button>
            {secondary && (
              <Button href={secondary.href} variant="ghost" size="lg" arrow className={s.ghost}>
                {secondary.label}
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
