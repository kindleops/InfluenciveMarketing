import type { CSSProperties } from "react";
import Link from "next/link";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Button } from "@/components/ui/Button";
import s from "./WorkHero.module.css";

/*
 * /work: a catalogue raisonné. The headline's second line is a paper tag on
 * a string ("labelled honestly." is literally a label), and the focal object
 * is the ledger: every published entry with its number, its honest kind,
 * its disciplines and its timeline, straight from src/content/work. Built
 * work wears a solid tag; a concept wears a dashed outline. Server-rendered;
 * the only motion is the tag settling on its string and the ledger rules
 * drawn in once, in order.
 */

export type LedgerEntry = {
  slug: string;
  no: string;
  name: string;
  archetype: string;
  label: string;
  /** "built" (product, internal, showcase), "concept" or "client". */
  look: "built" | "concept" | "client";
  disciplines: string[];
  duration?: string;
};

export function WorkHero({
  crumbs,
  title,
  lead,
  entries,
  legend,
}: {
  crumbs: { name: string; path: string }[];
  title: [string, string];
  lead: string;
  entries: LedgerEntry[];
  legend: { label: string; look: LedgerEntry["look"]; note: string }[];
}) {
  return (
    <section aria-labelledby="page-title" className={s.root}>
      <div className="container">
        <div className={s.top}>
          <HeroCrumbs crumbs={crumbs} />
          <p className={s.mark}>Catalogue of work · {entries.length} entries · each one labelled by kind</p>
        </div>

        <h1 id="page-title" className={s.title}>
          <span className={s.line}>{title[0]}</span>{" "}
          <span className={s.tagLine}>
            <span className={s.string} aria-hidden="true" />
            <span className={s.tag}>{title[1]}</span>
          </span>
        </h1>

        <div className={s.body}>
          <div className={s.terms}>
            <p className={s.lead}>{lead}</p>
            <ul className={s.key} aria-label="How entries are labeled">
              {legend.map((k) => (
                <li key={k.label}>
                  <span className={s.kind} data-k={k.look}>
                    {k.label}
                  </span>
                  <span>{k.note}</span>
                </li>
              ))}
            </ul>
            <div className={s.ctas}>
              <Button href="/start" arrow size="lg">
                Start a project
              </Button>
            </div>
          </div>

          <div className={s.ledger}>
            <div className={`${s.cols}`} aria-hidden="true">
              <span>No.</span>
              <span>Entry</span>
              <span>Label</span>
              <span>Disciplines</span>
              <span>Timeline</span>
              <span />
            </div>
            <ol className={s.rows} aria-label="Published work">
              {entries.map((e, i) => (
                <li key={e.slug}>
                  <div className={s.row} style={{ "--i": i } as CSSProperties}>
                    <span className={s.no} aria-hidden="true">
                      {e.no}
                    </span>
                    <span className={s.what}>
                      <Link href={`/work/${e.slug}`} className={s.name}>
                        {e.name}
                      </Link>
                      <span className={s.arch}>{e.archetype}</span>
                    </span>
                    <span className={s.kind} data-k={e.look}>
                      {e.label}
                    </span>
                    <span className={s.disc}>{e.disciplines.join(" · ")}</span>
                    <span className={s.time}>{e.duration ?? ""}</span>
                    <span className={s.go} aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 14 14" fill="none" focusable="false">
                        <path d="M1 7h11.2M7.6 2.2 12.4 7l-4.8 4.8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
